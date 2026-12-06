"""
FastAPI backend for the Praxis Ward simulator.

Hosts:
  /agent/nurse/act    agentic charge-nurse tool-use loop (Sarvam / Gemini)
  /agent/debrief/simple  JSON debrief
  /agent/debrief/osce    OSCE examiner marking (checklist + global rating)
  /voice/*            Agora Conversational AI Engine + Murf Falcon TTS
"""

from __future__ import annotations

import asyncio
import json
import logging
import os
import re
import sys
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Literal


def _load_env() -> None:
    """Minimal .env loader, no python-dotenv dependency.

    Reads `backend/.env` (next to this file) and sets any KEY=VALUE
    pair into ``os.environ`` without overwriting values already set.
    Silently no-ops if the file is missing."""
    # Never load live service keys in a test run.
    if "unittest" in (sys.argv[0] if sys.argv else "") or "pytest" in sys.modules:
        return
    env_path = Path(__file__).resolve().parent / ".env"
    if not env_path.exists():
        return
    for raw in env_path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, value = line.partition("=")
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        # Overwrite if the existing value is empty (subprocesses can inherit
        # declared-but-empty env vars from the parent). Only preserve a
        # non-empty existing value.
        if key and not os.environ.get(key):
            os.environ[key] = value


_load_env()

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse, StreamingResponse
from pydantic import BaseModel, Field
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
from slowapi.util import get_remote_address

from app.core.llm_provider import chat, llm_health, require_provider
import app.realtime.llm_proxy as llm_proxy
from app.realtime.voice import router as voice_router, voice_health
from app.clinical.nurse import router as nurse_router
from app.clinical.debrief import router as debrief_router
from app.clinical.coach import router as coach_router
from app.clinical.osce import router as osce_router
from app.clinical.exam import router as exam_router

# The API (/agent, /voice, /coach, /llm) is only served to trusted
# browser origins: localhost for `npm run dev`, plus the deployed site via
# FRONTEND_ORIGINS. Anything else needs the optional shared-secret header, or
# gets a 401 before any Agora / Murf / LLM credits are spent.
SHARED_SECRET = os.environ.get("BACKEND_SHARED_SECRET", "")
ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
]
DEV_ORIGINS = {
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
}
# Any local dev port (Vite falls back to 5174, 5175, ... when 5173 is busy).
DEV_ORIGIN_RE = re.compile(r"^http://(localhost|127\.0\.0\.1)(:\d{2,5})?$")


# Extra trusted browser origins (comma-separated), e.g. the deployed site URL.
# Treated like dev origins: allowed by CORS and exempt from the shared secret.
FRONTEND_ORIGINS = {
    o.strip().rstrip("/") for o in os.environ.get("FRONTEND_ORIGINS", "").split(",") if o.strip()
}
ALLOWED_ORIGINS.extend(sorted(FRONTEND_ORIGINS - set(ALLOWED_ORIGINS)))


# Paths that cost credits or touch providers. Everything else (the SPA) is public.
API_PREFIXES = ("/agent/", "/voice/", "/coach/", "/llm/")


def _is_dev_origin(origin: str) -> bool:
    return origin in DEV_ORIGINS or origin in FRONTEND_ORIGINS or bool(DEV_ORIGIN_RE.match(origin))

# Per-IP rate limit caps even authenticated abuse. SSE streams count as one
# request, so 120/min leaves plenty of headroom for legitimate use.
limiter = Limiter(key_func=get_remote_address, default_limits=["120/minute"])

BACKEND_PORT = int(os.environ.get("BACKEND_PORT", "8787"))


@asynccontextmanager
async def _lifespan(_app):
    llm_proxy.start_tunnel(BACKEND_PORT)
    try:
        yield
    finally:
        llm_proxy.stop_tunnel()


app = FastAPI(title="Praxis Ward API", version="0.2.0", lifespan=_lifespan)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    response.headers.setdefault("X-Frame-Options", "SAMEORIGIN")
    return response


