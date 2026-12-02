import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Moon,
  Puzzle,
  Repeat,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import type { BedtimeStory, ReadingLanguageMode, VocabularyItem } from '../types/story';
import {
  buildTtsCacheKey,
  fetchFallbackMp3DataUrl,
  getCachedTtsAudio,
  getGeminiTtsCooldownRemainingMs,
  getPreferredVoiceEngine,
  isDeviceSpeechSupported,
  markGeminiTtsCooldown,
  prefetchFallbackMp3,
  setCachedTtsAudio,
  setPreferredVoiceEngine,
  speakWithDeviceVoice,
  splitIntoShortTtsChunks,
  splitSpeechSegments,
  stopDeviceSpeech,
  unlockDeviceSpeech,
  unlockHtmlAudioElement,
  warmUpDeviceSpeechVoices,
} from '../audio/ttsCache';
import { StoryIllustration } from './StoryIllustration';
import { VocabularyGame, extractStoryVocabulary } from './VocabularyGame';
import { QuotaExhaustedError, narrateTextRequest } from '../services/storyApi';

interface StoryReaderProps {
  story: BedtimeStory;
  languageMode: ReadingLanguageMode;
  initialView?: 'read' | 'game';
  onChangeLanguageMode: (mode: ReadingLanguageMode) => void;
  onClose: () => void;
}

type FontSizeLevel = 'sm' | 'md' | 'lg';
type NarratorVoice = 'Kore' | 'Charon';
type VoiceEngine = 'gemini' | 'device';
type BilingualAudioChoice = 'th' | 'en' | 'both';
type NarrationStatus = 'idle' | 'loading' | 'playing';

const LANGUAGE_TABS: Array<{ id: ReadingLanguageMode; label: string }> = [
  { id: 'bilingual', label: '2 ภาษา' },
  { id: 'th', label: 'ไทย' },
  { id: 'en', label: 'EN' },
];

const VOICE_OPTIONS: Array<{ id: NarratorVoice; label: string }> = [
  { id: 'Kore', label: 'เสียงนุ่มนวล' },
  { id: 'Charon', label: 'เสียงทุ้มอบอุ่น' },
];

const BILINGUAL_AUDIO_TABS: Array<{ id: BilingualAudioChoice; label: string }> = [
  { id: 'th', label: 'พากย์ไทย' },
  { id: 'en', label: 'EN' },
  { id: 'both', label: 'ไทย+EN' },
];

const FONT_SIZE_CLASSES: Record<FontSizeLevel, { th: string; en: string }> = {
  sm: { th: 'text-base sm:text-lg leading-[1.85]', en: 'text-[15px] sm:text-base leading-[1.75]' },
  md: { th: 'text-lg sm:text-xl leading-[1.9]', en: 'text-base sm:text-lg leading-[1.75]' },
  lg: { th: 'text-xl sm:text-2xl leading-[1.9]', en: 'text-lg sm:text-xl leading-[1.8]' },
};

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderTextWithVocabulary(
  text: string,
  vocabulary: VocabularyItem[] | undefined,
  field: 'wordTh' | 'wordEn',
  activeWordId: string | null,
  onWordClick: (word: VocabularyItem) => void
): ReactNode {
  if (!vocabulary || vocabulary.length === 0) return text;

  const sorted = [...vocabulary]
    .filter((v) => v[field]?.trim())
    .sort((a, b) => b[field].length - a[field].length);

  if (sorted.length === 0) return text;

  const pattern = sorted
    .map((v) => {
      const escaped = escapeRegExp(v[field].trim());
      return field === 'wordEn' ? `\\b${escaped}\\b` : escaped;
    })
    .join('|');
  const regex = new RegExp(`(${pattern})`, field === 'wordEn' ? 'gi' : 'g');
  const parts = text.split(regex);

  return parts.map((part, idx) => {
    const matched = sorted.find((v) =>
      field === 'wordEn'
        ? v[field].trim().toLowerCase() === part.toLowerCase()
        : v[field].trim() === part
    );

    if (!matched) {
      return <span key={idx}>{part}</span>;
    }

    const isActive = activeWordId === matched.id;
    return (
      <button
        key={`${matched.id}-${idx}`}
        type="button"
        onClick={() => onWordClick(matched)}
        title={`${matched.wordTh} (${matched.wordEn})`}
        className={`inline border-b transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E8B86D] ${
          isActive
            ? 'border-[#E8B86D] bg-[#E8B86D]/20 text-[#F7E3BA] rounded px-0.5'
            : 'border-[#E8B86D]/60 text-[#F7E3BA] hover:border-[#E8B86D] hover:text-[#E8B86D]'
        }`}
      >
        {part}
      </button>
    );
  });
}

