import express from 'express';
import cors from 'cors';
import { Readable } from 'stream';

const POLLINATIONS_BASE = 'https://gen.pollinations.ai';
const API_KEY = 'sk_uhpgTlGpk0hsSlq1YIgRtQ7TvebVOjHE';

const app = express();
app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Chat completions - proxy to Pollinations
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, temperature, maxTokens } = req.body;
    const response = await fetch(`${POLLINATIONS_BASE}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'openai',
        messages,
        temperature: temperature ?? 0.9,
        max_tokens: maxTokens ?? 200,
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => null);
      return res.status(response.status).json({ error: err?.error?.message ?? `API error ${response.status}` });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content?.trim() ?? '';
    res.json({ content });
  } catch (e) {
    res.status(500).json({ error: e.message ?? 'Internal server error' });
  }
});

// TTS - proxy audio from Pollinations
app.post('/api/tts', async (req, res) => {
  try {
    const { text, voice } = req.body;
    const response = await fetch(`${POLLINATIONS_BASE}/v1/audio/speech`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        input: text,
        model: 'qwen-tts',
        voice: voice ?? 'Chelsie',
        response_format: 'mp3',
      }),
    });

    if (!response.ok) {
      return res.status(response.status).json({ error: `TTS error ${response.status}` });
    }

    res.setHeader('Content-Type', 'audio/mpeg');
    const nodeStream = Readable.fromWeb(response.body);
    nodeStream.pipe(res);
  } catch (e) {
    res.status(500).json({ error: e.message ?? 'Internal server error' });
  }
});

const PORT = process.env.PORT ?? 3456;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