# Middleware ORDER (inside-out: last added runs first on inbound):
#   1. Auth          (innermost, added first)
#   2. SlowAPI       (rate limit)
#   3. Security      (outer headers on all responses)
#   4. CORS          (outermost, handles OPTIONS preflight before auth)
@app.middleware("http")
async def require_shared_secret(request: Request, call_next):
    path = request.url.path
    # /health is public for monitoring; CORS preflight runs above this anyway
    # but bypass OPTIONS defensively.
    if path == "/health" or request.method == "OPTIONS":
        return await call_next(request)
    # Only the API is guarded. The built SPA and its static assets (/, /assets/*,
    # /index.html) are public: a top-level page load sends no Origin header.
    if not path.startswith(API_PREFIXES):
        return await call_next(request)
    # Agora's cloud calls /llm/* with no Origin; that route does its own
    # per-agent bearer-token check (llm_proxy.valid_token).
    if path.startswith("/llm/"):
        return await call_next(request)
    origin = request.headers.get("origin", "")
    if _is_dev_origin(origin):
        return await call_next(request)
    # Same-origin GETs (incl. EventSource) don't send Origin per the Fetch
    # spec, but they DO send Referer. Trust dev-origin Referer in lieu of
    # Origin so SSE streams from localhost work without an explicit secret.
    referer = request.headers.get("referer", "")
    ref_origin = re.match(r"^(https?://[^/]+)/", referer)
    if ref_origin and _is_dev_origin(ref_origin.group(1)):
        return await call_next(request)
    if SHARED_SECRET and (request.headers.get("x-praxisward-auth")) == SHARED_SECRET:
        return await call_next(request)
    return JSONResponse({"detail": "unauthorized"}, status_code=401)


app.add_middleware(SlowAPIMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_origin_regex=DEV_ORIGIN_RE.pattern,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    """Report the active voice and language-model services."""
    return {
        "ok": True,
        "voice": voice_health(),
        "llm": {**llm_health(), "patient_route": llm_proxy.patient_route()},
    }


_patient_log = logging.getLogger('praxis.patient')
PATIENT_MAX_TOKENS = 256

class PatientChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=4000)


class PatientStreamRequest(BaseModel):
    system: str = Field(min_length=1, max_length=20000)
    messages: list[PatientChatMessage] = Field(default_factory=list, max_length=100)


@app.post("/agent/patient/stream")
async def patient_stream(req: PatientStreamRequest):
    require_provider()

    async def generator():
        try:
            message, _provider = await chat(
                messages=[
                    {"role": "system", "content": req.system},
                    *[{"role": m.role, "content": m.content} for m in req.messages],
                ],
                max_tokens=PATIENT_MAX_TOKENS,
            )
            text = message.get("content") or ""
            if text:
                yield "data: " + json.dumps({"text": text}) + "\n\n"
            yield "data: " + json.dumps({"done": True}) + "\n\n"
        except asyncio.CancelledError:
            raise
        except Exception as e:
            _patient_log.exception("patient stream failed")
            yield "data: " + json.dumps({"error": f"Patient response unavailable ({type(e).__name__})"}) + "\n\n"

    return StreamingResponse(
        generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache, no-transform",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


app.include_router(voice_router)
app.include_router(llm_proxy.router)
app.include_router(nurse_router)
app.include_router(debrief_router)
app.include_router(coach_router)
app.include_router(osce_router)
app.include_router(exam_router)


# Production: serve the built SPA (../dist) from this same service so the
# browser talks to one origin. Registered last so API routes win.
_DIST = Path(__file__).resolve().parent.parent / "dist"
if _DIST.is_dir():
    @app.get("/{full_path:path}", include_in_schema=False)
    def spa(full_path: str):
        target = (_DIST / full_path).resolve()
        if full_path and _DIST in target.parents and target.is_file():
            headers = {}
            if full_path.startswith("assets/"):
                headers["Cache-Control"] = "public, max-age=604800"
            return FileResponse(target, headers=headers)
        return FileResponse(_DIST / "index.html", headers={"Cache-Control": "no-cache"})


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="127.0.0.1", port=BACKEND_PORT, log_level="info")
