const DB_NAME = 'dara-storylight-tts-cache';
const STORE_NAME = 'clips';
const DB_VERSION = 1;
const MAX_LOCAL_CLIPS = 120;

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openTtsDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'key' });
          store.createIndex('createdAt', 'createdAt', { unique: false });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  return dbPromise;
}

export async function getCachedTtsAudio(key: string): Promise<string | null> {
  const db = await openTtsDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        const record = req.result as { dataUrl?: string } | undefined;
        resolve(typeof record?.dataUrl === 'string' ? record.dataUrl : null);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function setCachedTtsAudio(key: string, dataUrl: string): Promise<void> {
  const db = await openTtsDb();
  if (!db) return;

  try {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put({ key, dataUrl, createdAt: Date.now() });

    const countReq = store.count();
    countReq.onsuccess = () => {
      if (countReq.result > MAX_LOCAL_CLIPS) {
        const index = store.index('createdAt');
        const cursorReq = index.openCursor();
        let toDelete = countReq.result - MAX_LOCAL_CLIPS;
        cursorReq.onsuccess = () => {
          const cursor = cursorReq.result;
          if (cursor && toDelete > 0) {
            cursor.delete();
            toDelete -= 1;
            cursor.continue();
          }
        };
      }
    };
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function isDeviceSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function stopDeviceSpeech(): void {
  if (isDeviceSpeechSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancel errors
    }
  }
}

async function getAvailableVoices(): Promise<SpeechSynthesisVoice[]> {
  if (!isDeviceSpeechSupported()) return [];
  const existing = window.speechSynthesis.getVoices();
  if (existing.length > 0) return existing;

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.removeEventListener?.('voiceschanged', onVoicesChanged);
      resolve(window.speechSynthesis.getVoices());
    };
    const onVoicesChanged = () => finish();
    window.speechSynthesis.addEventListener?.('voiceschanged', onVoicesChanged);
    window.setTimeout(finish, 260);
  });
}

function pickVoice(
  voices: SpeechSynthesisVoice[],
  lang: 'th' | 'en',
  voiceTone: 'Kore' | 'Charon'
): SpeechSynthesisVoice | undefined {
  const prefix = lang === 'th' ? 'th' : 'en';
  const candidates = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  if (candidates.length === 0) return undefined;

  if (lang === 'en') {
    const preferredNames =
      voiceTone === 'Charon'
        ? ['Daniel', 'Arthur', 'Aaron', 'Google UK English Male', 'Alex']
        : ['Samantha', 'Karen', 'Google US English', 'Aria', 'Jenny', 'Victoria'];
    for (const name of preferredNames) {
      const match = candidates.find((v) => v.name.includes(name));
      if (match) return match;
    }
  } else {
    const preferredTh = candidates.find(
      (v) => v.name.includes('Premwadee') || v.name.includes('Kanya') || v.name.includes('Google')
    );
    if (preferredTh) return preferredTh;
  }

  return candidates[0];
}

function splitIntoBedtimeChunks(text: string): string[] {
  const cleaned = text.replace(/\s*\.\.\.\s*/g, '. ').trim();
  if (!cleaned) return [];

  const rawSegments = cleaned
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  for (const seg of rawSegments) {
    if (seg.length <= 150) {
      chunks.push(seg);
      continue;
    }
    const words = seg.split(/\s+/);
    let current = '';
    for (const word of words) {
      if ((current + ' ' + word).trim().length > 140 && current) {
        chunks.push(current.trim());
        current = word;
      } else {
        current = current ? `${current} ${word}` : word;
      }
    }
    if (current.trim()) chunks.push(current.trim());
  }

  return chunks.length > 0 ? chunks : [cleaned];
}

function speakChunk(
  chunk: string,
  lang: 'th' | 'en',
  voiceObj: SpeechSynthesisVoice | undefined,
  voiceTone: 'Kore' | 'Charon',
  shouldContinue: () => boolean
): Promise<boolean> {
  return new Promise((resolve, reject) => {
    if (!shouldContinue()) {
      resolve(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(chunk);
    utterance.lang = lang === 'th' ? 'th-TH' : 'en-US';
    if (voiceObj) {
      utterance.voice = voiceObj;
    }
    utterance.rate = lang === 'th' ? 0.88 : 0.84;
    utterance.pitch = voiceTone === 'Charon' ? 0.92 : 1.02;
    utterance.volume = 0.92;

    let finished = false;
    const heartbeat = window.setInterval(() => {
      if (!shouldContinue()) {
        window.clearInterval(heartbeat);
        stopDeviceSpeech();
        if (!finished) {
          finished = true;
          resolve(false);
        }
      }
    }, 150);

    utterance.onend = () => {
      window.clearInterval(heartbeat);
      if (finished) return;
      finished = true;
      resolve(shouldContinue());
    };

    utterance.onerror = (event) => {
      window.clearInterval(heartbeat);
      if (finished) return;
      finished = true;
      if (event.error === 'canceled' || event.error === 'interrupted' || !shouldContinue()) {
        resolve(false);
      } else {
        reject(new Error('ไม่สามารถใช้เสียงอ่านจากอุปกรณ์ได้ในขณะนี้'));
      }
    };

    window.speechSynthesis.speak(utterance);
  });
}

export async function speakWithDeviceVoice(options: {
  text: string;
  lang: 'th' | 'en' | 'bilingual';
  voiceTone: 'Kore' | 'Charon';
  shouldContinue: () => boolean;
}): Promise<boolean> {
  if (!isDeviceSpeechSupported()) {
    throw new Error('เบราว์เซอร์นี้ไม่รองรับเสียงอ่านจากอุปกรณ์');
  }

  stopDeviceSpeech();
  const voices = await getAvailableVoices();
  if (!options.shouldContinue()) return false;

  const segments: Array<{ text: string; lang: 'th' | 'en' }> = [];

  if (options.lang === 'bilingual') {
    const parts = options.text.split(/\s*\.\.\.\s*/).map((p) => p.trim()).filter(Boolean);
    if (parts.length >= 2) {
      segments.push({ text: parts[0], lang: 'th' });
      segments.push({ text: parts.slice(1).join(' '), lang: 'en' });
    } else {
      const hasThai = /[\u0E00-\u0E7F]/.test(options.text);
      segments.push({ text: options.text, lang: hasThai ? 'th' : 'en' });
    }
  } else {
    segments.push({ text: options.text, lang: options.lang });
  }

  for (let sIdx = 0; sIdx < segments.length; sIdx += 1) {
    const seg = segments[sIdx];
    const voiceObj = pickVoice(voices, seg.lang, options.voiceTone);
    const chunks = splitIntoBedtimeChunks(seg.text);

    for (const chunk of chunks) {
      if (!options.shouldContinue()) return false;
      const ok = await speakChunk(chunk, seg.lang, voiceObj, options.voiceTone, options.shouldContinue);
      if (!ok) return false;
    }

    if (sIdx < segments.length - 1 && options.shouldContinue()) {
      await new Promise((r) => window.setTimeout(r, 320));
    }
  }

  return options.shouldContinue();
}
