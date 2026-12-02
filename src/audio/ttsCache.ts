const DB_NAME = 'dara-storylight-tts-cache';
const STORE_NAME = 'clips';
const DB_VERSION = 1;
const MAX_LOCAL_CLIPS = 320;
const COOLDOWN_STORAGE_KEY = 'dara_gemini_tts_cooldown_until';
const ENGINE_STORAGE_KEY = 'dara_preferred_voice_engine';
const DEFAULT_COOLDOWN_MS = 15 * 60 * 1000;
const SILENT_WAV_DATA_URL =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

const memoryAudioCache = new Map<string, string>();
const inFlightMp3Requests = new Map<string, Promise<string>>();
let dbPromise: Promise<IDBDatabase | null> | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let speechSessionId = 0;
let hasUnlockedSpeech = false;
let hasUnlockedAudioElement = false;

export function buildTtsCacheKey(
  voice: 'Kore' | 'Charon',
  lang: 'th' | 'en' | 'bilingual',
  text: string
): string {
  return `${voice}:${lang}:${text.trim()}`;
}

export function buildMp3CacheKey(lang: 'th' | 'en', text: string): string {
  return `mp3:${lang}:${text.trim()}`;
}

export function unlockHtmlAudioElement(audio: HTMLAudioElement | null): void {
  if (!audio || hasUnlockedAudioElement) return;
  hasUnlockedAudioElement = true;
  try {
    audio.muted = true;
    audio.src = SILENT_WAV_DATA_URL;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      void playPromise
        .then(() => {
          if (audio.src === SILENT_WAV_DATA_URL) {
            audio.pause();
            audio.currentTime = 0;
            audio.muted = false;
          }
        })
        .catch(() => {
          audio.muted = false;
          hasUnlockedAudioElement = false;
        });
    } else {
      audio.muted = false;
    }
  } catch {
    audio.muted = false;
    hasUnlockedAudioElement = false;
  }
}

export function getGeminiTtsCooldownRemainingMs(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.sessionStorage.getItem(COOLDOWN_STORAGE_KEY);
    if (!raw) return 0;
    const until = Number(raw);
    if (!Number.isFinite(until) || until <= Date.now()) {
      window.sessionStorage.removeItem(COOLDOWN_STORAGE_KEY);
      return 0;
    }
    return until - Date.now();
  } catch {
    return 0;
  }
}

export function markGeminiTtsCooldown(durationMs = DEFAULT_COOLDOWN_MS): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(COOLDOWN_STORAGE_KEY, String(Date.now() + durationMs));
    window.sessionStorage.setItem(ENGINE_STORAGE_KEY, 'device');
  } catch {
    // Ignore storage errors
  }
}

