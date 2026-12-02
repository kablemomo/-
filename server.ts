import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { GenerateStoryRequest, SceneMood, StoryCharacter, StoryTheme } from './src/types/story.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_CHARACTERS: StoryCharacter[] = ['bear', 'bunny', 'owl', 'sheep', 'whale', 'star'];
const ALLOWED_THEMES: StoryTheme[] = ['clouds', 'forest', 'moon', 'ocean', 'stars'];
const ALLOWED_MOODS: SceneMood[] = ['twilight', 'moonrise', 'starlight', 'dreaming'];

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const CHARACTER_LABELS: Record<StoryCharacter, string> = {
  bear: 'a cozy little sleepy bear (พี่หมีน้อย)',
  bunny: 'a gentle white bunny in a soft scarf (กระต่ายน้อย)',
  owl: 'a quiet fluffy baby owl (นกฮูกน้อย)',
  sheep: 'a fluffy cloud sheep (แกะน้อยปุยเมฆ)',
  whale: 'a gentle blue night-sea whale (วาฬสีคราม)',
  star: 'a tiny glowing baby star (ดาวดวงน้อย)',
};

const THEME_LABELS: Record<StoryTheme, string> = {
  clouds: 'floating peacefully on soft evening clouds (ล่องลอยบนปุยเมฆยามค่ำ)',
  forest: 'walking along a calm firefly forest path (ป่าหิ่งห้อยอันเงียบสงบ)',
  moon: 'visiting the warm glowing crescent moon (คืนพระจันทร์เสี้ยวแสนอบอุ่น)',
  ocean: 'drifting gently on a quiet starlit sea (ทะเลดาวแสนสงบ)',
  stars: 'counting soft twinkling constellations (นับแสงดาวก่อนหลับฝัน)',
};

const ALLOWED_SCENE_VARIANTS = [
  'evening-meadow',
  'floating-sky',
  'warm-cloud',
  'moon-pillow',
  'cloud-nest',
  'cabin-prep',
  'mossy-path',
  'firefly-dance',
  'bedroom-lantern',
  'cozy-quilt',
  'paper-fold',
  'mirror-lake',
  'star-ripples',
  'lakeside-dock',
  'branch-perch',
  'night-blossoms',
  'forest-hollow',
  'under-wing',
  'ocean-glide',
  'aurora-ribbons',
  'jellyfish-glow',
  'deep-slumber',
] as const;

