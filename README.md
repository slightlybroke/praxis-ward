<div align="center">
  <img src="public/brand/praxis-ward-icon.png" width="136" alt="Praxis Ward doorway monogram" />
  <h1>Praxis Ward</h1>
  <p><strong>A safe place to practise care.</strong></p>
  <p>
    Walkable 3D outpatient clinics with real-time multilingual AI patients, an agentic charge nurse backed by live drug-safety checks, physical exam auscultation, and guideline-cited debriefs &amp; OSCE stations.
  </p>

  <p>
    <a href="https://praxis-ward.onrender.com/"><img src="https://img.shields.io/badge/Live%20Demo-praxis--ward.onrender.com-103536?style=for-the-badge&logo=render&logoColor=e8b18c" alt="Live Demo" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-9ed7cd?style=for-the-badge" alt="MIT License" /></a>
    <img src="https://img.shields.io/badge/Cases-81%20across%209%20specialties-e8b18c?style=for-the-badge" alt="81 Cases across 9 Specialties" />
    <img src="https://img.shields.io/badge/Voice-EN%20%C2%B7%20HI%20%C2%B7%20KN-276b62?style=for-the-badge" alt="Languages: English, Hindi, Kannada" />
  </p>

  <p>
    <img src="https://img.shields.io/badge/React%2018-TypeScript-3178C6?style=flat-square&logo=react&logoColor=white" alt="React 18 and TypeScript" />
    <img src="https://img.shields.io/badge/Three.js-React%20Three%20Fiber-000000?style=flat-square&logo=threedotjs&logoColor=white" alt="Three.js and React Three Fiber" />
    <img src="https://img.shields.io/badge/FastAPI-Python%203.12-009688?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI and Python 3.12" />
    <img src="https://img.shields.io/badge/Voice-Agora%20ConvoAI%20%2B%20Murf%20Falcon-099DFD?style=flat-square" alt="Agora Conversational AI and Murf Falcon" />
    <img src="https://img.shields.io/badge/LLM%20%26%20ASR-Sarvam%20%7C%20Gemini-4285F4?style=flat-square" alt="Sarvam and Gemini" />
  </p>
</div>

---

## Chosen Vertical

**Open Innovation: Build Real-World AI Solutions**

Clinical communication and safe prescribing cannot be learned well from static multiple-choice banks—especially in multilingual outpatient settings where patients switch between **English**, **Hindi**, and **Kannada**. Praxis Ward addresses this real-world training gap with a live, multi-agent clinical simulator where students interview expressive 3D patients by voice or text, inspect 12-system physical exam findings with real auscultation audio, verify lab/drug safety through an AI charge nurse connected to public medical APIs, and receive structured guideline-cited feedback.

---

## Approach & Clinical Logic

Instead of wrapping a single generic chatbot around a prompt, Praxis Ward splits every room into **three specialized AI roles** with deterministic guardrails:

1. **Multilingual AI Patient (`EN / HI / KN`)**: Speaks in first-person from a structured synthetic vignette (`81` cases across `9` specialties), adjusts emotional state to rapport, and walks into the 3D consultation room. When connected via Agora Conversational AI, all patient turns route through FastAPI's `/llm` proxy (`llm_proxy.py`), which filters ambient noise/filler artifacts and automatically silences the patient whenever the clinician is addressing Nurse Ruby directly.
2. **Agentic Charge Nurse — Nurse Ruby (`nurse.py` + `nurseIntent.ts`)**: Listens to both spoken transcripts (including code-mixed Hindi/Kannada/English phrasings) and UI orders. Before confirming a prescription, Nurse Ruby runs tool calls (`order_test`, `check_allergies_and_interactions`, `prescribe`, `schedule_follow_up`) backed by public **NIH RxNorm / RxClass** and **openFDA** label lookups—refusing unsafe allergy-matching prescriptions and flagging drug-drug interactions in real time (`coach.ts`).
3. **Attending Physician & OSCE Examiner (`debrief.py` + `osce.py`)**: Scores history completeness, physical exam coverage (`exam.py`), test stewardship, diagnosis accuracy, and prescribing safety against authored rubrics and clinical guidelines:
   - **Practice Mode (`Debrief`)**: Live safety alerts & contextual hints during the consult, followed by a multi-domain Attending Debrief.
   - **OSCE Exam Mode (`8:00` Timed Station)**: Suppresses coaching hints (`isOsceLive`), tracks critical safety errors (`coach.ts`), rings the station bell, and produces a printable HTML/PDF examiner sheet.

---

## How the Solution Works

### User & Clinical Flow