export function clearGeminiTtsCooldown(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(COOLDOWN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getPreferredVoiceEngine(): 'gemini' | 'device' {
  if (typeof window === 'undefined') return 'gemini';
  if (getGeminiTtsCooldownRemainingMs() > 0) return 'device';
  try {
    const saved = window.sessionStorage.getItem(ENGINE_STORAGE_KEY);
    if (saved === 'device' || saved === 'gemini') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'gemini';
}

export function setPreferredVoiceEngine(engine: 'gemini' | 'device'): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(ENGINE_STORAGE_KEY, engine);
    if (engine === 'gemini') {
      clearGeminiTtsCooldown();
    }
  } catch {
    // Ignore storage errors
  }
}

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
  const mem = memoryAudioCache.get(key);
  if (mem) return mem;

  const db = await openTtsDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        const record = req.result as { dataUrl?: string } | undefined;
        const dataUrl = typeof record?.dataUrl === 'string' ? record.dataUrl : null;
        if (dataUrl) {
          memoryAudioCache.set(key, dataUrl);
        }
        resolve(dataUrl);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function setCachedTtsAudio(key: string, dataUrl: string): Promise<void> {
  if (memoryAudioCache.size >= MAX_LOCAL_CLIPS) {
    const oldest = memoryAudioCache.keys().next().value;
    if (oldest) {
      memoryAudioCache.delete(oldest);
    }
  }
  memoryAudioCache.set(key, dataUrl);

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

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string' && reader.result.startsWith('data:')) {
        resolve(reader.result);
      } else {
        reject(new Error('Invalid audio blob'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read audio blob'));
    reader.readAsDataURL(blob);
  });
}

export async function fetchFallbackMp3DataUrl(text: string, lang: 'th' | 'en'): Promise<string> {
  const cleanText = text.trim().slice(0, 150);
  if (!cleanText) {
    throw new Error('ไม่พบข้อความสำหรับสร้างเสียง');
  }

  const cacheKey = buildMp3CacheKey(lang, cleanText);
  const cached = await getCachedTtsAudio(cacheKey);
  if (cached) {
    return cached;
  }

  const existingPromise = inFlightMp3Requests.get(cacheKey);
  if (existingPromise) {
    return existingPromise;
  }

  const promise = (async () => {
    try {
      const proxyUrl = `/api/stories/tts-mp3?tl=${encodeURIComponent(lang)}&q=${encodeURIComponent(cleanText)}`;
      const response = await fetch(proxyUrl);
      const contentType = (response.headers.get('content-type') || '').toLowerCase();

      if (response.ok && (contentType.includes('audio') || contentType.includes('mpeg'))) {
        const blob = await response.blob();
        if (blob.size > 0) {
          const dataUrl = await blobToDataUrl(blob);
          void setCachedTtsAudio(cacheKey, dataUrl);
          return dataUrl;
        }
      }
    } catch {
      // Fallback to direct Google Translate TTS MP3 URL if proxy is unavailable
    }

    return `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(
      lang
    )}&q=${encodeURIComponent(cleanText)}`;
  })().finally(() => {
    inFlightMp3Requests.delete(cacheKey);
  });

  inFlightMp3Requests.set(cacheKey, promise);
  return promise;
}

export function prefetchFallbackMp3(text: string, lang: 'th' | 'en'): void {
  const cleanText = text.trim().slice(0, 150);
  if (!cleanText) return;
  void fetchFallbackMp3DataUrl(cleanText, lang).catch(() => {
    // Best-effort background warm-up
  });
}

export function isDeviceSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

export function warmUpDeviceSpeechVoices(): void {
  if (!isDeviceSpeechSupported()) return;
  try {
    window.speechSynthesis.getVoices();
  } catch {
    // Ignore warm-up errors
  }
}

export function unlockDeviceSpeech(): void {
  if (!isDeviceSpeechSupported() || hasUnlockedSpeech) return;
  hasUnlockedSpeech = true;
  try {
    const synth = window.speechSynthesis;
    synth.getVoices();
    if (synth.paused) {
      synth.resume();
    }
    const isSafariOrIOS =
      typeof navigator !== 'undefined' &&
      (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
        /^((?!chrome|android).)*safari/i.test(navigator.userAgent));
    if (isSafariOrIOS && !synth.speaking && !synth.pending) {
      const primer = new SpeechSynthesisUtterance('');
      primer.volume = 0;
      primer.rate = 10;
      synth.speak(primer);
    }
  } catch {
    // Ignore unlock errors
  }
}

export function stopDeviceSpeech(): void {
  speechSessionId += 1;
  activeUtterance = null;
  if (isDeviceSpeechSupported()) {
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending || window.speechSynthesis.paused) {
        window.speechSynthesis.cancel();
      }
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
      window.clearTimeout(timeoutId);
      window.speechSynthesis.removeEventListener?.('voiceschanged', onVoicesChanged);
      resolve(window.speechSynthesis.getVoices());
    };
    const onVoicesChanged = () => {
      if (window.speechSynthesis.getVoices().length > 0) {
        finish();
      }
    };
    window.speechSynthesis.addEventListener?.('voiceschanged', onVoicesChanged);
    const timeoutId = window.setTimeout(finish, 1200);
  });
}

