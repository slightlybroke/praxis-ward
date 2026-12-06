export type PatientEmotion = 'neutral' | 'pain' | 'fear' | 'relief' | 'confused';

export class VoiceBackendError extends Error {}

export function detectEmotion(text: string): PatientEmotion {
  const t = text.toLowerCase();
  if (/\b(hurts?|pain(?:ful)?|ache|aching|ow|ouch|sore|burn(?:s|ing)?|sharp|throb|stab|rip(?:ping)?|tear(?:ing)?|crush(?:ing)?|killing me|agony|can'?t breathe|chest)\b/.test(t)) return 'pain';
  if (/\b(scared|afraid|frightened|terrified|worr(?:ied|y)|nervous|anxious|help me|please help|dying|die|gonna die|save me)\b/.test(t)) return 'fear';
  if (/\b(okay|i'?m okay|fine|better|good now|thanks|thank you|relieved?|easier|breathing better|no more pain)\b/.test(t)) return 'relief';
  if (/\b(i don'?t (?:know|understand)|not sure|confused|what does that mean|what do you mean|sorry what)\b/.test(t)) return 'confused';
  return 'neutral';
}

export function friendlyBackendError(status: number, body: string): string {
  const b = body.toLowerCase();
  if (
    status === 503 ||
    /not configured|missing .*key|agora_app|murf|no app ?id|app_certificate/.test(b)
  ) {
    return 'Voice backend not configured, add Agora/Murf keys to backend/.env.';
  }
  if (status === 502 || status === 504 || (status === 500 && body.trim() === '')) {
    return 'Voice backend unreachable, start backend/server.py on :8787.';
  }
  const detail = body.replace(/\s+/g, ' ').slice(0, 160);
  return `Voice backend error ${status}${detail ? `: ${detail}` : ''}`;
}

export async function postVoice<T>(path: string, body: unknown, opts: { keepalive?: boolean } = {}): Promise<T> {
  let r: Response;
  try {
    r = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      keepalive: opts.keepalive,
    });
  } catch {
    throw new VoiceBackendError('Voice backend unreachable, start backend/server.py on :8787.');
  }
  if (!r.ok) {
    const text = await r.text().catch(() => '');
    throw new VoiceBackendError(friendlyBackendError(r.status, text));
  }
  const ct = r.headers.get('content-type') ?? '';
  return (ct.includes('application/json') ? await r.json() : (undefined as unknown)) as T;
}

export function friendlyMediaError(err: unknown): string | null {
  const e = typeof err === 'object' && err !== null ? (err as { code?: unknown; name?: unknown; message?: unknown }) : {};
  const code = typeof e.code === 'string' ? e.code : '';
  const name = typeof e.name === 'string' ? e.name : '';
  const msg = typeof e.message === 'string' ? e.message : '';
  if (code === 'PERMISSION_DENIED' || name === 'NotAllowedError' || /permission denied/i.test(msg)) {
    return 'Microphone permission denied, allow mic access and press T to retry.';
  }
  if (code === 'DEVICE_NOT_FOUND' || name === 'NotFoundError') {
    return 'No microphone found.';
  }
  if (code === 'INVALID_PARAMS' && /appid/i.test(msg)) {
    return 'Voice backend not configured, invalid Agora App ID.';
  }
  if (/token|dynamic key|CAN_NOT_GET_GATEWAY_SERVER/i.test(`${code} ${msg}`)) {
    return `Agora rejected the session token (${code || msg}). Check AGORA_APP_ID / AGORA_APP_CERTIFICATE.`;
  }
  return null;
}

export function formatVoiceError(err: unknown): string {
  if (err instanceof VoiceBackendError) return err.message;
  const friendly = friendlyMediaError(err);
  if (friendly) return friendly;
  return err instanceof Error ? err.message : String(err);
}

export function normWords(s: string): string {
  return s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '').replace(/\s+/g, ' ').trim();
}