```mermaid
flowchart LR
    Landing["Landing Page"] -->|"Enter the hospital"| Corridor["3D Hospital Corridor (9 Clinic Doors)"]
    Landing -->|"Specialties / Case Library"| Library["Case Library (81 Patients)"]
    Landing -->|"OSCE"| OsceSetup["OSCE Setup (8-min Timed Brief)"]

    Corridor -->|"Enter clinic door"| Room["3D Clinic Consultation Room"]
    Library -->|"Brief -> Start consultation"| Room
    OsceSetup -->|"Start station (hints hidden)"| Room

    subgraph Room["In-Room Practice Loop (EN / HI / KN)"]
        direction TB
        Talk["Patient Voice / Typed History"] --> Exam["Physical Exam (12 Systems + Auscultation Audio)"]
        Exam --> Ruby["Nurse Ruby Tools (Labs, NIH RxClass & openFDA Checks, Rx)"]
        Ruby --> Dx["Commit Diagnosis & Follow-up"]
    end

    Room -->|"Practice mode"| Debrief["Attending Debrief (Domain Scores + Guidelines)"]
    Room -->|"OSCE bell / End station"| OsceSheet["OSCE Examiner Checklist + PDF Report"]
    Debrief --> History["Past Debriefs"]
    OsceSheet --> History
```

### Real-Time Voice & Agent Architecture

```mermaid
flowchart LR
    Browser["Browser (React + R3F + Agora RTC/RTM)"] <-->|"Audio + Live Transcripts"| Agora["Agora Conversational AI"]
    Agora -->|"ASR"| SarvamSTT["Sarvam STT (or ARES fallback)"]
    Agora <-->|"Custom LLM Route"| Proxy["FastAPI /llm Proxy (Sanitizes noise, mutes nurse-addressed turns)"]
    Proxy <-->|"Streamed Reply"| LLM["Sarvam / Gemini LLM"]
    Agora -->|"TTS"| Murf["Murf Falcon TTS (EN / HI / KN)"]

    Browser -->|"/agent/nurse/act"| Nurse["Nurse Ruby Agent"]
    Nurse <-->|"Allergy & Label Lookup"| DrugAPI["NIH RxClass + openFDA"]
    Browser -->|"/agent/exam/perform"| ExamSvc["Physical Exam + Auscultation"]
    Browser -->|"/agent/coach/*"| CoachSvc["Safety Coach Alerts & Hints"]
    Browser -->|"/agent/debrief/*"| Grader["Attending Debrief & OSCE Grader"]
```

---

## Tech Stack & Case Library Scope

| Layer | Implementation |
|---|---|
| **Frontend** | React 18, TypeScript (`strict`), Vite |
| **3D Hospital & Clinic** | Three.js, React Three Fiber, Drei, Postprocessing (`EXT_meshopt_compression` + WebP assets) |
| **Backend API** | Python 3.12, FastAPI, SlowAPI (`120/min` IP rate limiting), HTTPX |
| **Reasoning & Debriefs** | Sarvam with Gemini fallback (`llm_provider.py`) |
| **Real-Time Voice** | Agora RTC, RTM, and Conversational AI + Murf Falcon TTS |
| **Drug Safety** | Public NIH RxNorm / RxClass & openFDA label lookups |

**81 synthetic outpatient cases across 9 specialties:**

| Specialty | Cases | Specialty | Cases | Specialty | Cases |
|---|---:|---|---:|---|---:|
| Internal Medicine | 14 | Pulmonology | 10 | Gastroenterology | 9 |
| Pediatrics | 9 | Cardiology | 8 | Dermatology | 8 |
| Endocrinology | 8 | General Surgery | 8 | Neurology | 7 |

---

## Security, Efficiency, Accessibility & Testing

- **Security**: All API secrets (`AGORA_*`, `MURF_API_KEY`, `SARVAM_API_KEY`, `GEMINI_API_KEY`) live strictly server-side; `/agent/*`, `/voice/*`, `/coach/*` enforce origin allowlisting + optional `x-praxisward-auth` shared secret, SlowAPI rate limits, `/llm/*` per-session bearer-token validation, strict Pydantic field/regex bounds (`agentId` traversal rejection and constrained chat roles), resolved path containment on static SPA serving, and `X-Content-Type-Options` / `Referrer-Policy` / `X-Frame-Options` response headers.
- **Efficiency**: Single-origin SPA + FastAPI container; `meshopt` + WebP character rigs (`6.9 MiB` assets, `8.4 MiB` total tracked files, whole clean repository `< 10 MB`); non-blocking tool loops (`HTTPX` async client) and SSE streaming for typed patient replies.
- **Accessibility**: Semantic landmarks, keyboard navigation (`W/A/S/D` + arrows in 3D, full keyboard controls across forms, pause menus, and drawers), screen-reader `aria-*` labels (`100+` accessible annotations), high-contrast palette tokens, and full typed consultation fallback alongside voice so hardware microphones are never mandatory.
- **Testing**: Automated frontend tests (`34` cases covering voice metrics, nurse multilingual intent, coach alerts, OSCE normalization, 3D scene bounds, and exam classification), clinical integrity verifiers (`5` suites across all 81 cases/rubrics and 3D invariants), strict TypeScript build, and `95` Python backend unit tests (`no-live-keys` isolated).

