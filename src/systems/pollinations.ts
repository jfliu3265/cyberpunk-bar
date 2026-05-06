const API_BASE = import.meta.env.VITE_API_BASE ?? '/api';

export async function chatCompletion(
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[],
  options?: { temperature?: number; maxTokens?: number },
): Promise<string> {
  const res = await fetch(`${API_BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages,
      temperature: options?.temperature ?? 0.9,
      maxTokens: options?.maxTokens ?? 200,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.error ?? `API error ${res.status}`);
  }

  const data = await res.json();
  return data.content ?? '';
}

export async function generateSpeech(text: string, voice = 'onyx'): Promise<string> {
  const res = await fetch(`${API_BASE}/tts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, voice }),
  });

  if (!res.ok) throw new Error(`TTS error ${res.status}`);

  const blob = await res.blob();
  return URL.createObjectURL(blob);
}
