import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const hasApiKey = () => Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Simple LRU-like in-memory WAV cache for instant repeat pronunciation playback
const TTS_CACHE_LIMIT = 140;
const ttsCache = new Map<string, string>();

function setTtsCache(key: string, value: string) {
  if (ttsCache.has(key)) {
    ttsCache.delete(key);
  } else if (ttsCache.size >= TTS_CACHE_LIMIT) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey) ttsCache.delete(oldestKey);
  }
  ttsCache.set(key, value);
}

function getErrorStatusAndMessage(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('403')) {
    return {
      status: 403,
      message: 'API key error. Please check your GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Rate limit reached. Please wait a moment and try again.',
    };
  }
  return {
    status: 500,
    message: raw || 'Upstream AI service error.',
  };
}

const app = express();
app.use(express.json({ limit: '8mb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, aiConfigured: hasApiKey() });
});

// 1. Gemini Chinese Text-to-Speech (unary WAV output via gemini-3.8-flash-lite-tts)
app.post('/api/tts', async (req: Request, res: Response) => {
  try {
    if (!hasApiKey()) {
      res.status(503).json({ error: 'GEMINI_API_KEY is not configured.' });
      return;
    }

    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const speed = req.body?.speed === 'slow' ? 'slow' : 'normal';
    const voiceName = req.body?.voice === 'Puck' ? 'Puck' : 'Kore';

    if (!text || text.length > 240) {
      res.status(400).json({ error: 'Invalid text length (1-240 characters required).' });
      return;
    }

    const cacheKey = `${voiceName}:${speed}:${text}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
      return;
    }

    const style =
      speed === 'slow'
        ? 'Speak slowly, warmly, and clearly in standard Mandarin Chinese (Putonghua) with distinct tones for a language beginner. Only say the provided text.'
        : 'Speak clearly, naturally, and warmly in standard Mandarin Chinese (Putonghua) like a friendly language teacher. Only say the provided text.';

    const response = await ttsAi.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text,
              speechMetadata: { style },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      res.status(502).json({ error: 'No audio returned from TTS service.' });
      return;
    }

    setTtsCache(cacheKey, base64Audio);
    res.json({ audioBase64: base64Audio, mimeType: 'audio/wav', cached: false });
  } catch (err) {
    const { status, message } = getErrorStatusAndMessage(err);
    res.status(status).json({ error: message });
  }
});

// 2. Bilingual AI Chinese Tutor Chat (Chinese + Pinyin + Pa'O & Burmese pronunciation + translations)
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    if (!hasApiKey()) {
      res.status(503).json({ error: 'GEMINI_API_KEY is not configured.' });
      return;
    }

    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const tutorName = typeof req.body?.tutorName === 'string' ? req.body.tutorName.slice(0, 60) : 'Panda Cici';
    const scenario = typeof req.body?.scenario === 'string' ? req.body.scenario.slice(0, 120) : 'Free beginner conversation';
    const level = typeof req.body?.level === 'string' ? req.body.level.slice(0, 40) : 'Beginner (HSK 1)';
    const rawHistory = Array.isArray(req.body?.history) ? req.body.history.slice(-10) : [];

    if (!message || message.length > 500) {
      res.status(400).json({ error: 'Message must be between 1 and 500 characters.' });
      return;
    }

    const historyText = rawHistory
      .map((h: { role?: string; text?: string }) => {
        const r = h.role === 'user' ? 'Learner' : 'Tutor';
        const t = typeof h.text === 'string' ? h.text.slice(0, 240) : '';
        return `${r}: ${t}`;
      })
      .join('\n');

    const systemInstruction = `You are ${tutorName}, a warm, encouraging Mandarin Chinese tutor teaching Pa'O (ပအိုဝ်ႏ / Taunggyi orthography using standard Myanmar Unicode including ႏ and ꩻ) and Burmese (မြန်မာ) speakers.
Level: ${level}. Scenario: ${scenario}.
Always reply with a short, natural Simplified Chinese sentence suitable for beginners (1-2 short sentences).
For every Chinese sentence and every suggested reply, accurately provide:
1. chinese: Simplified Chinese Hanzi
2. pinyin: Standard Hanyu Pinyin with tone marks (ā á ǎ à)
3. paoPronunciation: Phonetic pronunciation guide of the Mandarin Chinese written in natural Taunggyi Pa'O script (ပအိုဝ်ႏအငဝ်းထန်ႏ), matching Mandarin tones closely using Pa'O tone marks where appropriate
4. burmesePronunciation: Phonetic pronunciation guide of the Mandarin Chinese written in natural Burmese script (မြန်မာအသံထွက်)
5. paoText: Natural Pa'O translation (ပအိုဝ်ႏစာ)
6. burmeseText: Natural Burmese translation (မြန်မာစာ)
7. tipPao & tipBurmese: One short, helpful encouragement or pronunciation tip in Pa'O and Burmese (keep under 18 words each).
8. suggestedReplies: 2 or 3 natural beginner Chinese replies the learner can tap next, each with full Pinyin, Pa'O pronunciation, Burmese pronunciation, and short bilingual meanings.`;

    const prompt = historyText
      ? `Conversation so far:\n${historyText}\n\nLearner now says: "${message}"\nRespond warmly in character as the tutor.`
      : `Learner says: "${message}"\nStart or continue the scenario warmly in character as the tutor.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            chinese: { type: Type.STRING },
            pinyin: { type: Type.STRING },
            paoPronunciation: { type: Type.STRING },
            burmesePronunciation: { type: Type.STRING },
            paoText: { type: Type.STRING },
            burmeseText: { type: Type.STRING },
            tipPao: { type: Type.STRING },
            tipBurmese: { type: Type.STRING },
            suggestedReplies: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  chinese: { type: Type.STRING },
                  pinyin: { type: Type.STRING },
                  paoPronunciation: { type: Type.STRING },
                  burmesePronunciation: { type: Type.STRING },
                  paoText: { type: Type.STRING },
                  burmeseText: { type: Type.STRING },
                },
                required: [
                  'chinese',
                  'pinyin',
                  'paoPronunciation',
                  'burmesePronunciation',
                  'paoText',
                  'burmeseText',
                ],
              },
            },
          },
          required: [
            'chinese',
            'pinyin',
            'paoPronunciation',
            'burmesePronunciation',
            'paoText',
            'burmeseText',
            'tipPao',
            'tipBurmese',
            'suggestedReplies',
          ],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch (err) {
    const { status, message } = getErrorStatusAndMessage(err);
    res.status(status).json({ error: message });
  }
});

// 3. Instant Chinese <-> Pa'O & Burmese Pronunciation Generator / Phrase Builder
app.post('/api/translate', async (req: Request, res: Response) => {
  try {
    if (!hasApiKey()) {
      res.status(503).json({ error: 'GEMINI_API_KEY is not configured.' });
      return;
    }

    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    if (!text || text.length > 300) {
      res.status(400).json({ error: 'Input must be between 1 and 300 characters.' });
      return;
    }

    const systemInstruction = `You are an expert trilingual linguist specializing in Mandarin Chinese (Simplified), Pa'O (Taunggyi Northern Pa'O script using Myanmar Unicode including ႏ and ꩻ), and Burmese (Myanmar script).
Given ANY input word or phrase in Chinese, Burmese, Pa'O, or English:
Produce an accurate structured record containing:
- chinese: Simplified Chinese Hanzi
- pinyin: Hanyu Pinyin with tone marks
- paoPronunciation: How to pronounce the Mandarin Chinese in Pa'O script (ပအိုဝ်ႏအငဝ်းထန်ႏ)
- burmesePronunciation: How to pronounce the Mandarin Chinese in Burmese script (မြန်မာအသံထွက်)
- paoText: Natural Pa'O translation (ပအိုဝ်ႏစာ)
- burmeseText: Natural Burmese translation (မြန်မာစာ)
- englishText: Short concise English gloss
- syllables: Array breaking down every Chinese character (skip punctuation) with hanzi, pinyin, tone (1-5 where 5 is neutral), paoPron, burmesePron.
- notePao: Very brief usage or tone tip in Pa'O (1 sentence)
- noteBurmese: Very brief usage or tone tip in Burmese (1 sentence)`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Convert and generate Chinese + Pa'O pronunciation + Burmese pronunciation + translations for: "${text}"`,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            chinese: { type: Type.STRING },
            pinyin: { type: Type.STRING },
            paoPronunciation: { type: Type.STRING },
            burmesePronunciation: { type: Type.STRING },
            paoText: { type: Type.STRING },
            burmeseText: { type: Type.STRING },
            englishText: { type: Type.STRING },
            notePao: { type: Type.STRING },
            noteBurmese: { type: Type.STRING },
            syllables: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  hanzi: { type: Type.STRING },
                  pinyin: { type: Type.STRING },
                  tone: { type: Type.INTEGER },
                  paoPron: { type: Type.STRING },
                  burmesePron: { type: Type.STRING },
                },
                required: ['hanzi', 'pinyin', 'tone', 'paoPron', 'burmesePron'],
              },
            },
          },
          required: [
            'chinese',
            'pinyin',
            'paoPronunciation',
            'burmesePronunciation',
            'paoText',
            'burmeseText',
            'englishText',
            'notePao',
            'noteBurmese',
            'syllables',
          ],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch (err) {
    const { status, message } = getErrorStatusAndMessage(err);
    res.status(status).json({ error: message });
  }
});

