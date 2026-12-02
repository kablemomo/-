import { GoogleGenAI } from '@google/genai';

const ALLOWED_VOICES = ['Kore', 'Charon'] as const;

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
        code: 'INVALID_API_KEY',
        error: 'ยังไม่ได้ตั้งค่า GEMINI_API_KEY ใน Netlify Environment Variables',
      });
    }

    const body = (await req.json().catch(() => ({}))) as {
      text?: unknown;
      language?: unknown;
      voice?: unknown;
    };
    const text = typeof body.text === 'string' ? body.text.trim().slice(0, 1200) : '';
    const language = body.language === 'en' ? 'en' : body.language === 'bilingual' ? 'bilingual' : 'th';
    const voice = ALLOWED_VOICES.includes(body.voice as (typeof ALLOWED_VOICES)[number])
      ? (body.voice as (typeof ALLOWED_VOICES)[number])
      : 'Kore';

    if (!text) {
      return jsonResponse(400, { error: 'ไม่พบข้อความสำหรับสร้างเสียงพากย์' });
    }

    const ai = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const style =
      language === 'en'
        ? 'Warm, gentle, slow-paced English bedtime storyteller reading softly and calmly to help a young child fall asleep'
        : language === 'bilingual'
          ? 'Warm, gentle, slow-paced bilingual Thai and English bedtime voice clearly pronouncing the Thai word and then the English word softly for a young child'
          : 'Warm, gentle, slow-paced Thai bedtime storyteller reading softly and calmly to help a young child fall asleep';

    const response = await ai.models.generateContent({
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
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    });

    const part = response.candidates?.[0]?.content?.parts?.[0];
    const base64Audio = part?.inlineData?.data;
    if (!base64Audio) {
      throw new Error('EMPTY_AUDIO_RESPONSE');
    }

    return jsonResponse(200, {
      audioBase64: base64Audio,
      mimeType: part?.inlineData?.mimeType || 'audio/wav',
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
      return jsonResponse(429, {
        code: 'QUOTA_EXHAUSTED',
        error: 'โควตาเสียงพากย์ AI ฟรี (10 ครั้ง/วัน) เต็มแล้ว',
      });
    }
    return jsonResponse(500, {
      error: 'ไม่สามารถสร้างเสียงพากย์ได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง',
    });
  }
}