async function createServer() {
  const app = express();
  const port = Number(process.env.PORT || 3000);

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/stories/generate', async (req, res) => {
    try {
      const body = (req.body || {}) as Partial<GenerateStoryRequest>;
      const childName = typeof body.childName === 'string' ? body.childName.trim().slice(0, 40) : '';
      const character: StoryCharacter = ALLOWED_CHARACTERS.includes(body.character as StoryCharacter)
        ? (body.character as StoryCharacter)
        : 'bear';
      const theme: StoryTheme = ALLOWED_THEMES.includes(body.theme as StoryTheme)
        ? (body.theme as StoryTheme)
        : 'stars';
      const rawCount = Number(body.pageCount);
      const pageCount = Number.isFinite(rawCount) ? Math.min(10, Math.max(4, Math.round(rawCount))) : 6;
      const customNote = typeof body.customNote === 'string' ? body.customNote.trim().slice(0, 140) : '';

      if (!childName) {
        res.status(400).json({
          error: 'กรุณาใส่ชื่อน้องก่อนสร้างนิทานครับ',
        });
        return;
      }

      const ai = getGeminiClient();

      const targetMinutes = pageCount >= 8 ? 5.5 : pageCount >= 6 ? 4 : 2.5;
      const sentenceGuidance =
        pageCount >= 8
          ? 'Each page must have 3 to 4 unhurried, sensory, gentle sentences in warm Thai AND 3 to 4 matching sentences in gentle English so the whole story takes about 5-6 minutes to read aloud.'
          : 'Each page must have 2 to 3 short, calm, rhythmic sentences in natural warm Thai AND its matching gentle English version.';

      const prompt = [
        `Write a soothing, slow-paced bilingual bedtime story (Thai and English) for a young child named "${childName}".`,
        `Main companion character: ${CHARACTER_LABELS[character]}.`,
        `Bedtime setting: ${THEME_LABELS[theme]}.`,
        `Exact number of pages: ${pageCount} (targeting roughly ${targetMinutes} minutes when read aloud).`,
        customNote ? `Gentle parent detail to weave in softly: "${customNote}".` : '',
        'Requirements:',
        `- ${sentenceGuidance}`,
        '- Never include scary monsters, loud noises, rushing, or conflict. The story should gradually wind down toward closing eyes and falling asleep peacefully on the final page.',
        '- Include the child name naturally across the story in both Thai and English.',
        '- Give each page a distinct scene progression from twilight -> moonrise -> starlight -> dreaming.',
        `- Choose a distinct sceneVariant per page from: ${ALLOWED_SCENE_VARIANTS.join(', ')} (make sure consecutive pages do not repeat the same sceneVariant, and end on cozy-quilt, cloud-nest, or deep-slumber).`,
        '- Provide a short 2-4 word sceneLabelTh and sceneLabelEn describing what the child sees in that page’s illustration.',
        '- For each page, provide 3 to 5 VERY SIMPLE beginner-level vocabulary items suitable for young children ages 3-6 (between 2 and 6 items, using easy concrete nouns, colors, animals, or basic nature/bedtime words — avoid rare or poetic words). Each pair MUST be an exact 1-to-1 translation AND appear verbatim inside BOTH textTh and textEn (e.g., พระจันทร์ / moon, ดอกไม้ / flower, ดาว / star, เตียง / bed, น้ำ / water, สีฟ้า / blue, นก / bird), along with safe scene pin coordinates x (18-82) and y (18-72) spread out across the scene without overlapping.',
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are a warm, gentle bilingual children’s bedtime storyteller fluent in Thai and English. Your stories feel like soft spoken lullabies that help children relax and fall asleep safely.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              titleTh: { type: Type.STRING, description: 'Poetic short Thai bedtime story title' },
              titleEn: { type: Type.STRING, description: 'Poetic short English bedtime story title' },
              subtitleTh: { type: Type.STRING, description: 'Gentle 1-line Thai subtitle' },
              subtitleEn: { type: Type.STRING, description: 'Gentle 1-line English subtitle' },
              moralTh: { type: Type.STRING, description: 'Warm goodnight blessing or calm closing thought in Thai' },
              moralEn: { type: Type.STRING, description: 'Warm goodnight blessing or calm closing thought in English' },
              pages: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    pageNumber: { type: Type.INTEGER },
                    textTh: { type: Type.STRING, description: 'Gentle bedtime prose in Thai' },
                    textEn: { type: Type.STRING, description: 'Gentle bedtime prose in English' },
                    sceneMood: {
                      type: Type.STRING,
                      description: 'One of: twilight, moonrise, starlight, dreaming',
                    },
                    sceneVariant: {
                      type: Type.STRING,
                      description: 'Visual scene identifier from the allowed list',
                    },
                    sceneLabelTh: { type: Type.STRING, description: 'Short Thai caption for the illustration' },
                    sceneLabelEn: { type: Type.STRING, description: 'Short English caption for the illustration' },
                    vocabulary: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          wordTh: { type: Type.STRING, description: 'Simple Thai noun or word appearing in textTh' },
                          wordEn: { type: Type.STRING, description: 'Matching simple English word appearing in textEn' },
                          x: { type: Type.NUMBER, description: 'Horizontal percentage 18 to 82' },
                          y: { type: Type.NUMBER, description: 'Vertical percentage 18 to 72' },
                        },
                        required: ['wordTh', 'wordEn', 'x', 'y'],
                      },
                    },
                  },
                  required: [
                    'pageNumber',
                    'textTh',
                    'textEn',
                    'sceneMood',
                    'sceneVariant',
                    'sceneLabelTh',
                    'sceneLabelEn',
                    'vocabulary',
                  ],
                },
              },
            },
            required: ['titleTh', 'titleEn', 'subtitleTh', 'subtitleEn', 'moralTh', 'moralEn', 'pages'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new Error('EMPTY_RESPONSE');
      }

      const parsed = JSON.parse(rawText) as {
        titleTh: string;
        titleEn: string;
        subtitleTh: string;
        subtitleEn: string;
        moralTh: string;
        moralEn: string;
        pages: Array<{
          pageNumber: number;
          textTh: string;
          textEn: string;
          sceneMood: string;
          sceneVariant?: string;
          sceneLabelTh?: string;
          sceneLabelEn?: string;
          vocabulary?: Array<{ wordTh: string; wordEn: string; x: number; y: number }>;
        }>;
      };

      const FALLBACK_SPOTS = [
        { x: 24, y: 24 },
        { x: 76, y: 24 },
        { x: 22, y: 58 },
        { x: 78, y: 56 },
        { x: 50, y: 20 },
        { x: 50, y: 66 },
      ];

      const normalizedPages = (parsed.pages || []).slice(0, pageCount).map((page, index) => {
        const rawVocab = Array.isArray(page.vocabulary) ? page.vocabulary.slice(0, 6) : [];
        const textThStr = typeof page.textTh === 'string' ? page.textTh : '';
        const textEnLower = typeof page.textEn === 'string' ? page.textEn.toLowerCase() : '';

        const exactVocab = rawVocab.filter((v) => {
          const wTh = typeof v.wordTh === 'string' ? v.wordTh.trim() : '';
          const wEn = typeof v.wordEn === 'string' ? v.wordEn.trim().toLowerCase() : '';
          return Boolean(wTh && wEn && textThStr.includes(wTh) && textEnLower.includes(wEn));
        });
        const chosenVocab = exactVocab.length >= 2 ? exactVocab : rawVocab;
        const placed: Array<{ id: string; wordTh: string; wordEn: string; x: number; y: number }> = [];

        chosenVocab.forEach((v, vIdx) => {
          const wordTh = typeof v.wordTh === 'string' ? v.wordTh.trim() : '';
          const wordEn = typeof v.wordEn === 'string' ? v.wordEn.trim() : '';
          if (!wordTh || !wordEn) return;

          let x = Number.isFinite(Number(v.x)) ? Math.min(82, Math.max(18, Math.round(Number(v.x)))) : FALLBACK_SPOTS[vIdx % FALLBACK_SPOTS.length].x;
          let y = Number.isFinite(Number(v.y)) ? Math.min(72, Math.max(18, Math.round(Number(v.y)))) : FALLBACK_SPOTS[vIdx % FALLBACK_SPOTS.length].y;

          // Prevent pin collisions by nudging if too close to an earlier pin
          const tooClose = placed.some((p) => Math.abs(p.x - x) < 22 && Math.abs(p.y - y) < 15);
          if (tooClose) {
            const spot = FALLBACK_SPOTS[(vIdx + index) % FALLBACK_SPOTS.length];
            x = spot.x;
            y = spot.y;
          }

          placed.push({
            id: `v-${index + 1}-${vIdx + 1}`,
            wordTh,
            wordEn,
            x,
            y,
          });
        });

        return {
          pageNumber: index + 1,
          textTh: page.textTh,
          textEn: page.textEn,
          sceneMood: ALLOWED_MOODS.includes(page.sceneMood as SceneMood)
            ? (page.sceneMood as SceneMood)
            : ALLOWED_MOODS[Math.min(Math.floor((index / pageCount) * 4), ALLOWED_MOODS.length - 1)],
          sceneVariant: ALLOWED_SCENE_VARIANTS.includes(page.sceneVariant as (typeof ALLOWED_SCENE_VARIANTS)[number])
            ? (page.sceneVariant as (typeof ALLOWED_SCENE_VARIANTS)[number])
            : ALLOWED_SCENE_VARIANTS[index % ALLOWED_SCENE_VARIANTS.length],
          sceneLabelTh: page.sceneLabelTh || '',
          sceneLabelEn: page.sceneLabelEn || '',
          vocabulary: placed,
        };
      });

      if (normalizedPages.length === 0) {
        throw new Error('EMPTY_PAGES');
      }

      const readingMinutes =
        normalizedPages.length >= 9 ? 6 : normalizedPages.length >= 7 ? 5 : normalizedPages.length >= 6 ? 4 : 2;

      const story = {
        id: `custom-${Date.now()}`,
        titleTh: parsed.titleTh,
        titleEn: parsed.titleEn,
        subtitleTh: parsed.subtitleTh,
        subtitleEn: parsed.subtitleEn,
        moralTh: parsed.moralTh,
        moralEn: parsed.moralEn,
        character,
        theme,
        readingMinutes,
        isCustom: true,
        childName,
        createdAt: new Date().toISOString(),
        pages: normalizedPages,
      };

      res.json({ story });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('Story generation failed:', message);

      if (message === 'MISSING_API_KEY' || message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
        res.status(400).json({
          error: 'ยังไม่ได้ตั้งค่า GEMINI_API_KEY หรือคีย์ไม่ถูกต้อง กรุณาตรวจสอบใน Settings > Secrets ของโปรเจกต์',
        });
        return;
      }

      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        res.status(429).json({
          code: 'QUOTA_EXHAUSTED',
          error: 'โควตาการสร้างนิทานด้วย AI แบบฟรีเต็มชั่วคราว กรุณารอสักครู่ หรืออัปเกรด API Key แบบชำระเงินใน Settings > Secrets',
        });
        return;
      }

      res.status(500).json({
        error: 'ไม่สามารถสร้างนิทานได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง',
      });
    }
  });

  const narrationCache = new Map<string, string>();
  const ALLOWED_VOICES = ['Kore', 'Charon'] as const;
  let ttsDiskCacheDir = path.resolve(__dirname, '.cache', 'tts-audio');
  try {
    fs.mkdirSync(ttsDiskCacheDir, { recursive: true });
    fs.accessSync(ttsDiskCacheDir, fs.constants.W_OK);
  } catch {
    ttsDiskCacheDir = path.join(os.tmpdir(), 'dara-storylight-tts-audio');
    try {
      fs.mkdirSync(ttsDiskCacheDir, { recursive: true });
    } catch {
      // Non-fatal if cache directory cannot be created
    }
  }

  function getTtsDiskPath(cacheKey: string): string {
    const hash = crypto.createHash('sha256').update(cacheKey).digest('hex');
    return path.join(ttsDiskCacheDir, `${hash}.b64`);
  }

  app.post('/api/stories/narrate', async (req, res) => {
    try {
      const body = (req.body || {}) as { text?: unknown; language?: unknown; voice?: unknown };
      const text = typeof body.text === 'string' ? body.text.trim().slice(0, 1200) : '';
      const language = body.language === 'en' ? 'en' : body.language === 'bilingual' ? 'bilingual' : 'th';
      const voice = ALLOWED_VOICES.includes(body.voice as (typeof ALLOWED_VOICES)[number])
        ? (body.voice as (typeof ALLOWED_VOICES)[number])
        : 'Kore';

      if (!text) {
        res.status(400).json({ error: 'ไม่พบข้อความสำหรับสร้างเสียงพากย์' });
        return;
      }

      const cacheKey = `${voice}:${language}:${text}`;
      const cached = narrationCache.get(cacheKey);
      if (cached) {
        res.json({ audioBase64: cached, mimeType: 'audio/wav' });
        return;
      }

      const diskPath = getTtsDiskPath(cacheKey);
      if (fs.existsSync(diskPath)) {
        try {
          const diskAudio = fs.readFileSync(diskPath, 'utf8');
          if (diskAudio) {
            narrationCache.set(cacheKey, diskAudio);
            res.json({ audioBase64: diskAudio, mimeType: 'audio/wav' });
            return;
          }
        } catch {
          // Ignore unreadable cache file and regenerate
        }
      }

      const ai = getGeminiClient();
      const style =
        language === 'en'
          ? 'Warm, gentle, slow-paced English bedtime storyteller reading softly and calmly to help a young child fall asleep'
          : language === 'bilingual'
            ? 'Warm, gentle, slow-paced bilingual Thai and English bedtime voice clearly pronouncing the Thai word and then the English word softly for a young child'
            : 'Warm, gentle, slow-paced Thai bedtime storyteller reading softly and calmly to help a young child fall asleep';

      let response;
      let lastErr: unknown;
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          response = await ai.models.generateContent({
            model: 'gemini-3.8-flash-lite-tts',
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text,
                    speechMetadata: {
                      style,
                    },
                  },
                ],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: voice },
                },
              },
            },
          });
          break;
        } catch (err) {
          lastErr = err;
          const errMsg = err instanceof Error ? err.message : String(err);
          const isDailyQuota =
            errMsg.includes('GenerateRequestsPerDay') ||
            errMsg.includes('RESOURCE_EXHAUSTED') ||
            errMsg.includes('429');
          if (isDailyQuota || attempt === 1) {
            throw err;
          }
          await new Promise((r) => setTimeout(r, 450));
        }
      }

      if (!response) {
        throw lastErr ?? new Error('EMPTY_AUDIO_RESPONSE');
      }

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        throw new Error('EMPTY_AUDIO_RESPONSE');
      }

      if (narrationCache.size >= 120) {
        const oldestKey = narrationCache.keys().next().value;
        if (oldestKey) {
          narrationCache.delete(oldestKey);
        }
      }
      narrationCache.set(cacheKey, base64Audio);

      try {
        fs.writeFileSync(diskPath, base64Audio, 'utf8');
      } catch {
        // Non-fatal if disk write fails
      }

      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav' });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);

      if (message === 'MISSING_API_KEY' || message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
        console.warn('Story narration key error:', message);
        res.status(400).json({
          code: 'INVALID_API_KEY',
          error: 'ยังไม่ได้ตั้งค่า GEMINI_API_KEY หรือคีย์ไม่ถูกต้อง กรุณาตรวจสอบใน Settings > Secrets',
        });
        return;
      }

      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        console.warn('Story narration daily quota reached (429 RESOURCE_EXHAUSTED)');
        res.status(429).json({
          code: 'QUOTA_EXHAUSTED',
          error:
            'โควตาเสียงพากย์ AI ฟรี (10 ครั้ง/วัน) เต็มแล้ว สามารถเพิ่มโควตาได้โดยเลือก API Key แบบชำระเงินใน Settings > Secrets',
        });
        return;
      }

      console.error('Story narration failed:', message);
      res.status(500).json({
        error: 'ไม่สามารถสร้างเสียงพากย์ได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง',
      });
    }
  });

  const mp3BufferCache = new Map<string, Buffer>();

  app.get('/api/stories/tts-mp3', async (req, res) => {
    try {
      const rawQ = typeof req.query.q === 'string' ? req.query.q.trim() : '';
      const rawTl = typeof req.query.tl === 'string' ? req.query.tl.trim().toLowerCase() : 'th';
      const tl = rawTl.startsWith('en') ? 'en' : 'th';
      const q = rawQ.slice(0, 200);

      if (!q) {
        res.status(400).json({ error: 'Missing q parameter' });
        return;
      }

      const mp3CacheKey = `mp3:${tl}:${q}`;
      const memHit = mp3BufferCache.get(mp3CacheKey);
      if (memHit) {
        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.send(memHit);
        return;
      }

      const diskMp3Path = getTtsDiskPath(mp3CacheKey).replace(/\.b64$/, '.mp3');
      if (fs.existsSync(diskMp3Path)) {
        try {
          const diskBytes = fs.readFileSync(diskMp3Path);
          if (diskBytes.length > 0) {
            mp3BufferCache.set(mp3CacheKey, diskBytes);
            res.setHeader('Content-Type', 'audio/mpeg');
            res.setHeader('Cache-Control', 'public, max-age=86400');
            res.send(diskBytes);
            return;
          }
        } catch {
          // Ignore unreadable disk cache
        }
      }

      const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(
        tl
      )}&q=${encodeURIComponent(q)}`;

      const upstream = await fetch(ttsUrl, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
          Referer: 'https://translate.google.com/',
        },
      });

      if (!upstream.ok) {
        res.status(502).json({ error: 'Upstream TTS unavailable' });
        return;
      }

      const arrayBuf = await upstream.arrayBuffer();
      const buffer = Buffer.from(arrayBuf);
      if (buffer.length === 0) {
        res.status(502).json({ error: 'Empty TTS audio' });
        return;
      }

      if (mp3BufferCache.size >= 250) {
        const oldest = mp3BufferCache.keys().next().value;
        if (oldest) mp3BufferCache.delete(oldest);
      }
      mp3BufferCache.set(mp3CacheKey, buffer);

      try {
        fs.writeFileSync(diskMp3Path, buffer);
      } catch {
        // Non-fatal
      }

      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(buffer);
    } catch (error) {
      console.warn('MP3 TTS proxy failed:', error instanceof Error ? error.message : String(error));
      res.status(502).json({ error: 'Failed to fetch TTS MP3' });
    }
  });

  const distPath = path.resolve(__dirname, 'dist');
  const distIndexHtml = path.join(distPath, 'index.html');
  const isRunningViaTsx = process.execArgv.some((arg) => arg.includes('tsx'));
  const isCloudRun = Boolean(
    process.env.K_SERVICE || process.env.K_REVISION || process.env.K_CONFIGURATION
  );
  const useProductionStatic =
    process.env.NODE_ENV === 'production' ||
    isCloudRun ||
    (!isRunningViaTsx && fs.existsSync(distIndexHtml));

  if (!useProductionStatic) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      if (fs.existsSync(distIndexHtml)) {
        res.sendFile(distIndexHtml);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