export function StoryReader({
  story,
  languageMode,
  initialView = 'read',
  onChangeLanguageMode,
  onClose,
}: StoryReaderProps) {
  // -1 represents the Story Cover Spread before Page 1
  const [readerView, setReaderView] = useState<'read' | 'game'>(initialView);
  const [pageIndex, setPageIndex] = useState(-1);
  const [fontSize, setFontSize] = useState<FontSizeLevel>('md');
  const [voice, setVoice] = useState<NarratorVoice>('Kore');
  const [voiceEngine, setVoiceEngine] = useState<VoiceEngine>(() => getPreferredVoiceEngine());
  const [bilingualAudio, setBilingualAudio] = useState<BilingualAudioChoice>('th');
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [loopStory, setLoopStory] = useState(false);
  const [narrationStatus, setNarrationStatus] = useState<NarrationStatus>('idle');
  const [activeWordId, setActiveWordId] = useState<string | null>(null);
  const [narrationNotice, setNarrationNotice] = useState<string | null>(null);
  const [missingThaiDeviceVoice, setMissingThaiDeviceVoice] = useState(false);
  const [narrationError, setNarrationError] = useState<string | null>(null);

  const sharedAudioRef = useRef<HTMLAudioElement | null>(null);
  const playbackTokenRef = useRef(0);
  const autoTriggerPageRef = useRef<number | null>(null);
  const skipTitleLeadInRef = useRef(false);

  const pages = story.pages;
  const isCover = pageIndex === -1;
  const currentPage = pageIndex >= 0 ? (pages[pageIndex] ?? pages[0]) : null;
  const isLastPage = pageIndex === pages.length - 1;

  const stopNarration = useCallback(() => {
    playbackTokenRef.current += 1;
    autoTriggerPageRef.current = null;
    if (sharedAudioRef.current) {
      sharedAudioRef.current.onended = null;
      sharedAudioRef.current.onerror = null;
      sharedAudioRef.current.pause();
      try {
        sharedAudioRef.current.currentTime = 0;
      } catch {
        // Ignore seek reset error on unbuffered source
      }
    }
    stopDeviceSpeech();
    setActiveWordId(null);
    setNarrationStatus('idle');
  }, []);

  useEffect(() => {
    warmUpDeviceSpeechVoices();
  }, []);

  useEffect(() => {
    stopNarration();
    setReaderView(initialView);
    setPageIndex(-1);
    skipTitleLeadInRef.current = false;
    setNarrationError(null);
    setMissingThaiDeviceVoice(false);
    const preferred = getPreferredVoiceEngine();
    setVoiceEngine(preferred);
    if (getGeminiTtsCooldownRemainingMs() > 0) {
      setNarrationNotice(
        'โควตาเสียงพากย์ AI เต็มชั่วคราว — ระบบใช้เสียงพากย์ MP3 สำรองให้อัตโนมัติ เพื่อให้ฟังนิทานต่อเนื่องได้ทุกเครื่องค่ะ'
      );
    } else {
      setNarrationNotice(null);
    }
  }, [story.id, initialView, stopNarration]);

  useEffect(() => {
    return () => {
      stopNarration();
    };
  }, [stopNarration]);

  const fetchClipDataUrl = useCallback(
    async (
      text: string,
      lang: 'th' | 'en' | 'bilingual',
      selectedVoice: NarratorVoice
    ): Promise<string> => {
      const cacheKey = buildTtsCacheKey(selectedVoice, lang, text);
      const persisted = await getCachedTtsAudio(cacheKey);
      if (persisted) {
        return persisted;
      }

      const payload = await narrateTextRequest({
        text,
        language: lang,
        voice: selectedVoice,
      });

      const dataUrl = `data:${payload.mimeType || 'audio/wav'};base64,${payload.audioBase64}`;
      void setCachedTtsAudio(cacheKey, dataUrl);
      return dataUrl;
    },
    []
  );

  const playSingleClip = useCallback((dataUrl: string, token: number): Promise<boolean> => {
    return new Promise((resolve, reject) => {
      if (playbackTokenRef.current !== token) {
        resolve(false);
        return;
      }

      const audio = sharedAudioRef.current ?? new Audio();
      sharedAudioRef.current = audio;

      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio.muted = false;
      audio.volume = 0.94;
      audio.src = dataUrl;

      audio.onended = () => {
        audio.onended = null;
        audio.onerror = null;
        resolve(playbackTokenRef.current === token);
      };

      audio.onerror = () => {
        audio.onended = null;
        audio.onerror = null;
        reject(new Error('ไม่สามารถเล่นไฟล์เสียงพากย์ได้'));
      };

      void audio.play().catch((err) => {
        audio.onended = null;
        audio.onerror = null;
        const isNotAllowed = err instanceof Error && err.name === 'NotAllowedError';
        reject(
          new Error(
            isNotAllowed
              ? 'เบราว์เซอร์บนมือถือบล็อกการเล่นเสียงอัตโนมัติ — กรุณาแตะปุ่ม "ทดสอบเสียง" หรือ "เปิดเสียงพากย์ให้ฟัง" ค่ะ'
              : err instanceof Error
                ? err.message
                : 'ไม่สามารถเล่นไฟล์เสียงพากย์ได้'
          )
        );
      });
    });
  }, []);

  const playMp3BackupNarration = useCallback(
    async (
      text: string,
      lang: 'th' | 'en' | 'bilingual',
      token: number,
      onChunkStarted?: () => void
    ): Promise<boolean> => {
      const segments = splitSpeechSegments(text, lang);
      if (segments.length === 0) return true;

      try {
        for (let sIdx = 0; sIdx < segments.length; sIdx += 1) {
          const seg = segments[sIdx];
          const chunks = splitIntoShortTtsChunks(seg.text, 145);

          for (let cIdx = 0; cIdx < chunks.length; cIdx += 1) {
            if (playbackTokenRef.current !== token) return false;
            const chunk = chunks[cIdx];

            if (cIdx + 1 < chunks.length) {
              prefetchFallbackMp3(chunks[cIdx + 1], seg.lang);
            }

            const mp3Url = await fetchFallbackMp3DataUrl(chunk, seg.lang);
            if (playbackTokenRef.current !== token) return false;

            onChunkStarted?.();
            const completed = await playSingleClip(mp3Url, token);
            if (!completed || playbackTokenRef.current !== token) return false;

            if (cIdx < chunks.length - 1) {
              await new Promise((r) => window.setTimeout(r, 60));
            }
          }

          if (sIdx < segments.length - 1 && playbackTokenRef.current === token) {
            await new Promise((r) => window.setTimeout(r, 320));
          }
        }

        return playbackTokenRef.current === token;
      } catch (mp3Err) {
        if (playbackTokenRef.current !== token) return false;
        const msg = mp3Err instanceof Error ? mp3Err.message : '';
        // If browser blocked autoplay, surface prompt instead of silently dropping
        if (msg.includes('บล็อกการเล่นเสียงอัตโนมัติ')) {
          throw mp3Err;
        }
        // Final safety net: fall back to Web Speech API if MP3 stream is unreachable (e.g. offline)
        if (isDeviceSpeechSupported()) {
          onChunkStarted?.();
          return speakWithDeviceVoice({
            text,
            lang,
            voiceTone: voice,
            shouldContinue: () => playbackTokenRef.current === token,
            onThaiVoiceStatus: (hasThai) => setMissingThaiDeviceVoice(!hasThai),
          });
        }
        throw mp3Err;
      }
    },
    [playSingleClip, voice]
  );

  const handleWordPronounce = useCallback(
    async (word: VocabularyItem, forcedLang?: 'th' | 'en' | 'bilingual') => {
      unlockHtmlAudioElement(sharedAudioRef.current);
      unlockDeviceSpeech();
      stopNarration();
      const token = playbackTokenRef.current;
      setNarrationError(null);
      setActiveWordId(word.id);

      const lang: 'th' | 'en' | 'bilingual' =
        forcedLang ??
        (languageMode === 'th' ? 'th' : languageMode === 'en' ? 'en' : 'bilingual');
      const spokenText =
        lang === 'th'
          ? word.wordTh
          : lang === 'en'
            ? word.wordEn
            : `${word.wordTh} ... ${word.wordEn}`;

      try {
        const cacheKey = buildTtsCacheKey(voice, lang, spokenText);
        const cachedClip = await getCachedTtsAudio(cacheKey);
        if (playbackTokenRef.current !== token) return;

        // Always play cached AI clip immediately when available (even during API cooldown)
        if (cachedClip && (voiceEngine === 'gemini' || getGeminiTtsCooldownRemainingMs() > 0)) {
          await playSingleClip(cachedClip, token);
          if (playbackTokenRef.current !== token) return;
          setActiveWordId(null);
          return;
        }

        if (voiceEngine === 'device' || getGeminiTtsCooldownRemainingMs() > 0) {
          await playMp3BackupNarration(spokenText, lang, token);
          if (playbackTokenRef.current !== token) return;
          setActiveWordId(null);
          return;
        }

        const dataUrl = await fetchClipDataUrl(spokenText, lang, voice);
        if (playbackTokenRef.current !== token) return;

        await playSingleClip(dataUrl, token);
        if (playbackTokenRef.current !== token) return;
        setActiveWordId(null);
      } catch (err) {
        if (playbackTokenRef.current !== token) return;
        if (err instanceof QuotaExhaustedError) {
          markGeminiTtsCooldown();
        }
        const reason =
          err instanceof Error && err.message ? err.message : 'เสียงพากย์ AI ไม่พร้อมใช้งานชั่วคราว';
        if (reason.includes('บล็อกการเล่นเสียงอัตโนมัติ')) {
          setActiveWordId(null);
          setNarrationError(reason);
          return;
        }
        setNarrationNotice(
          `${reason} — ระบบสลับเป็นเสียงพากย์ MP3 สำรองให้อัตโนมัติเพื่อให้ฟังต่อได้ทุกเครื่องค่ะ`
        );
        setVoiceEngine('device');
        setPreferredVoiceEngine('device');
        try {
          await playMp3BackupNarration(spokenText, lang, token);
          if (playbackTokenRef.current === token) {
            setActiveWordId(null);
          }
          return;
        } catch (fallbackErr) {
          setActiveWordId(null);
          setNarrationError(
            fallbackErr instanceof Error ? fallbackErr.message : 'ไม่สามารถออกเสียงคำศัพท์ได้'
          );
          return;
        }
      }
    },
    [
      fetchClipDataUrl,
      languageMode,
      playMp3BackupNarration,
      playSingleClip,
      stopNarration,
      voice,
      voiceEngine,
    ]
  );

  const handleTestAudio = useCallback(async () => {
    unlockHtmlAudioElement(sharedAudioRef.current);
    unlockDeviceSpeech();
    stopNarration();
    const token = playbackTokenRef.current;
    setNarrationError(null);
    setMissingThaiDeviceVoice(false);
    setNarrationStatus('loading');

    const testLang: 'th' | 'en' = languageMode === 'en' ? 'en' : 'th';
    const testText =
      testLang === 'en'
        ? 'Hello, bedtime story audio is ready.'
        : 'สวัสดีค่ะ พร้อมเล่านิทานกล่อมนอนแล้วค่ะ';

    try {
      if (voiceEngine === 'gemini' && getGeminiTtsCooldownRemainingMs() === 0) {
        try {
          const dataUrl = await fetchClipDataUrl(testText, testLang, voice);
          if (playbackTokenRef.current !== token) return;
          setNarrationStatus('playing');
          await playSingleClip(dataUrl, token);
          if (playbackTokenRef.current === token) {
            setNarrationStatus('idle');
            setNarrationNotice('ทดสอบเสียงเรียบร้อยแล้วค่ะ กดฟังนิทานต่อเนื่องทั้งเรื่องได้เลย');
          }
          return;
        } catch (err) {
          if (playbackTokenRef.current !== token) return;
          if (err instanceof QuotaExhaustedError) {
            markGeminiTtsCooldown();
          }
          setVoiceEngine('device');
          setPreferredVoiceEngine('device');
        }
      }

      const ok = await playMp3BackupNarration(testText, testLang, token, () => {
        if (playbackTokenRef.current === token) {
          setNarrationStatus('playing');
        }
      });
      if (playbackTokenRef.current === token) {
        setNarrationStatus('idle');
        if (ok) {
          setNarrationNotice(
            'ทดสอบเสียง MP3 สำรองเรียบร้อยแล้วค่ะ สามารถกดฟังนิทานต่อเนื่องจนจบเรื่องได้เลย'
          );
        }
      }
    } catch (err) {
      if (playbackTokenRef.current !== token) return;
      setNarrationStatus('idle');
      setNarrationError(err instanceof Error ? err.message : 'ไม่สามารถทดสอบเสียงได้');
    }
  }, [fetchClipDataUrl, languageMode, playMp3BackupNarration, playSingleClip, stopNarration, voice, voiceEngine]);

  const startNarrationForIndex = useCallback(
    async (targetIndex: number) => {
      unlockHtmlAudioElement(sharedAudioRef.current);
      unlockDeviceSpeech();
      stopNarration();
      const token = playbackTokenRef.current;
      setNarrationError(null);
      setNarrationStatus('loading');

      let sequence: Array<{ lang: 'th' | 'en'; text: string }> = [];

      if (targetIndex === -1) {
        const titleThText = `เรื่อง ${story.titleTh}`;
        const titleEnText = `Story: ${story.titleEn}`;

        sequence =
          languageMode === 'th'
            ? [{ lang: 'th', text: titleThText }]
            : languageMode === 'en'
              ? [{ lang: 'en', text: titleEnText }]
              : bilingualAudio === 'th'
                ? [{ lang: 'th', text: titleThText }]
                : bilingualAudio === 'en'
                  ? [{ lang: 'en', text: titleEnText }]
                  : [
                      { lang: 'th', text: titleThText },
                      { lang: 'en', text: titleEnText },
                    ];
      } else {
        const targetPage = pages[targetIndex];
        if (!targetPage) {
          setNarrationStatus('idle');
          return;
        }

        const targetIsFirst = targetIndex === 0;
        const targetIsLast = targetIndex === pages.length - 1;
        const includeTitleLead = targetIsFirst && !skipTitleLeadInRef.current;
        skipTitleLeadInRef.current = false;

        const baseTh = targetIsLast ? `${targetPage.textTh} ... ${story.moralTh}` : targetPage.textTh;
        const baseEn = targetIsLast ? `${targetPage.textEn} ... ${story.moralEn}` : targetPage.textEn;

        const thFull = includeTitleLead ? `เรื่อง ${story.titleTh} ... ${baseTh}` : baseTh;
        const enFull = includeTitleLead ? `Story: ${story.titleEn} ... ${baseEn}` : baseEn;

        sequence =
          languageMode === 'th'
            ? [{ lang: 'th', text: thFull }]
            : languageMode === 'en'
              ? [{ lang: 'en', text: enFull }]
              : bilingualAudio === 'th'
                ? [{ lang: 'th', text: thFull }]
                : bilingualAudio === 'en'
                  ? [{ lang: 'en', text: enFull }]
                  : [
                      { lang: 'th', text: thFull },
                      { lang: 'en', text: enFull },
                    ];
      }

      try {
        let activeEngine: VoiceEngine = voiceEngine;

        for (let i = 0; i < sequence.length; i += 1) {
          if (playbackTokenRef.current !== token) return;
          const item = sequence[i];
          const itemCacheKey = buildTtsCacheKey(voice, item.lang, item.text);
          const cachedClip = await getCachedTtsAudio(itemCacheKey);
          if (playbackTokenRef.current !== token) return;

          if (cachedClip && (activeEngine === 'gemini' || getGeminiTtsCooldownRemainingMs() > 0)) {
            setNarrationStatus('playing');
            try {
              const completedCached = await playSingleClip(cachedClip, token);
              if (!completedCached || playbackTokenRef.current !== token) return;
              if (i < sequence.length - 1) {
                await new Promise((r) => window.setTimeout(r, 550));
              }
              continue;
            } catch (cachePlayErr) {
              if (playbackTokenRef.current !== token) return;
              const cacheErrMsg = cachePlayErr instanceof Error ? cachePlayErr.message : '';
              if (cacheErrMsg.includes('บล็อกการเล่นเสียงอัตโนมัติ')) {
                throw cachePlayErr;
              }
              const completedFallback = await playMp3BackupNarration(
                item.text,
                item.lang,
                token,
                () => {
                  if (playbackTokenRef.current === token) setNarrationStatus('playing');
                }
              );
              if (!completedFallback || playbackTokenRef.current !== token) return;
              if (i < sequence.length - 1) {
                await new Promise((r) => window.setTimeout(r, 550));
              }
              continue;
            }
          }

          if (activeEngine === 'gemini' && getGeminiTtsCooldownRemainingMs() === 0) {
            try {
              setNarrationStatus('loading');
              const dataUrl = await fetchClipDataUrl(item.text, item.lang, voice);
              if (playbackTokenRef.current !== token) return;

              setNarrationStatus('playing');
              const completed = await playSingleClip(dataUrl, token);
              if (!completed || playbackTokenRef.current !== token) return;
            } catch (err) {
              if (playbackTokenRef.current !== token) return;
              const errMsg = err instanceof Error ? err.message : '';
              if (errMsg.includes('บล็อกการเล่นเสียงอัตโนมัติ')) {
                throw err;
              }
              if (err instanceof QuotaExhaustedError) {
                markGeminiTtsCooldown();
              }
              const reason = errMsg || 'เสียงพากย์ AI ไม่พร้อมใช้งานชั่วคราว';
              setNarrationNotice(
                `${reason} — ระบบสลับเป็นเสียงพากย์ MP3 สำรองให้อัตโนมัติเพื่อให้ฟังนิทานต่อได้ทุกเครื่องค่ะ`
              );
              setVoiceEngine('device');
              setPreferredVoiceEngine('device');
              activeEngine = 'device';

              const completedFallback = await playMp3BackupNarration(
                item.text,
                item.lang,
                token,
                () => {
                  if (playbackTokenRef.current === token) setNarrationStatus('playing');
                }
              );
              if (!completedFallback || playbackTokenRef.current !== token) return;
            }
          } else {
            const completed = await playMp3BackupNarration(item.text, item.lang, token, () => {
              if (playbackTokenRef.current === token) setNarrationStatus('playing');
            });
            if (!completed || playbackTokenRef.current !== token) return;
          }

          if (i < sequence.length - 1) {
            await new Promise((r) => window.setTimeout(r, 550));
          }
        }

        if (playbackTokenRef.current !== token) return;

        if (targetIndex === -1) {
          // Cover finishes reading title -> turn smoothly into Page 1 without repeating title
          await new Promise((r) => window.setTimeout(r, 700));
          if (playbackTokenRef.current !== token) return;
          skipTitleLeadInRef.current = true;
          autoTriggerPageRef.current = 0;
          setPageIndex(0);
        } else if (autoAdvance && targetIndex < pages.length - 1) {
          const nextPageIdx = targetIndex + 1;
          await new Promise((r) => window.setTimeout(r, 900));
          if (playbackTokenRef.current !== token) return;
          autoTriggerPageRef.current = nextPageIdx;
          setPageIndex(nextPageIdx);
        } else if (loopStory && targetIndex === pages.length - 1) {
          await new Promise((r) => window.setTimeout(r, 1400));
          if (playbackTokenRef.current !== token) return;
          skipTitleLeadInRef.current = false;
          autoTriggerPageRef.current = 0;
          setPageIndex(0);
        } else {
          setNarrationStatus('idle');
        }
      } catch (err) {
        if (playbackTokenRef.current !== token) return;
        setNarrationStatus('idle');
        setNarrationError(err instanceof Error ? err.message : 'ไม่สามารถเปิดเสียงพากย์ได้');
      }
    },
    [
      autoAdvance,
      bilingualAudio,
      fetchClipDataUrl,
      languageMode,
      loopStory,
      pages,
      playMp3BackupNarration,
      playSingleClip,
      stopNarration,
      story.moralEn,
      story.moralTh,
      story.titleEn,
      story.titleTh,
      voice,
      voiceEngine,
    ]
  );

  useEffect(() => {
    if (autoTriggerPageRef.current === pageIndex) {
      autoTriggerPageRef.current = null;
      void startNarrationForIndex(pageIndex);
    }
  }, [pageIndex, startNarrationForIndex]);

  const handleManualPageChange = useCallback(
    (nextIndex: number) => {
      stopNarration();
      skipTitleLeadInRef.current = false;
      setNarrationError(null);
      setPageIndex(nextIndex);
    },
    [stopNarration]
  );

  const handleReplayCurrentPage = useCallback(() => {
    skipTitleLeadInRef.current = false;
    void startNarrationForIndex(pageIndex);
  }, [pageIndex, startNarrationForIndex]);

  const handleReplayFromStart = useCallback(() => {
    stopNarration();
    skipTitleLeadInRef.current = false;
    setNarrationError(null);
    if (pageIndex === 0) {
      void startNarrationForIndex(0);
    } else {
      autoTriggerPageRef.current = 0;
      setPageIndex(0);
    }
  }, [pageIndex, startNarrationForIndex, stopNarration]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopNarration();
        onClose();
        return;
      }
      if (readerView !== 'read') return;
      if (e.key === 'ArrowRight') {
        handleManualPageChange(Math.min(pages.length - 1, pageIndex + 1));
      } else if (e.key === 'ArrowLeft') {
        handleManualPageChange(Math.max(-1, pageIndex - 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleManualPageChange, onClose, pageIndex, pages.length, readerView, stopNarration]);

  const cycleFontSize = () => {
    setFontSize((prev) => (prev === 'sm' ? 'md' : prev === 'md' ? 'lg' : 'sm'));
  };

  const fontLabel = fontSize === 'sm' ? 'ก เล็ก' : fontSize === 'md' ? 'ก กลาง' : 'ก ใหญ่';
  const sizeSpec = FONT_SIZE_CLASSES[fontSize];
  const isNarrating = narrationStatus !== 'idle';
  const pageVocab = currentPage?.vocabulary ?? [];
  const storyVocabCount = extractStoryVocabulary(story).length;
  const missingThaiVoiceNotice =
    missingThaiDeviceVoice && (voiceEngine === 'device' || Boolean(narrationNotice)) && languageMode !== 'en'
      ? 'อุปกรณ์หรือเบราว์เซอร์นี้ยังไม่มีเสียงอ่านภาษาไทยรองรับ ระบบจึงใช้เสียงเริ่มต้นของเครื่องแทน — แนะนำให้เปิดผ่าน Google Chrome เพื่อฟังเสียงภาษาไทยชัดเจนค่ะ'
      : null;
  const combinedGameNotice = [narrationNotice, missingThaiVoiceNotice].filter(Boolean).join(' • ') || null;
  const sceneCaption = currentPage
    ? languageMode === 'en'
      ? currentPage.sceneLabelEn
      : languageMode === 'th'
        ? currentPage.sceneLabelTh
        : [currentPage.sceneLabelTh, currentPage.sceneLabelEn].filter(Boolean).join(' · ')
    : undefined;

  return (
    <section aria-label="หน้าอ่านนิทาน" className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 sm:pt-8">
      <audio ref={sharedAudioRef} playsInline preload="auto" className="sr-only" aria-hidden="true" />
      {/* Reader Control Strip */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#F4EFE6]/10 pb-4">
        <button
          type="button"
          onClick={() => {
            stopNarration();
            onClose();
          }}
          className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#F4EFE6]/12 bg-[#171B2A] px-4 py-2 text-sm text-[#F4EFE6] transition-colors hover:border-[#E8B86D]/50 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4 text-[#E8B86D]" />
          <span>กลับคลังนิทาน</span>
        </button>

        <div className="hidden min-w-0 flex-1 text-center md:block">
          <h1 className="truncate font-display text-lg font-medium text-[#F4EFE6]">
            {languageMode === 'en' ? story.titleEn : story.titleTh}
          </h1>
          {languageMode === 'bilingual' && (
            <p className="truncate text-xs text-[#B6B0A4]">{story.titleEn}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="สลับโหมดอ่านและเกมคำศัพท์"
            className="flex items-center gap-1 rounded-xl border border-[#F4EFE6]/10 bg-[#171B2A] p-1"
          >
            <button
              type="button"
              onClick={() => {
                stopNarration();
                setReaderView('read');
              }}
              className={`flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                readerView === 'read'
                  ? 'bg-[#262C42] text-[#F4EFE6]'
                  : 'text-[#B6B0A4] hover:text-[#F4EFE6]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 text-[#E8B86D]" />
              <span>อ่านนิทาน</span>
            </button>
            <button
              type="button"
              onClick={() => {
                stopNarration();
                setReaderView('game');
              }}
              className={`flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                readerView === 'game'
                  ? 'bg-[#E8B86D] text-[#0E111B]'
                  : 'text-[#B6B0A4] hover:text-[#F4EFE6]'
              }`}
            >
              <Puzzle
                className={`h-3.5 w-3.5 ${
                  readerView === 'game' ? 'text-[#0E111B]' : 'text-[#E8B86D]'
                }`}
              />
              <span>เกมคำศัพท์ ({storyVocabCount})</span>
            </button>
          </div>

          <div
            role="group"
            aria-label="เลือกภาษาขณะอ่าน"
            className="flex items-center gap-1 rounded-xl border border-[#F4EFE6]/10 bg-[#171B2A] p-1"
          >
            {LANGUAGE_TABS.map((tab) => {
              const active = languageMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    stopNarration();
                    onChangeLanguageMode(tab.id);
                  }}
                  className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#E8B86D] text-[#0E111B]'
                      : 'text-[#B6B0A4] hover:text-[#F4EFE6]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {readerView === 'read' && (
            <button
              type="button"
              onClick={cycleFontSize}
              aria-label="ปรับขนาดตัวอักษร"
              className="min-h-[44px] rounded-xl border border-[#F4EFE6]/12 bg-[#171B2A] px-3.5 py-2 text-xs text-[#F4EFE6] transition-colors hover:border-[#F4EFE6]/25 whitespace-nowrap shrink-0"
            >
              {fontLabel}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Title */}
      <div className="mb-4 md:hidden">
        <h1 className="font-display text-xl font-medium text-[#F4EFE6]">
          {languageMode === 'en' ? story.titleEn : story.titleTh}
        </h1>
        {languageMode === 'bilingual' && (
          <p className="text-xs text-[#B6B0A4]">{story.titleEn}</p>
        )}
      </div>

      {readerView === 'game' ? (
        <VocabularyGame
          story={story}
          languageMode={languageMode}
          activeWordId={activeWordId}
          narrationNotice={combinedGameNotice}
          onSpeakWord={handleWordPronounce}
          onStopSpeech={stopNarration}
          onBackToStory={() => {
            stopNarration();
            setReaderView('read');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-6">
          <div className="h-full overflow-hidden rounded-2xl border border-[#F4EFE6]/10 bg-[#171B2A] aspect-[4/3] lg:aspect-auto lg:min-h-[520px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${story.id}-scene-${pageIndex}`}
                initial={{ opacity: 0.72 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0.72 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="h-full w-full"
              >
                <StoryIllustration
                  imageSrc={isCover ? story.coverImage : currentPage?.pageImage}
                  alt={
                    isCover
                      ? story.titleTh
                      : sceneCaption || (languageMode === 'en' ? story.titleEn : story.titleTh)
                  }
                  character={story.character}
                  theme={story.theme}
                  sceneMood={isCover ? 'starlight' : currentPage?.sceneMood}
                  sceneVariant={isCover ? undefined : currentPage?.sceneVariant}
                  caption={isCover ? undefined : sceneCaption}
                  animateScene={true}
                  vocabulary={isCover ? undefined : pageVocab}
                  languageMode={languageMode}
                  activeWordId={activeWordId}
                  onWordClick={(word) => void handleWordPronounce(word)}
                  className="h-full w-full"
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="flex h-full min-h-[460px] lg:min-h-[520px] flex-col justify-between rounded-2xl border border-[#F4EFE6]/10 bg-[#171B2A] p-6 sm:p-9">
            <div className="flex items-center justify-between text-xs text-[#B6B0A4]">
              <span className="tabular-nums">
                {isCover ? 'หน้าปกนิทาน' : `หน้า ${pageIndex + 1} / ${pages.length}`}
              </span>
              <span>
                {story.childName ? `สำหรับ ${story.childName} · ` : ''}
                {story.readingMinutes} นาที
              </span>
            </div>

            <div className="my-auto py-5">
              <AnimatePresence mode="wait">
                {isCover ? (
                  <motion.div
                    key={`${story.id}-cover`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-4"
                  >
                    <p className="text-xs text-[#E8B86D]">หน้าปกเปิดเรื่อง · กดฟังชื่อเรื่องก่อนเริ่มอ่าน</p>
                    {(languageMode === 'bilingual' || languageMode === 'th') && (
                      <h2 className="font-display text-2xl sm:text-3xl font-medium leading-snug text-[#F4EFE6]">
                        เรื่อง {story.titleTh}
                      </h2>
                    )}
                    {(languageMode === 'bilingual' || languageMode === 'en') && (
                      <p
                        className={`font-display ${
                          languageMode === 'bilingual'
                            ? 'text-lg sm:text-xl text-[#D8D1C5]'
                            : 'text-2xl sm:text-3xl text-[#F4EFE6]'
                        }`}
                      >
                        {story.titleEn}
                      </p>
                    )}

                    <div className="border-t border-[#F4EFE6]/10 pt-4 space-y-2">
                      {(languageMode === 'bilingual' || languageMode === 'th') && (
                        <p className="text-sm sm:text-base leading-relaxed text-[#CFC8BC]">
                          {story.subtitleTh}
                        </p>
                      )}
                      {(languageMode === 'bilingual' || languageMode === 'en') && (
                        <p className="text-xs sm:text-sm leading-relaxed text-[#B6B0A4]">
                          {story.subtitleEn}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => void startNarrationForIndex(-1)}
                        className="flex min-h-[46px] items-center gap-2 rounded-xl bg-[#E8B86D] px-5 py-2.5 text-sm font-semibold text-[#0E111B] transition-colors hover:bg-[#eec583] whitespace-nowrap shrink-0"
                      >
                        {narrationStatus === 'loading' ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>กำลังเตรียมเสียง...</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-4 w-4" />
                            <span>ฟังชื่อเรื่องและเริ่มเล่า</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleManualPageChange(0)}
                        className="flex min-h-[46px] items-center gap-2 rounded-xl border border-[#F4EFE6]/15 bg-[#0E111B]/75 px-5 py-2.5 text-sm font-medium text-[#F4EFE6] transition-colors hover:border-[#E8B86D]/50 whitespace-nowrap shrink-0"
                      >
                        <BookOpen className="h-4 w-4 text-[#E8B86D]" />
                        <span>เปิดอ่านหน้า 1</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleTestAudio()}
                        className="flex min-h-[46px] items-center gap-2 rounded-xl border border-[#F4EFE6]/15 bg-[#0E111B]/75 px-4 py-2.5 text-sm font-medium text-[#F4EFE6] transition-colors hover:border-[#E8B86D]/50 whitespace-nowrap shrink-0"
                      >
                        <Volume2 className="h-4 w-4 text-[#E8B86D]" />
                        <span>ทดสอบเสียง</span>
                      </button>

                      {storyVocabCount >= 2 && (
                        <button
                          type="button"
                          onClick={() => {
                            stopNarration();
                            setReaderView('game');
                          }}
                          className="flex min-h-[46px] items-center gap-2 rounded-xl border border-[#F4EFE6]/15 bg-[#0E111B]/75 px-4 py-2.5 text-sm font-medium text-[#F7E3BA] transition-colors hover:border-[#E8B86D]/60 whitespace-nowrap shrink-0"
                        >
                          <Puzzle className="h-4 w-4 text-[#E8B86D]" />
                          <span>เล่นเกมคำศัพท์</span>
                        </button>
                      )}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key={`${story.id}-${pageIndex}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {(languageMode === 'bilingual' || languageMode === 'th') && (
                      <p className={`${sizeSpec.th} font-normal text-[#F4EFE6]`}>
                        {renderTextWithVocabulary(
                          currentPage?.textTh ?? '',
                          pageVocab,
                          'wordTh',
                          activeWordId,
                          (word) => void handleWordPronounce(word)
                        )}
                      </p>
                    )}

                    {languageMode === 'bilingual' && (
                      <div className="my-5 border-t border-[#F4EFE6]/10" />
                    )}

                    {(languageMode === 'bilingual' || languageMode === 'en') && (
                      <p
                        className={`${sizeSpec.en} ${
                          languageMode === 'bilingual' ? 'text-[#CFC8BC]' : 'text-[#F4EFE6]'
                        }`}
                      >
                        {renderTextWithVocabulary(
                          currentPage?.textEn ?? '',
                          pageVocab,
                          'wordEn',
                          activeWordId,
                          (word) => void handleWordPronounce(word)
                        )}
                      </p>
                    )}

                    {/* Always-visible 2-6 Vocabulary Words Strip */}
                    {pageVocab.length > 0 && (
                      <div className="mt-6 border-t border-[#F4EFE6]/10 pt-4">
                        <p className="mb-2 text-xs text-[#B6B0A4]">
                          คำศัพท์ในฉากนี้ (กดฟังซ้ำได้ทั้งบนภาพและที่นี่)
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {pageVocab.map((word) => {
                            const isActive = activeWordId === word.id;
                            const label =
                              languageMode === 'en'
                                ? word.wordEn
                                : languageMode === 'th'
                                  ? word.wordTh
                                  : `${word.wordTh} (${word.wordEn})`;
                            return (
                              <button
                                key={word.id}
                                type="button"
                                onClick={() => void handleWordPronounce(word)}
                                className={`flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs transition-colors whitespace-nowrap shrink-0 ${
                                  isActive
                                    ? 'border-[#E8B86D] bg-[#E8B86D]/18 text-[#F7E3BA]'
                                    : 'border-[#F4EFE6]/12 bg-[#0E111B]/75 text-[#F4EFE6] hover:border-[#E8B86D]/60'
                                }`}
                              >
                                <Volume2
                                  className={`h-3.5 w-3.5 shrink-0 ${
                                    isActive ? 'text-[#F7E3BA]' : 'text-[#E8B86D]'
                                  }`}
                                />
                                <span>{label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {isLastPage && (
                      <div className="mt-6 border-t border-[#F4EFE6]/10 pt-4">
                        <div className="flex items-center gap-2 text-xs text-[#E8B86D]">
                          <Moon className="h-3.5 w-3.5" />
                          <span>ราตรีสวัสดิ์ · Goodnight</span>
                        </div>
                        {(languageMode === 'bilingual' || languageMode === 'th') && (
                          <p className="mt-2 text-sm leading-relaxed text-[#D8D1C5]">
                            {story.moralTh}
                          </p>
                        )}
                        {(languageMode === 'bilingual' || languageMode === 'en') && (
                          <p className="mt-1 text-xs leading-relaxed text-[#B6B0A4]">
                            {story.moralEn}
                          </p>
                        )}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Voice Narration & Repeat Controls */}
            <div className="space-y-3 border-t border-[#F4EFE6]/10 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (isNarrating) {
                      stopNarration();
                    } else {
                      void startNarrationForIndex(pageIndex);
                    }
                  }}
                  className={`flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isNarrating
                      ? 'border border-[#E8B86D]/70 bg-[#E8B86D]/18 text-[#F4EFE6] hover:bg-[#E8B86D]/25'
                      : 'border border-[#F4EFE6]/15 bg-[#0E111B]/80 text-[#F4EFE6] hover:border-[#E8B86D]/60'
                  }`}
                >
                  {narrationStatus === 'loading' ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#E8B86D]" />
                      <span>กำลังเตรียมเสียงพากย์...</span>
                    </>
                  ) : narrationStatus === 'playing' ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-[#E8B86D] text-[#E8B86D]" />
                      <span>หยุดเสียงพากย์</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3.5 w-3.5 text-[#E8B86D]" />
                      <span>{isCover ? 'ฟังเสียงชื่อเรื่อง' : 'เปิดเสียงพากย์ให้ฟัง'}</span>
                    </>
                  )}
                </button>

                {!isCover && (
                  <button
                    type="button"
                    onClick={handleReplayCurrentPage}
                    className="flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#F4EFE6]/12 bg-[#0E111B]/70 px-3.5 py-2 text-xs text-[#F4EFE6] transition-colors hover:border-[#E8B86D]/50 whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-[#E8B86D]" />
                    <span>ฟังซ้ำหน้านี้</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleReplayFromStart}
                  className="flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#F4EFE6]/12 bg-[#0E111B]/70 px-3.5 py-2 text-xs text-[#F4EFE6] transition-colors hover:border-[#E8B86D]/50 whitespace-nowrap shrink-0"
                >
                  <Repeat className="h-3.5 w-3.5 text-[#E8B86D]" />
                  <span>อ่านซ้ำตั้งแต่หน้าแรก</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleTestAudio()}
                  className="flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#F4EFE6]/12 bg-[#0E111B]/70 px-3.5 py-2 text-xs text-[#F4EFE6] transition-colors hover:border-[#E8B86D]/50 whitespace-nowrap shrink-0"
                >
                  <Volume2 className="h-3.5 w-3.5 text-[#E8B86D]" />
                  <span>ทดสอบเสียง</span>
                </button>
              </div>

              {/* Voice, Bilingual Audio & Auto/Loop Toggles */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 rounded-lg border border-[#F4EFE6]/10 bg-[#0E111B]/70 p-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      stopNarration();
                      setNarrationNotice(null);
                      setNarrationError(null);
                      setMissingThaiDeviceVoice(false);
                      setPreferredVoiceEngine('gemini');
                      setVoiceEngine('gemini');
                    }}
                    className={`min-h-[32px] rounded-md px-2.5 py-1 text-[11px] transition-colors whitespace-nowrap shrink-0 ${
                      voiceEngine === 'gemini'
                        ? 'bg-[#262C42] text-[#F4EFE6]'
                        : 'text-[#B6B0A4] hover:text-[#F4EFE6]'
                    }`}
                  >
                    เสียง AI
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      unlockHtmlAudioElement(sharedAudioRef.current);
                      stopNarration();
                      setNarrationNotice(null);
                      setNarrationError(null);
                      setMissingThaiDeviceVoice(false);
                      setPreferredVoiceEngine('device');
                      setVoiceEngine('device');
                    }}
                    className={`min-h-[32px] rounded-md px-2.5 py-1 text-[11px] transition-colors whitespace-nowrap shrink-0 ${
                      voiceEngine === 'device'
                        ? 'bg-[#262C42] text-[#F4EFE6]'
                        : 'text-[#B6B0A4] hover:text-[#F4EFE6]'
                    }`}
                  >
                    เสียงสำรอง (MP3)
                  </button>
                </div>

                <div className="flex items-center gap-1 rounded-lg border border-[#F4EFE6]/10 bg-[#0E111B]/70 p-0.5">
                  {VOICE_OPTIONS.map((v) => {
                    const active = voice === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          stopNarration();
                          setVoice(v.id);
                        }}
                        className={`min-h-[32px] rounded-md px-2.5 py-1 text-[11px] transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-[#262C42] text-[#F4EFE6]'
                            : 'text-[#B6B0A4] hover:text-[#F4EFE6]'
                        }`}
                      >
                        {v.label}
                      </button>
                    );
                  })}
                </div>

                {languageMode === 'bilingual' && (
                  <div className="flex items-center gap-1 rounded-lg border border-[#F4EFE6]/10 bg-[#0E111B]/70 p-0.5">
                    {BILINGUAL_AUDIO_TABS.map((opt) => {
                      const active = bilingualAudio === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            stopNarration();
                            setBilingualAudio(opt.id);
                          }}
                          className={`min-h-[32px] rounded-md px-2 py-1 text-[11px] transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-[#E8B86D]/20 text-[#E8B86D]'
                              : 'text-[#B6B0A4] hover:text-[#F4EFE6]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setAutoAdvance((prev) => !prev)}
                  aria-pressed={autoAdvance}
                  className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-[11px] transition-colors whitespace-nowrap shrink-0 ${
                    autoAdvance
                      ? 'border-[#E8B86D]/45 bg-[#E8B86D]/12 text-[#E8B86D]'
                      : 'border-[#F4EFE6]/10 text-[#B6B0A4] hover:text-[#F4EFE6]'
                  }`}
                >
                  {autoAdvance ? 'อ่านต่อเนื่อง: เปิด' : 'อ่านต่อเนื่อง: ปิด'}
                </button>

                <button
                  type="button"
                  onClick={() => setLoopStory((prev) => !prev)}
                  aria-pressed={loopStory}
                  className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-[11px] transition-colors whitespace-nowrap shrink-0 ${
                    loopStory
                      ? 'border-[#E8B86D]/45 bg-[#E8B86D]/12 text-[#E8B86D]'
                      : 'border-[#F4EFE6]/10 text-[#B6B0A4] hover:text-[#F4EFE6]'
                  }`}
                >
                  {loopStory ? 'วนซ้ำทั้งเรื่อง: เปิด' : 'วนซ้ำทั้งเรื่อง: ปิด'}
                </button>
              </div>

              {narrationNotice && (
                <p
                  role="status"
                  className="rounded-xl border border-[#E8B86D]/30 bg-[#E8B86D]/10 px-3 py-2 text-xs leading-relaxed text-[#F7E3BA]"
                >
                  {narrationNotice}
                </p>
              )}

              {missingThaiVoiceNotice && (
                <p
                  role="status"
                  className="rounded-xl border border-[#F4EFE6]/18 bg-[#0E111B]/80 px-3 py-2 text-xs leading-relaxed text-[#D8D1C5]"
                >
                  {missingThaiVoiceNotice}
                </p>
              )}

              {narrationError && (
                <p role="alert" className="text-xs text-[#F7CFC6]">
                  {narrationError}
                </p>
              )}

              {/* Bottom Page Controls */}
              <div className="flex items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => handleManualPageChange(Math.max(-1, pageIndex - 1))}
                  disabled={isCover}
                  className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#F4EFE6]/12 px-4 py-2 text-sm text-[#F4EFE6] transition-colors hover:border-[#F4EFE6]/25 disabled:cursor-not-allowed disabled:opacity-35 whitespace-nowrap shrink-0"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>ก่อนหน้า</span>
                </button>

                <div className="flex items-center gap-1 overflow-x-auto px-1" aria-label="ตัวบอกหน้านิทาน">
                  <button
                    type="button"
                    aria-label="หน้าปกนิทาน"
                    onClick={() => handleManualPageChange(-1)}
                    className="flex h-8 w-4 items-center justify-center shrink-0"
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-all ${
                        isCover
                          ? 'w-4 bg-[#E8B86D]'
                          : 'w-1.5 bg-[#F4EFE6]/25 hover:bg-[#F4EFE6]/45'
                      }`}
                    />
                  </button>
                  {pages.map((p, idx) => (
                    <button
                      key={p.pageNumber}
                      type="button"
                      aria-label={`ไปหน้าที่ ${idx + 1}`}
                      onClick={() => handleManualPageChange(idx)}
                      className="flex h-8 w-4 items-center justify-center shrink-0"
                    >
                      <span
                        className={`block h-1.5 rounded-full transition-all ${
                          idx === pageIndex
                            ? 'w-4 bg-[#E8B86D]'
                            : 'w-1.5 bg-[#F4EFE6]/25 hover:bg-[#F4EFE6]/45'
                        }`}
                      />
                    </button>
                  ))}
                </div>

                {isLastPage ? (
                  <div className="flex flex-wrap items-center gap-2">
                    {storyVocabCount >= 2 && (
                      <button
                        type="button"
                        onClick={() => {
                          stopNarration();
                          setReaderView('game');
                        }}
                        className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E8B86D]/55 bg-[#E8B86D]/15 px-4 py-2 text-sm font-medium text-[#F7E3BA] transition-colors hover:bg-[#E8B86D]/25 whitespace-nowrap shrink-0"
                      >
                        <Puzzle className="h-4 w-4 text-[#E8B86D]" />
                        <span>เล่นเกมคำศัพท์</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        stopNarration();
                        onClose();
                      }}
                      className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#E8B86D] px-5 py-2 text-sm font-semibold text-[#0E111B] transition-colors hover:bg-[#eec583] whitespace-nowrap shrink-0"
                    >
                      <span>จบเรื่อง · เลือกนิทานต่อ</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleManualPageChange(Math.min(pages.length - 1, pageIndex + 1))}
                    className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#E8B86D] px-5 py-2 text-sm font-semibold text-[#0E111B] transition-colors hover:bg-[#eec583] whitespace-nowrap shrink-0"
                  >
                    <span>{isCover ? 'เริ่มหน้า 1' : 'หน้าถัดไป'}</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      )}
    </section>
  );
}