---

## Assumptions & Scope

- **Typed fallback without voice keys**: Live bidirectional speech uses Agora Conversational AI + Murf Falcon; if voice keys or microphone permissions are absent, consultations run seamlessly over the `/agent/patient/stream` typed mode and in-app Nurse Ruby / Exam panels.
- **Stateless client persistence**: Debrief and OSCE evaluations persist in browser `localStorage` (`evalHistory.ts`) with no login wall required to evaluate flows quickly.
- **Educational simulation**: All 81 patient vignettes are fictional synthetic teaching cases set in Mysuru; output is strictly for clinical education and not medical diagnosis or treatment advice.
- **Third-party drug catalogs**: NIH RxClass / openFDA checks gracefully degrade with explicit warning flags if external public APIs are temporarily unreachable.

---

## Run Locally & Verify

Requires **Node.js 22+** (Docker uses **24**) and **Python 3.12**. From the repository root in PowerShell:

```powershell
npm ci
Copy-Item backend/.env.example backend/.env
python -m venv backend/.venv
.\backend\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
```

Start the FastAPI backend (`:8787`) and Vite dev server (`:5173`) — or run `start-praxis-ward.bat` on Windows:

```powershell
# Terminal 1 — FastAPI backend
.\backend\.venv\Scripts\python.exe backend/server.py

# Terminal 2 — Vite frontend
npm run dev
```

Open [`http://localhost:5173`](http://localhost:5173) and check [`http://127.0.0.1:8787/health`](http://127.0.0.1:8787/health).

> **Note on local voice proxies:** Agora Conversational AI calls `/llm/patient/chat/completions` over HTTPS. Set `PUBLIC_URL` in `backend/.env` or `PATIENT_LLM_TUNNEL=cloudflared`.

### Verification Commands

```powershell
npm test
npm run verify
npm run build
.\backend\.venv\Scripts\python.exe -m unittest discover -v backend/tests
```

---

## Repository Structure

```text
├── backend/
│   ├── app/
│   │   ├── clinical/        # Nurse agent, coach, physical exam, debrief, OSCE grader
│   │   ├── core/            # Language prompts/voices & LLM provider abstraction
│   │   ├── integrations/    # NIH RxClass & openFDA drug-safety lookups
│   │   └── realtime/        # Agora ConvoAI sessions, Murf TTS & /llm proxy
│   ├── tests/               # 95 backend unit tests
│   └── server.py            # FastAPI app, security middleware + SPA server
├── src/
│   ├── agents/              # Nurse, coach, exam, debrief & OSCE client logic
│   ├── components/          # Screens, encounter HUD, 3D corridor & clinic room
│   ├── data/                # 81 cases, rubrics, guidelines, labs & formulary
│   ├── game/                # Store, state types, clinic metadata & profile
│   └── voice/               # Agora RTC/RTM session, personas & auscultation audio
├── scripts/
│   ├── test/                # 34 frontend unit tests
│   └── verify/              # Data, rubric & clinical consistency verifiers
├── Dockerfile               # Single-container Vite build + FastAPI runtime
├── render.yaml              # Render Blueprint (auto-deploys main branch)
└── LICENSE                  # MIT License (© 2026 Shubham)
```

## Deployment (Render / Cloud Run Container)

[render.yaml](render.yaml) builds [Dockerfile](Dockerfile) into a single container serving both the compiled React SPA and FastAPI backend on port `10000` (configurable via `$PORT` for Cloud Run / Render):

1. Deploy from container image (`Dockerfile`) or connect the repo in Render (**New → Blueprint**).
2. Configure environment secrets (`SARVAM_API_KEY`, `GEMINI_API_KEY`, `AGORA_APP_ID`, `AGORA_APP_CERTIFICATE`, `AGORA_CUSTOMER_ID`, `AGORA_CUSTOMER_SECRET`, `MURF_API_KEY`).
3. Set `PUBLIC_URL` and `FRONTEND_ORIGINS` to your deployed HTTPS URL (without a trailing slash).

---

## Credits & License

- Third-party 3D models, HDRI lighting, fonts, and auscultation clip attributions are listed in [public/assets/CREDITS.md](public/assets/CREDITS.md).
- Released under the [MIT License](LICENSE) — © 2026 Shubham.