function isThaiVoice(voice: SpeechSynthesisVoice): boolean {
  const normLang = voice.lang.toLowerCase().replace(/_/g, '-');
  if (normLang === 'th-th' || normLang === 'th' || normLang.startsWith('th-')) {
    return true;
  }
  const lowerName = voice.name.toLowerCase();
  return lowerName.includes('thai') || voice.name.includes('ไทย');
}

export async function checkThaiDeviceVoiceSupport(): Promise<{
  supported: boolean;
  hasThaiVoice: boolean;
}> {
  if (!isDeviceSpeechSupported()) {
    return { supported: false, hasThaiVoice: false };
  }
  const voices = await getAvailableVoices();
  return {
    supported: true,
    hasThaiVoice: voices.some(isThaiVoice),
  };
}

interface PickedVoiceResult {
  voice: SpeechSynthesisVoice | undefined;
  utteranceLang: string;
  defaultFallbackVoice: SpeechSynthesisVoice | undefined;
  isThaiMissing: boolean;
}

function pickVoice(
  voices: SpeechSynthesisVoice[],
  lang: 'th' | 'en',
  voiceTone: 'Kore' | 'Charon'
): PickedVoiceResult {
  const defaultFallbackVoice = voices.find((v) => v.default) ?? voices[0];

  if (lang === 'en') {
    const candidates = voices.filter((v) => v.lang.toLowerCase().replace(/_/g, '-').startsWith('en'));
    if (candidates.length === 0) {
      return {
        voice: defaultFallbackVoice,
        utteranceLang: defaultFallbackVoice?.lang || 'en-US',
        defaultFallbackVoice,
        isThaiMissing: false,
      };
    }

    const localCandidates = candidates.filter((v) => v.localService);
    const pools = localCandidates.length > 0 ? [localCandidates, candidates] : [candidates];
    const preferredNames =
      voiceTone === 'Charon'
        ? ['Daniel', 'Arthur', 'Aaron', 'Alex', 'Guy', 'Google UK English Male']
        : ['Samantha', 'Karen', 'Aria', 'Jenny', 'Victoria', 'Google US English'];

    for (const pool of pools) {
      for (const name of preferredNames) {
        const match = pool.find((v) => v.name.includes(name));
        if (match) {
          return {
            voice: match,
            utteranceLang: match.lang || 'en-US',
            defaultFallbackVoice,
            isThaiMissing: false,
          };
        }
      }
      if (pool.length > 0) {
        return {
          voice: pool[0],
          utteranceLang: pool[0].lang || 'en-US',
          defaultFallbackVoice,
          isThaiMissing: false,
        };
      }
    }

    return {
      voice: candidates[0],
      utteranceLang: candidates[0].lang || 'en-US',
      defaultFallbackVoice,
      isThaiMissing: false,
    };
  }

  // Thai voice lookup: th-TH -> th / th-* -> name matching Thai/ไทย -> system default voice
  const thaiCandidates = voices.filter(isThaiVoice);
  if (thaiCandidates.length > 0) {
    const exactThTh = thaiCandidates.filter(
      (v) => v.lang.toLowerCase().replace(/_/g, '-') === 'th-th'
    );
    const orderedCandidates = exactThTh.length > 0 ? exactThTh : thaiCandidates;
    const localTh = orderedCandidates.filter((v) => v.localService);
    const pools = localTh.length > 0 ? [localTh, orderedCandidates] : [orderedCandidates];

    for (const pool of pools) {
      const preferredTh = pool.find(
        (v) =>
          v.name.includes('Premwadee') ||
          v.name.includes('Niwat') ||
          v.name.includes('Kanya') ||
          v.name.includes('Pattara') ||
          v.name.includes('Google')
      );
      const chosen = preferredTh ?? pool[0];
      if (chosen) {
        return {
          voice: chosen,
          utteranceLang: chosen.lang || 'th-TH',
          defaultFallbackVoice,
          isThaiMissing: false,
        };
      }
    }
  }

  // Fallback when no Thai voice is installed: use system default voice instead of going silent
  return {
    voice: defaultFallbackVoice,
    utteranceLang: defaultFallbackVoice?.lang || 'th',
    defaultFallbackVoice,
    isThaiMissing: true,
  };
}

