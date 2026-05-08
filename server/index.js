import express from 'express';
import cors from 'cors';
import { Readable } from 'stream';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '..', 'dist');

const POLLINATIONS_BASE = 'https://gen.pollinations.ai';
const API_KEY = process.env.POLLINATIONS_API_KEY ?? 'sk_uhpgTlGpk0hsSlq1YIgRtQ7TvebVOjHE';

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
    console.log('[CHAT] request received, forwarding to Pollinations...');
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
      console.error('[CHAT] Pollinations error:', response.status, err);
      return res.status(response.status).json({ error: err?.error?.message ?? `API error ${response.status}` });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content?.trim() ?? '';
    console.log('[CHAT] response OK, length:', content.length);
    res.json({ content });
  } catch (e) {
    console.error('[CHAT] exception:', e.message);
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

// Serve static files under /cyberpunk-bar
app.use('/cyberpunk-bar', (req, res, next) => {
  const filePath = path.join(distDir, req.path);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath);
    const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };
    res.type(types[ext] || 'application/octet-stream').send(fs.readFileSync(filePath));
  } else {
    next();
  }
});

// SPA fallback - all unmatched /cyberpunk-bar/* routes serve index.html
app.get('/cyberpunk-bar/{*splat}', (_req, res) => {
  res.type('html').send(fs.readFileSync(path.join(distDir, 'index.html')));
});

// Redirect /cyberpunk-bar (no trailing slash) to /cyberpunk-bar/
app.get('/cyberpunk-bar', (_req, res) => {
  res.redirect('/cyberpunk-bar/');
});

// Redirect root to /cyberpunk-bar/
app.get('/', (_req, res) => {
  res.redirect('/cyberpunk-bar/');
});

const PORT = process.env.PORT ?? 3456;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