// 4. Speaking practice audio transcription via gemini-3.5-transcribe
app.post('/api/transcribe', async (req: Request, res: Response) => {
  try {
    if (!hasApiKey()) {
      res.status(503).json({ error: 'GEMINI_API_KEY is not configured.' });
      return;
    }

    const audioBase64 = typeof req.body?.audioBase64 === 'string' ? req.body.audioBase64 : '';
    const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType : 'audio/webm';
    const targetChinese = typeof req.body?.targetChinese === 'string' ? req.body.targetChinese : '';

    if (!audioBase64 || audioBase64.length > 6_000_000) {
      res.status(400).json({ error: 'Valid audio recording is required.' });
      return;
    }

    const allowedMime = mimeType.startsWith('audio/') ? mimeType.split(';')[0] : 'audio/webm';

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-transcribe',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: allowedMime,
              data: audioBase64,
            },
          },
          {
            text: `Transcribe this Mandarin Chinese learner recording into Simplified Chinese characters only (no explanation). Expected target phrase context: ${targetChinese}`,
          },
        ],
      },
    });

    const heard = (response.text ?? '').trim();
    const normalize = (s: string) => s.replace(/[^\u4e00-\u9fff]/g, '');
    const hNorm = normalize(heard);
    const tNorm = normalize(targetChinese);

    let matches = 0;
    for (const ch of tNorm) {
      if (hNorm.includes(ch)) matches += 1;
    }
    const score = tNorm.length > 0 ? Math.round((matches / tNorm.length) * 100) : 0;

    res.json({ heard, score, passed: score >= 60 });
  } catch (err) {
    const { status, message } = getErrorStatusAndMessage(err);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*path}', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