function splitLongSegment(text: string, maxChars = 140): string[] {
  if (text.length <= maxChars) return [text];

  const spaceTokens = text.split(/\s+/).filter(Boolean);
  const refinedTokens: string[] = [];

  for (const token of spaceTokens) {
    if (token.length <= maxChars) {
      refinedTokens.push(token);
      continue;
    }

    // Handle Thai/CJK passages with few or no spaces without cutting mid-word
    const IntlWithSegmenter = Intl as typeof Intl & {
      Segmenter?: new (
        locale: string,
        options: { granularity: 'word' | 'grapheme' | 'sentence' }
      ) => { segment: (input: string) => Iterable<{ segment: string }> };
    };

    if (typeof IntlWithSegmenter.Segmenter === 'function') {
      const segmenter = new IntlWithSegmenter.Segmenter('th', { granularity: 'word' });
      let current = '';
      for (const { segment } of segmenter.segment(token)) {
        if (segment.length > maxChars) {
          if (current) {
            refinedTokens.push(current);
            current = '';
          }
          for (let i = 0; i < segment.length; i += maxChars) {
            refinedTokens.push(segment.slice(i, i + maxChars));
          }
        } else if ((current + segment).length > maxChars && current) {
          refinedTokens.push(current);
          current = segment;
        } else {
          current += segment;
        }
      }
      if (current) refinedTokens.push(current);
    } else {
      for (let i = 0; i < token.length; i += maxChars) {
        refinedTokens.push(token.slice(i, i + maxChars));
      }
    }
  }

  const out: string[] = [];
  let current = '';
  for (const token of refinedTokens) {
    const candidate = current ? `${current} ${token}` : token;
    if (candidate.length > maxChars && current) {
      out.push(current.trim());
      current = token;
    } else {
      current = candidate;
    }
  }
  if (current.trim()) out.push(current.trim());
  return out;
}

export function splitSpeechSegments(
  text: string,
  lang: 'th' | 'en' | 'bilingual'
): Array<{ text: string; lang: 'th' | 'en' }> {
  const trimmed = text.trim();
  if (!trimmed) return [];

  if (lang === 'bilingual') {
    const parts = trimmed
      .split(/\s*\.\.\.\s*/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length >= 2) {
      return [
        { text: parts[0], lang: 'th' },
        { text: parts.slice(1).join(' '), lang: 'en' },
      ];
    }
    const hasThai = /[\u0E00-\u0E7F]/.test(trimmed);
    return [{ text: trimmed, lang: hasThai ? 'th' : 'en' }];
  }

  return [{ text: trimmed, lang }];
}

