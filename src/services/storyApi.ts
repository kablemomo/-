import type { BedtimeStory, GenerateStoryRequest } from '../types/story';

export class QuotaExhaustedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'QuotaExhaustedError';
  }
}

export class MissingStaticApiKeyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MissingStaticApiKeyError';
  }
}

export async function generateStoryRequest(req: GenerateStoryRequest): Promise<BedtimeStory> {
  const response = await fetch('/api/stories/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });

  const contentType = response.headers.get('content-type') || '';
  const isBackendMissing =
    response.status === 404 || response.status === 405 || !contentType.includes('application/json');

  if (isBackendMissing) {
    throw new MissingStaticApiKeyError(
      'ไม่สามารถเชื่อมต่อบริการสร้างนิทานของเซิร์ฟเวอร์ได้ในขณะนี้ กรุณาตรวจสอบการทำงานของเซิร์ฟเวอร์'
    );
  }

  const payload = (await response.json()) as { story?: BedtimeStory; code?: string; error?: string };

  if (response.status === 429 || payload.code === 'QUOTA_EXHAUSTED') {
    throw new QuotaExhaustedError(
      payload.error ||
        'โควตาการสร้างนิทานด้วย AI แบบฟรีเต็มชั่วคราว กรุณารอสักครู่ หรืออัปเกรด API Key แบบชำระเงินใน Settings > Secrets'
    );
  }

  if (!response.ok || !payload.story) {
    throw new Error(payload.error || 'เกิดข้อผิดพลาดในการสร้างนิทาน กรุณาลองใหม่อีกครั้ง');
  }

  return payload.story;
}

export async function narrateTextRequest(params: {
  text: string;
  language: 'th' | 'en' | 'bilingual';
  voice: 'Kore' | 'Charon';
}): Promise<{ audioBase64: string; mimeType: string }> {
  const trimmedText = params.text.trim().slice(0, 1200);
  if (!trimmedText) {
    throw new Error('ไม่พบข้อความสำหรับสร้างเสียงพากย์');
  }

  const response = await fetch('/api/stories/narrate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: trimmedText,
      language: params.language,
      voice: params.voice,
    }),
  });

  const contentType = response.headers.get('content-type') || '';
  const isBackendMissing =
    response.status === 404 || response.status === 405 || !contentType.includes('application/json');

  if (isBackendMissing) {
    throw new MissingStaticApiKeyError(
      'ไม่สามารถเชื่อมต่อบริการเสียงพากย์ของเซิร์ฟเวอร์ได้ในขณะนี้'
    );
  }

  const payload = (await response.json()) as {
    audioBase64?: string;
    mimeType?: string;
    code?: string;
    error?: string;
  };

  if (response.status === 429 || payload.code === 'QUOTA_EXHAUSTED') {
    throw new QuotaExhaustedError(
      payload.error ||
        'โควตาเสียงพากย์ AI ฟรี (10 ครั้ง/วัน) เต็มแล้ว สามารถเพิ่มโควตาได้ใน Settings > Secrets'
    );
  }

  if (!response.ok || !payload.audioBase64) {
    throw new Error(payload.error || 'ไม่สามารถสร้างเสียงพากย์ได้ในขณะนี้');
  }

  return {
    audioBase64: payload.audioBase64,
    mimeType: payload.mimeType || 'audio/wav',
  };
}
