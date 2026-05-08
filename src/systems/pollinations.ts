const API_BASE = import.meta.env.VITE_API_BASE ?? '/api';

export class ApiError extends Error {
  status: number;
  retryAfter?: number;

  constructor(message: string, status: number, retryAfter?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

export async function chatCompletion(
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[],
  options?: { temperature?: number; maxTokens?: number },
): Promise<string> {
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new ApiError('Messages array is empty', 400);
  }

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
    if (res.status === 429) {
      throw new ApiError('请求过于频繁，请稍后再试', res.status);
    }
    if (res.status === 502 || res.status === 503) {
      throw new ApiError('服务暂时不可用，请稍后再试', res.status);
    }
    throw new ApiError(err?.error ?? `API error ${res.status}`, res.status);
  }

  const data = await res.json();
  return data.content ?? '';
}

export async function generateSpeech(text: string, voice = 'onyx'): Promise<string> {
  if (!text?.trim()) throw new ApiError('Text is empty', 400);

  const res = await fetch(`${API_BASE}/tts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, voice }),
  });

  if (!res.ok) {
    if (res.status === 429) {
      throw new ApiError('语音请求过于频繁，请稍后再试', res.status);
    }
    throw new ApiError(`TTS error ${res.status}`, res.status);
  }

  const blob = await res.blob();
  return URL.createObjectURL(blob);
}