export function splitIntoShortTtsChunks(text: string, maxChars = 145): string[] {
  const cleaned = text.replace(/\s*\.\.\.\s*/g, '. ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];

  const sentenceUnits = cleaned
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const pieces: string[] = [];
  for (const unit of sentenceUnits) {
    pieces.push(...splitLongSegment(unit, maxChars));
  }

  // Group 1-2 short sentences cleanly while staying strictly within maxChars (<= 150 chars)
  const chunks: string[] = [];
  let buffer = '';
  for (const piece of pieces) {
    const combined = buffer ? `${buffer} ${piece}` : piece;
    if (buffer && combined.length > maxChars) {
      chunks.push(buffer);
      buffer = piece;
    } else {
      buffer = combined;
    }
  }
  if (buffer) chunks.push(buffer);

  return chunks.length > 0 ? chunks : [cleaned.slice(0, maxChars)];
}

function splitIntoBedtimeChunks(text: string, maxChars = 140): string[] {
  return splitIntoShortTtsChunks(text, maxChars);
}

function speakChunk(
  chunk: string,
  utteranceLang: string,
  voiceObj: SpeechSynthesisVoice | undefined,
  defaultFallbackVoice: SpeechSynthesisVoice | undefined,
  voiceTone: 'Kore' | 'Charon',
  sessionId: number,
  shouldContinue: () => boolean,
  allowVoiceRetry = true
): Promise<boolean> {
  const isStillActive = () => speechSessionId === sessionId && shouldContinue();

  return new Promise((resolve, reject) => {
    if (!isStillActive()) {
      resolve(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(chunk);
    if (utteranceLang) {
      utterance.lang = utteranceLang;
    }
    if (voiceObj) {
      utterance.voice = voiceObj;
    }
    utterance.rate = utteranceLang.toLowerCase().startsWith('th') ? 0.9 : 0.86;
    utterance.pitch = voiceTone === 'Charon' ? 0.92 : 1.02;
    utterance.volume = 0.95;

    // Keep strong module reference so Chromium GC never drops the utterance mid-speech
    activeUtterance = utterance;

    let finished = false;
    let sawSpeaking = false;
    let quietTicksAfterSpeaking = 0;
    const maxDurationMs = Math.max(10000, chunk.length * 320);
    const startedAt = Date.now();

    const cleanup = () => {
      window.clearInterval(heartbeat);
      if (activeUtterance === utterance) {
        activeUtterance = null;
      }
    };

    const heartbeat = window.setInterval(() => {
      if (!isStillActive()) {
        cleanup();
        // Only cancel speechSynthesis if no newer speech session has already taken over
        if (speechSessionId === sessionId) {
          stopDeviceSpeech();
        }
        if (!finished) {
          finished = true;
          resolve(false);
        }
        return;
      }

      const synth = window.speechSynthesis;
      if (synth.paused) {
        try {
          synth.resume();
        } catch {
          // Ignore resume failure
        }
      }
      if (synth.speaking) {
        sawSpeaking = true;
        quietTicksAfterSpeaking = 0;
      } else if (sawSpeaking && !synth.pending && !synth.paused) {
        quietTicksAfterSpeaking += 1;
      }

      const elapsed = Date.now() - startedAt;
      // Guard against browser speechSynthesis engines where onend misses or speak() finishes/drops silently
      if (
        (sawSpeaking && quietTicksAfterSpeaking >= 3 && elapsed > 450) ||
        (!sawSpeaking && !synth.speaking && !synth.pending && !synth.paused && elapsed > 4000) ||
        elapsed > maxDurationMs
      ) {
        cleanup();
        if (!finished) {
          finished = true;
          resolve(isStillActive());
        }
      }
    }, 150);

    utterance.onend = () => {
      cleanup();
      if (finished) return;
      finished = true;
      resolve(isStillActive());
    };

    utterance.onerror = (event) => {
      cleanup();
      if (finished) return;
      finished = true;
      if (event.error === 'canceled' || event.error === 'interrupted' || !isStillActive()) {
        resolve(false);
        return;
      }
      if (
        allowVoiceRetry &&
        (event.error === 'voice-unavailable' || event.error === 'language-unavailable')
      ) {
        const nextVoice =
          voiceObj && defaultFallbackVoice && voiceObj !== defaultFallbackVoice
            ? defaultFallbackVoice
            : undefined;
        const nextLang = nextVoice?.lang || '';
        void speakChunk(
          chunk,
          nextLang,
          nextVoice,
          defaultFallbackVoice,
          voiceTone,
          sessionId,
          shouldContinue,
          false
        )
          .then(resolve)
          .catch(reject);
        return;
      }
      reject(new Error('ไม่สามารถใช้เสียงอ่านจากอุปกรณ์ได้ในขณะนี้'));
    };

    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      window.speechSynthesis.speak(utterance);
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    } catch {
      cleanup();
      if (!finished) {
        finished = true;
        reject(new Error('ไม่สามารถเปิดเสียงอ่านจากอุปกรณ์ได้ในขณะนี้'));
      }
    }
  });
}

export async function speakWithDeviceVoice(options: {
  text: string;
  lang: 'th' | 'en' | 'bilingual';
  voiceTone: 'Kore' | 'Charon';
  shouldContinue: () => boolean;
  onThaiVoiceStatus?: (hasThaiVoice: boolean) => void;
}): Promise<boolean> {
  if (!isDeviceSpeechSupported()) {
    throw new Error('เบราว์เซอร์นี้ไม่รองรับเสียงอ่านจากอุปกรณ์');
  }

  const wasActive =
    window.speechSynthesis.speaking ||
    window.speechSynthesis.pending ||
    window.speechSynthesis.paused;

  stopDeviceSpeech();
  const sessionId = speechSessionId;
  if (wasActive) {
    // Allow Chromium/WebKit a short beat after cancel() so the new utterance is never dropped
    await new Promise((r) => window.setTimeout(r, 80));
  }
  if (speechSessionId !== sessionId || !options.shouldContinue()) return false;

  const voices = await getAvailableVoices();
  if (speechSessionId !== sessionId || !options.shouldContinue()) return false;

  const segments: Array<{ text: string; lang: 'th' | 'en' }> = [];

  if (options.lang === 'bilingual') {
    const parts = options.text
      .split(/\s*\.\.\.\s*/)
      .map((p) => p.trim())
      .filter(Boolean);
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

  // Chrome Desktop keep-alive: pause + resume every 10s while speaking so long playback never stalls
  // Skip pause() on remote cloud voices (localService === false) since chunks are short (<10s) and pause() can cut remote streams
  const keepAliveTimer = window.setInterval(() => {
    if (speechSessionId !== sessionId || !options.shouldContinue()) {
      window.clearInterval(keepAliveTimer);
      return;
    }
    const synth = window.speechSynthesis;
    const activeVoice = activeUtterance?.voice;
    if (synth.speaking && !synth.paused && (!activeVoice || activeVoice.localService)) {
      try {
        synth.pause();
        synth.resume();
      } catch {
        // Ignore keep-alive error
      }
    }
  }, 10000);

  try {
    for (let sIdx = 0; sIdx < segments.length; sIdx += 1) {
      const seg = segments[sIdx];
      const picked = pickVoice(voices, seg.lang, options.voiceTone);
      if (seg.lang === 'th') {
        options.onThaiVoiceStatus?.(!picked.isThaiMissing);
      }

      // Keep Thai chunks <= 90 chars (~5-9s) and English chunks <= 130 chars (~6-9s) so Chrome Desktop never hits its 15s cutoff
      const maxChunkChars = seg.lang === 'th' ? 90 : 130;
      const chunks = splitIntoBedtimeChunks(seg.text, maxChunkChars);

      for (let cIdx = 0; cIdx < chunks.length; cIdx += 1) {
        if (speechSessionId !== sessionId || !options.shouldContinue()) return false;
        const ok = await speakChunk(
          chunks[cIdx],
          picked.utteranceLang,
          picked.voice,
          picked.defaultFallbackVoice,
          options.voiceTone,
          sessionId,
          options.shouldContinue
        );
        if (!ok) return false;
        if (cIdx < chunks.length - 1 && speechSessionId === sessionId && options.shouldContinue()) {
          await new Promise((r) => window.setTimeout(r, 70));
        }
      }

      if (sIdx < segments.length - 1 && speechSessionId === sessionId && options.shouldContinue()) {
        await new Promise((r) => window.setTimeout(r, 280));
      }
    }

    return speechSessionId === sessionId && options.shouldContinue();
  } finally {
    window.clearInterval(keepAliveTimer);
  }
}
