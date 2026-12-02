import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const ALLOWED_CHARACTERS = ['bear', 'bunny', 'owl', 'sheep', 'whale', 'star'] as const;
const ALLOWED_THEMES = ['clouds', 'forest', 'moon', 'ocean', 'stars'] as const;
const ALLOWED_MOODS = ['twilight', 'moonrise', 'starlight', 'dreaming'] as const;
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

const CHARACTER_LABELS: Record<string, string> = {
  bear: 'a cozy little sleepy bear (พี่หมีน้อย)',
  bunny: 'a gentle white bunny in a soft scarf (กระต่ายน้อย)',
  owl: 'a quiet fluffy baby owl (นกฮูกน้อย)',
  sheep: 'a fluffy cloud sheep (แกะน้อยปุยเมฆ)',
  whale: 'a gentle blue night-sea whale (วาฬสีคราม)',
  star: 'a tiny glowing baby star (ดาวดวงน้อย)',
};

const THEME_LABELS: Record<string, string> = {
  clouds: 'floating peacefully on soft evening clouds (ล่องลอยบนปุยเมฆยามค่ำ)',
  forest: 'walking along a calm firefly forest path (ป่าหิ่งห้อยอันเงียบสงบ)',
  moon: 'visiting the warm glowing crescent moon (คืนพระจันทร์เสี้ยวแสนอบอุ่น)',
  ocean: 'drifting gently on a quiet starlit sea (ทะเลดาวแสนสงบ)',
  stars: 'counting soft twinkling constellations (นับแสงดาวก่อนหลับฝัน)',
};

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return jsonResponse(405, { error: 'Method not allowed' });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      return jsonResponse(400, {
        error: 'ยังไม่ได้ตั้งค่า GEMINI_API_KEY บนเซิร์ฟเวอร์',
      });
    }

    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const childName = typeof body.childName === 'string' ? body.childName.trim().slice(0, 40) : '';
    const character = ALLOWED_CHARACTERS.includes(body.character as (typeof ALLOWED_CHARACTERS)[number])
      ? (body.character as string)
      : 'bear';
    const theme = ALLOWED_THEMES.includes(body.theme as (typeof ALLOWED_THEMES)[number])
      ? (body.theme as string)
      : 'stars';
    const rawCount = Number(body.pageCount);
    const pageCount = Number.isFinite(rawCount) ? Math.min(10, Math.max(4, Math.round(rawCount))) : 6;
    const customNote = typeof body.customNote === 'string' ? body.customNote.trim().slice(0, 140) : '';

    if (!childName) {
      return jsonResponse(400, { error: 'กรุณาใส่ชื่อน้องก่อนสร้างนิทานครับ' });
    }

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

    const ai = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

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
            titleTh: { type: Type.STRING },
            titleEn: { type: Type.STRING },
            subtitleTh: { type: Type.STRING },
            subtitleEn: { type: Type.STRING },
            moralTh: { type: Type.STRING },
            moralEn: { type: Type.STRING },
            pages: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  pageNumber: { type: Type.INTEGER },
                  textTh: { type: Type.STRING },
                  textEn: { type: Type.STRING },
                  sceneMood: { type: Type.STRING },
                  sceneVariant: { type: Type.STRING },
                  sceneLabelTh: { type: Type.STRING },
                  sceneLabelEn: { type: Type.STRING },
                  vocabulary: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        wordTh: { type: Type.STRING },
                        wordEn: { type: Type.STRING },
                        x: { type: Type.NUMBER },
                        y: { type: Type.NUMBER },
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

        let x = Number.isFinite(Number(v.x))
          ? Math.min(82, Math.max(18, Math.round(Number(v.x))))
          : FALLBACK_SPOTS[vIdx % FALLBACK_SPOTS.length].x;
        let y = Number.isFinite(Number(v.y))
          ? Math.min(72, Math.max(18, Math.round(Number(v.y))))
          : FALLBACK_SPOTS[vIdx % FALLBACK_SPOTS.length].y;

        const tooClose = placed.some((p) => Math.abs(p.x - x) < 22 && Math.abs(p.y - y) < 15);
        if (tooClose) {
          const spot = FALLBACK_SPOTS[(vIdx + index) % FALLBACK_SPOTS.length];
          x = spot.x;
          y = spot.y;
        }

        placed.push({ id: `v-${index + 1}-${vIdx + 1}`, wordTh, wordEn, x, y });
      });

      return {
        pageNumber: index + 1,
        textTh: page.textTh,
        textEn: page.textEn,
        sceneMood: ALLOWED_MOODS.includes(page.sceneMood as (typeof ALLOWED_MOODS)[number])
          ? page.sceneMood
          : ALLOWED_MOODS[Math.min(Math.floor((index / pageCount) * 4), ALLOWED_MOODS.length - 1)],
        sceneVariant: ALLOWED_SCENE_VARIANTS.includes(page.sceneVariant as (typeof ALLOWED_SCENE_VARIANTS)[number])
          ? page.sceneVariant
          : ALLOWED_SCENE_VARIANTS[index % ALLOWED_SCENE_VARIANTS.length],
        sceneLabelTh: page.sceneLabelTh || '',
        sceneLabelEn: page.sceneLabelEn || '',
        vocabulary: placed,
      };
    });

    const readingMinutes =
      normalizedPages.length >= 9 ? 6 : normalizedPages.length >= 7 ? 5 : normalizedPages.length >= 6 ? 4 : 2;

    return jsonResponse(200, {
      story: {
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
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
      return jsonResponse(429, {
        code: 'QUOTA_EXHAUSTED',
        error: 'โควตาการสร้างนิทานด้วย AI แบบฟรีเต็มชั่วคราว กรุณารอสักครู่',
      });
    }
    return jsonResponse(500, {
      error: 'ไม่สามารถสร้างนิทานได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง',
    });
  }
}
