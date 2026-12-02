import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Headphones,
  Puzzle,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  BedtimeStory,
  ReadingLanguageMode,
  SceneMood,
  SceneVariant,
  VocabularyItem,
} from '../types/story';
import { gameSfx } from '../audio/gameSfx';
import { StoryIllustration } from './StoryIllustration';

export interface StoryVocabEntry extends VocabularyItem {
  vocabKey: string;
  pageNumber: number;
  sceneLabelTh?: string;
  sceneLabelEn?: string;
  pageImage?: string;
  sceneMood: SceneMood;
  sceneVariant?: SceneVariant;
}

export function extractStoryVocabulary(story: BedtimeStory): StoryVocabEntry[] {
  const seen = new Set<string>();
  const entries: StoryVocabEntry[] = [];

  for (const page of story.pages) {
    for (const item of page.vocabulary ?? []) {
      const wordTh = item.wordTh?.trim();
      const wordEn = item.wordEn?.trim();
      if (!wordTh || !wordEn) continue;
      const vocabKey = `${wordTh}::${wordEn.toLowerCase()}`;
      if (seen.has(vocabKey)) continue;
      seen.add(vocabKey);
      entries.push({
        ...item,
        wordTh,
        wordEn,
        vocabKey,
        pageNumber: page.pageNumber,
        sceneLabelTh: page.sceneLabelTh,
        sceneLabelEn: page.sceneLabelEn,
        pageImage: page.pageImage ?? story.coverImage,
        sceneMood: page.sceneMood,
        sceneVariant: page.sceneVariant,
      });
    }
  }

  return entries;
}

function shuffleItems<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

type GameMode = 'listen' | 'match';
type GamePhase = 'MENU' | 'PLAYING' | 'ROUND_SUMMARY';
type ListenPromptMode = 'en_to_th' | 'th_to_en' | 'bilingual';

interface ListenQuestion {
  target: StoryVocabEntry;
  options: StoryVocabEntry[];
}

interface VocabularyGameProps {
  story: BedtimeStory;
  languageMode: ReadingLanguageMode;
  activeWordId: string | null;
  narrationNotice: string | null;
  onSpeakWord: (word: VocabularyItem, speakLang: 'th' | 'en' | 'bilingual') => Promise<void>;
  onStopSpeech: () => void;
  onBackToStory: () => void;
}

export function VocabularyGame({
  story,
  languageMode,
  activeWordId,
  narrationNotice,
  onSpeakWord,
  onStopSpeech,
  onBackToStory,
}: VocabularyGameProps) {
  const allVocab = useMemo(() => extractStoryVocabulary(story), [story]);

  const [phase, setPhase] = useState<GamePhase>('MENU');
  const [mode, setMode] = useState<GameMode>('listen');
  const [listenPromptMode, setListenPromptMode] = useState<ListenPromptMode>(() =>
    languageMode === 'th' ? 'th_to_en' : languageMode === 'en' ? 'en_to_th' : 'en_to_th'
  );
  const [sfxEnabled, setSfxEnabled] = useState(true);

  // Listen & Find state
  const [questions, setQuestions] = useState<ListenQuestion[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [wrongOptionKeys, setWrongOptionKeys] = useState<string[]>([]);
  const [answeredCorrectly, setAnsweredCorrectly] = useState(false);
  const [starsEarned, setStarsEarned] = useState(0);
  const [hadWrongOnCurrent, setHadWrongOnCurrent] = useState(false);

  // Match Pairs state
  const [matchPairs, setMatchPairs] = useState<StoryVocabEntry[]>([]);
  const [leftCards, setLeftCards] = useState<StoryVocabEntry[]>([]);
  const [rightCards, setRightCards] = useState<StoryVocabEntry[]>([]);
  const [selectedLeftKey, setSelectedLeftKey] = useState<string | null>(null);
  const [selectedRightKey, setSelectedRightKey] = useState<string | null>(null);
  const [matchedKeys, setMatchedKeys] = useState<string[]>([]);
  const [mismatchFlash, setMismatchFlash] = useState<{ left: string; right: string } | null>(null);
  const [matchMistakes, setMatchMistakes] = useState(0);
  const [matchAttempts, setMatchAttempts] = useState(0);

  const timersRef = useRef<number[]>([]);
  const roundOffsetRef = useRef(0);

  const clearPendingTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearPendingTimers();
      onStopSpeech();
    };
  }, [clearPendingTimers, onStopSpeech]);

  // Reset if active story changes
  useEffect(() => {
    clearPendingTimers();
    onStopSpeech();
    roundOffsetRef.current = 0;
    setPhase('MENU');
  }, [story.id, clearPendingTimers, onStopSpeech]);

  const pickRoundWords = useCallback(
    (count: number): StoryVocabEntry[] => {
      if (allVocab.length === 0) return [];
      const rotated: StoryVocabEntry[] = [];
      const start = roundOffsetRef.current % allVocab.length;
      for (let i = 0; i < Math.min(count, allVocab.length); i += 1) {
        rotated.push(allVocab[(start + i) % allVocab.length]);
      }
      roundOffsetRef.current = (start + Math.min(count, allVocab.length)) % allVocab.length;
      return shuffleItems(rotated);
    },
    [allVocab]
  );

  const getSpeakLangForListen = useCallback(
    (promptMode: ListenPromptMode): 'th' | 'en' | 'bilingual' => {
      if (promptMode === 'en_to_th') return 'en';
      if (promptMode === 'th_to_en') return 'th';
      return 'bilingual';
    },
    []
  );

  const startListenRound = useCallback(
    (promptModeOverride?: ListenPromptMode) => {
      clearPendingTimers();
      onStopSpeech();

      const activePromptMode = promptModeOverride ?? listenPromptMode;
      const targets = pickRoundWords(Math.min(6, allVocab.length));
      const choiceCount = Math.min(4, allVocab.length);

      const builtQuestions: ListenQuestion[] = targets.map((target) => {
        const distractors = shuffleItems(
          allVocab.filter((item) => item.vocabKey !== target.vocabKey)
        ).slice(0, Math.max(0, choiceCount - 1));
        return {
          target,
          options: shuffleItems([target, ...distractors]),
        };
      });

      setMode('listen');
      setQuestions(builtQuestions);
      setQuestionIndex(0);
      setWrongOptionKeys([]);
      setAnsweredCorrectly(false);
      setStarsEarned(0);
      setHadWrongOnCurrent(false);
      setPhase('PLAYING');

      if (builtQuestions[0]) {
        const timerId = window.setTimeout(() => {
          void onSpeakWord(builtQuestions[0].target, getSpeakLangForListen(activePromptMode));
        }, 220);
        timersRef.current.push(timerId);
      }
    },
    [
      allVocab,
      clearPendingTimers,
      getSpeakLangForListen,
      listenPromptMode,
      onSpeakWord,
      onStopSpeech,
      pickRoundWords,
    ]
  );

  const startMatchRound = useCallback(() => {
    clearPendingTimers();
    onStopSpeech();

    const pairCount = Math.min(4, allVocab.length);
    const chosen = pickRoundWords(pairCount);

    setMode('match');
    setMatchPairs(chosen);
    setLeftCards(shuffleItems(chosen));
    setRightCards(shuffleItems(chosen));
    setSelectedLeftKey(null);
    setSelectedRightKey(null);
    setMatchedKeys([]);
    setMismatchFlash(null);
    setMatchMistakes(0);
    setMatchAttempts(0);
    setStarsEarned(0);
    setPhase('PLAYING');
  }, [allVocab.length, clearPendingTimers, onStopSpeech, pickRoundWords]);

  const currentQuestion = questions[questionIndex] ?? null;

  const handleSelectListenOption = (option: StoryVocabEntry) => {
    if (!currentQuestion || answeredCorrectly) return;

    if (option.vocabKey === currentQuestion.target.vocabKey) {
      if (sfxEnabled) gameSfx.playSuccess();
      setAnsweredCorrectly(true);
      if (!hadWrongOnCurrent) {
        setStarsEarned((prev) => prev + 1);
      }
      // Pronounce full bilingual pair so child hears both languages together on success
      const timerId = window.setTimeout(() => {
        void onSpeakWord(currentQuestion.target, 'bilingual');
      }, 240);
      timersRef.current.push(timerId);
    } else {
      if (sfxEnabled) gameSfx.playTryAgain();
      setHadWrongOnCurrent(true);
      setWrongOptionKeys((prev) =>
        prev.includes(option.vocabKey) ? prev : [...prev, option.vocabKey]
      );
    }
  };

  const handleNextQuestion = () => {
    clearPendingTimers();
    onStopSpeech();

    if (questionIndex + 1 >= questions.length) {
      if (sfxEnabled) gameSfx.playVictory();
      setPhase('ROUND_SUMMARY');
      return;
    }

    const nextIdx = questionIndex + 1;
    setQuestionIndex(nextIdx);
    setWrongOptionKeys([]);
    setAnsweredCorrectly(false);
    setHadWrongOnCurrent(false);

    const nextQ = questions[nextIdx];
    if (nextQ) {
      const timerId = window.setTimeout(() => {
        void onSpeakWord(nextQ.target, getSpeakLangForListen(listenPromptMode));
      }, 220);
      timersRef.current.push(timerId);
    }
  };

  const evaluateMatchPair = useCallback(
    (leftKey: string, rightKey: string) => {
      setMatchAttempts((prev) => prev + 1);
      if (leftKey === rightKey) {
        if (sfxEnabled) gameSfx.playSuccess();
        setMatchedKeys((prev) => {
          if (prev.includes(leftKey)) return prev;
          const updated = [...prev, leftKey];
          if (updated.length >= matchPairs.length) {
            const earned = Math.max(1, matchPairs.length - Math.min(matchMistakes, matchPairs.length - 1));
            setStarsEarned(earned);
            const timerId = window.setTimeout(() => {
              if (sfxEnabled) gameSfx.playVictory();
              setPhase('ROUND_SUMMARY');
            }, 650);
            timersRef.current.push(timerId);
          }
          return updated;
        });
        setSelectedLeftKey(null);
        setSelectedRightKey(null);
      } else {
        if (sfxEnabled) gameSfx.playTryAgain();
        setMatchMistakes((prev) => prev + 1);
        setMismatchFlash({ left: leftKey, right: rightKey });
        const timerId = window.setTimeout(() => {
          setMismatchFlash(null);
          setSelectedLeftKey(null);
          setSelectedRightKey(null);
        }, 650);
        timersRef.current.push(timerId);
      }
    },
    [matchMistakes, matchPairs.length, sfxEnabled]
  );

  const handleSelectLeftCard = (card: StoryVocabEntry) => {
    if (mismatchFlash || matchedKeys.includes(card.vocabKey)) return;
    if (sfxEnabled) gameSfx.playTap();
    void onSpeakWord(card, 'th');

    if (selectedRightKey) {
      setSelectedLeftKey(card.vocabKey);
      evaluateMatchPair(card.vocabKey, selectedRightKey);
    } else {
      setSelectedLeftKey((prev) => (prev === card.vocabKey ? null : card.vocabKey));
    }
  };

  const handleSelectRightCard = (card: StoryVocabEntry) => {
    if (mismatchFlash || matchedKeys.includes(card.vocabKey)) return;
    if (sfxEnabled) gameSfx.playTap();
    void onSpeakWord(card, 'en');

    if (selectedLeftKey) {
      setSelectedRightKey(card.vocabKey);
      evaluateMatchPair(selectedLeftKey, card.vocabKey);
    } else {
      setSelectedRightKey((prev) => (prev === card.vocabKey ? null : card.vocabKey));
    }
  };

  const reviewedWords = mode === 'listen' ? questions.map((q) => q.target) : matchPairs;
  const maxRoundStars = mode === 'listen' ? questions.length : matchPairs.length;

  return (
    <section aria-label="เกมทบทวนคำศัพท์จากนิทาน" className="space-y-6">
      {/* Game HUD Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#F4EFE6]/10 bg-[#171B2A] px-5 py-4">
        <div className="min-w-0">
          <p className="text-xs text-[#E8B86D]">
            เกมคำศัพท์ประจำเรื่อง · {allVocab.length} คำ
          </p>
          <h2 className="mt-0.5 truncate font-display text-xl sm:text-2xl font-medium text-[#F4EFE6]">
            {story.titleTh}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {phase === 'PLAYING' && (
            <div className="flex items-center gap-3 rounded-xl border border-[#F4EFE6]/10 bg-[#0E111B]/75 px-3.5 py-2 text-xs text-[#F4EFE6] tabular-nums">
              <span>
                {mode === 'listen'
                  ? `ข้อ ${questionIndex + 1} / ${questions.length}`
                  : `จับคู่แล้ว ${matchedKeys.length} / ${matchPairs.length}`}
              </span>
              <span className="text-[#F4EFE6]/25" aria-hidden="true">
                ·
              </span>
              <span className="flex items-center gap-1 text-[#E8B86D]">
                <Star className="h-3.5 w-3.5 fill-[#E8B86D]" />
                <span>
                  {mode === 'listen' ? starsEarned : matchedKeys.length} ดวง
                </span>
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setSfxEnabled((prev) => !prev)}
            aria-pressed={sfxEnabled}
            className="flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#F4EFE6]/12 bg-[#0E111B]/75 px-3.5 py-2 text-xs text-[#F4EFE6] transition-colors hover:border-[#E8B86D]/50 whitespace-nowrap shrink-0"
          >
            {sfxEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-[#E8B86D]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[#B6B0A4]" />
            )}
            <span>{sfxEnabled ? 'เสียงเกม: เปิด' : 'เสียงเกม: ปิด'}</span>
          </button>

          {phase !== 'MENU' && (
            <button
              type="button"
              onClick={() => {
                clearPendingTimers();
                onStopSpeech();
                setPhase('MENU');
              }}
              className="flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#F4EFE6]/12 bg-[#0E111B]/75 px-3.5 py-2 text-xs text-[#F4EFE6] transition-colors hover:border-[#E8B86D]/50 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#E8B86D]" />
              <span>เลือกเกม</span>
            </button>
          )}
        </div>
      </div>

      {narrationNotice && (
        <p
          role="status"
          className="rounded-xl border border-[#E8B86D]/30 bg-[#E8B86D]/10 px-4 py-2.5 text-xs leading-relaxed text-[#F7E3BA]"
        >
          {narrationNotice}
        </p>
      )}

      {allVocab.length < 2 ? (
        <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#171B2A] px-6 py-12 text-center">
          <p className="font-display text-xl text-[#F4EFE6]">
            นิทานเรื่องนี้ยังไม่มีรายการคำศัพท์เพียงพอสำหรับเล่นเกม
          </p>
          <p className="mt-2 text-sm text-[#B6B0A4]">
            ลองเปิดอ่านนิทานเรื่องอื่นหรือสร้างนิทานเรื่องใหม่เพื่อเล่นเกมคำศัพท์ได้เลยค่ะ
          </p>
          <button
            type="button"
            onClick={onBackToStory}
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#E8B86D] px-5 py-2.5 text-sm font-semibold text-[#0E111B] transition-colors hover:bg-[#eec583]"
          >
            <BookOpen className="h-4 w-4" />
            <span>กลับหน้าอ่านนิทาน</span>
          </button>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          {phase === 'MENU' && (
            <motion.div
              key="game-menu"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {/* Mode 1: Listen & Find */}
                <div className="flex flex-col justify-between rounded-2xl border border-[#F4EFE6]/10 bg-[#171B2A] p-6 sm:p-7">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#E8B86D]">
                      <Headphones className="h-4 w-4" />
                      <span>เกมที่ 1 · ฝึกฟังและจำความหมาย</span>
                    </div>
                    <h3 className="mt-2 font-display text-2xl font-medium text-[#F4EFE6]">
                      ฟังเสียงแล้วทายคำ
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#B6B0A4]">
                      กดฟังเสียงคำศัพท์จากฉากในนิทาน แล้วเลือกคำตอบที่ตรงกัน เหมาะสำหรับเด็กเล็กและก่อนนอน
                    </p>

                    <div className="mt-5">
                      <p className="mb-2 text-xs text-[#B6B0A4]">รูปแบบเสียงโจทย์</p>
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { id: 'en_to_th' as const, label: 'ฟังอังกฤษ → ทายไทย' },
                          { id: 'th_to_en' as const, label: 'ฟังไทย → ทายอังกฤษ' },
                          { id: 'bilingual' as const, label: 'ฟัง 2 ภาษา → เลือกการ์ด' },
                        ].map((opt) => {
                          const active = listenPromptMode === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setListenPromptMode(opt.id)}
                              className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs transition-colors whitespace-nowrap shrink-0 ${
                                active
                                  ? 'border-[#E8B86D] bg-[#E8B86D]/15 text-[#F7E3BA]'
                                  : 'border-[#F4EFE6]/12 bg-[#0E111B]/70 text-[#B6B0A4] hover:text-[#F4EFE6]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => startListenRound()}
                    className="mt-6 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#E8B86D] px-5 py-3 text-sm font-semibold text-[#0E111B] transition-colors hover:bg-[#eec583]"
                  >
                    <Headphones className="h-4 w-4" />
                    <span>เริ่มเล่นเกมฟังเสียงทายคำ</span>
                  </button>
                </div>

                {/* Mode 2: Word Pair Match */}
                <div className="flex flex-col justify-between rounded-2xl border border-[#F4EFE6]/10 bg-[#171B2A] p-6 sm:p-7">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#E8B86D]">
                      <Puzzle className="h-4 w-4" />
                      <span>เกมที่ 2 · จับคู่ 2 ภาษา</span>
                    </div>
                    <h3 className="mt-2 font-display text-2xl font-medium text-[#F4EFE6]">
                      จับคู่คำ ไทย – อังกฤษ
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#B6B0A4]">
                      แตะคำภาษาไทยฝั่งซ้ายและคำภาษาอังกฤษฝั่งขวาที่ความหมายตรงกัน พร้อมฟังเสียงอ่านทุกครั้งที่แตะการ์ด
                    </p>
                    <p className="mt-4 text-xs text-[#CFC8BC]">
                      รอบละ {Math.min(4, allVocab.length)} คู่คำศัพท์ · ไม่จับเวลา เล่นได้แบบผ่อนคลาย
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={startMatchRound}
                    className="mt-6 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#E8B86D]/55 bg-[#E8B86D]/15 px-5 py-3 text-sm font-semibold text-[#F7E3BA] transition-colors hover:bg-[#E8B86D]/25"
                  >
                    <Puzzle className="h-4 w-4 text-[#E8B86D]" />
                    <span>เริ่มเล่นเกมจับคู่คำศัพท์</span>
                  </button>
                </div>
              </div>

              {/* Word Preview Shelf */}
              <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#171B2A] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-[#B6B0A4]">
                    คลังคำศัพท์ในเรื่องนี้ ({allVocab.length} คำ) — กดฟังเสียงทบทวนก่อนเล่นได้
                  </p>
                  <button
                    type="button"
                    onClick={onBackToStory}
                    className="text-xs text-[#E8B86D] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                  >
                    กลับไปอ่านนิทาน
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {allVocab.map((entry) => {
                    const isActive = activeWordId === entry.id;
                    return (
                      <button
                        key={entry.vocabKey}
                        type="button"
                        onClick={() => void onSpeakWord(entry, 'bilingual')}
                        className={`flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs transition-colors whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'border-[#E8B86D] bg-[#E8B86D]/20 text-[#F7E3BA]'
                            : 'border-[#F4EFE6]/12 bg-[#0E111B]/70 text-[#F4EFE6] hover:border-[#E8B86D]/60'
                        }`}
                      >
                        <Volume2 className="h-3.5 w-3.5 text-[#E8B86D]" />
                        <span>
                          {entry.wordTh} · {entry.wordEn}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {phase === 'PLAYING' && mode === 'listen' && currentQuestion && (
            <motion.div
              key={`listen-${questionIndex}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12"
            >
              {/* Left Stage: Scene Clue & Audio Prompt */}
              <div className="lg:col-span-5">
                <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#F4EFE6]/10 bg-[#171B2A]">
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    <StoryIllustration
                      imageSrc={currentQuestion.target.pageImage}
                      alt={currentQuestion.target.sceneLabelTh || story.titleTh}
                      character={story.character}
                      theme={story.theme}
                      sceneMood={currentQuestion.target.sceneMood}
                      sceneVariant={currentQuestion.target.sceneVariant}
                      animateScene={true}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p className="text-xs text-[#E8B86D]">
                        จากหน้าที่ {currentQuestion.target.pageNumber}
                        {currentQuestion.target.sceneLabelTh
                          ? ` · ${currentQuestion.target.sceneLabelTh}`
                          : ''}
                      </p>
                      <p className="mt-2 text-sm text-[#CFC8BC]">
                        {listenPromptMode === 'en_to_th'
                          ? 'ฟังเสียงภาษาอังกฤษ แล้วเลือกความหมายภาษาไทยที่ตรงกัน'
                          : listenPromptMode === 'th_to_en'
                            ? 'ฟังเสียงภาษาไทย แล้วเลือกคำภาษาอังกฤษที่ตรงกัน'
                            : 'ฟังเสียงคำศัพท์ 2 ภาษา แล้วเลือกการ์ดคำที่ตรงกัน'}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        void onSpeakWord(
                          currentQuestion.target,
                          getSpeakLangForListen(listenPromptMode)
                        )
                      }
                      className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#E8B86D] px-5 py-3 text-sm font-semibold text-[#0E111B] transition-colors hover:bg-[#eec583]"
                    >
                      <Volume2 className="h-4 w-4" />
                      <span>
                        {activeWordId === currentQuestion.target.id
                          ? 'กำลังออกเสียง...'
                          : 'ฟังเสียงคำนี้อีกครั้ง'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Stage: Option Cards */}
              <div className="lg:col-span-7">
                <div className="flex h-full flex-col justify-between rounded-2xl border border-[#F4EFE6]/10 bg-[#171B2A] p-6 sm:p-7">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-xl sm:text-2xl font-medium text-[#F4EFE6]">
                        คำที่ได้ยินคือคำไหนเอ่ย?
                      </h3>
                      <span className="text-xs text-[#B6B0A4] tabular-nums">
                        คำที่ {questionIndex + 1} จาก {questions.length}
                      </span>
                    </div>

                    <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      {currentQuestion.options.map((opt) => {
                        const isTarget = opt.vocabKey === currentQuestion.target.vocabKey;
                        const isWrong = wrongOptionKeys.includes(opt.vocabKey);
                        const isRevealedCorrect = answeredCorrectly && isTarget;

                        const mainLabel =
                          listenPromptMode === 'en_to_th'
                            ? opt.wordTh
                            : listenPromptMode === 'th_to_en'
                              ? opt.wordEn
                              : `${opt.wordTh} · ${opt.wordEn}`;

                        return (
                          <button
                            key={opt.vocabKey}
                            type="button"
                            disabled={answeredCorrectly || isWrong}
                            onClick={() => handleSelectListenOption(opt)}
                            className={`flex min-h-[82px] flex-col items-start justify-center rounded-2xl border px-5 py-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8B86D] ${
                              isRevealedCorrect
                                ? 'border-[#E8B86D] bg-[#E8B86D]/18 text-[#F7E3BA]'
                                : isWrong
                                  ? 'border-[#F4EFE6]/10 bg-[#0E111B]/40 text-[#B6B0A4]/50'
                                  : 'border-[#F4EFE6]/14 bg-[#0E111B]/75 text-[#F4EFE6] hover:border-[#E8B86D]/65 hover:bg-[#1E2438]'
                            }`}
                          >
                            <div className="flex w-full items-center justify-between gap-2">
                              <span className="font-display text-xl font-medium">
                                {mainLabel}
                              </span>
                              {isRevealedCorrect && (
                                <span className="flex items-center gap-1 text-xs font-semibold text-[#E8B86D]">
                                  <Check className="h-4 w-4" />
                                  <span>ถูกต้อง</span>
                                </span>
                              )}
                              {isWrong && (
                                <span className="text-xs text-[#B6B0A4]/75">ลองคำอื่น</span>
                              )}
                            </div>

                            {isRevealedCorrect && listenPromptMode !== 'bilingual' && (
                              <span className="mt-1 text-xs text-[#CFC8BC]">
                                {opt.wordTh} · {opt.wordEn}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Feedback & Next Button */}
                  <div className="mt-6 border-t border-[#F4EFE6]/10 pt-5">
                    {answeredCorrectly ? (
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-2 text-sm text-[#F7E3BA]">
                          <Check className="h-4 w-4 text-[#E8B86D]" />
                          <span>
                            เก่งมากค่ะ! &ldquo;{currentQuestion.target.wordTh}&rdquo; ภาษาอังกฤษคือ{' '}
                            &ldquo;{currentQuestion.target.wordEn}&rdquo;
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleNextQuestion}
                          className="min-h-[44px] rounded-xl bg-[#E8B86D] px-6 py-2.5 text-sm font-semibold text-[#0E111B] transition-colors hover:bg-[#eec583] whitespace-nowrap shrink-0"
                        >
                          {questionIndex + 1 >= questions.length ? 'ดูสรุปดาว' : 'ข้อถัดไป'}
                        </button>
                      </div>
                    ) : wrongOptionKeys.length > 0 ? (
                      <p className="text-sm text-[#CFC8BC]">
                        ยังไม่ตรงนะคะ ลองกดฟังเสียงแล้วเลือกคำใหม่อีกครั้งได้เลย
                      </p>
                    ) : (
                      <p className="text-xs text-[#B6B0A4]">
                        แตะการ์ดคำตอบด้านบนได้เลย ไม่มีการจับเวลา
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {phase === 'PLAYING' && mode === 'match' && (
            <motion.div
              key="match-board"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-2xl border border-[#F4EFE6]/10 bg-[#171B2A] p-6 sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-medium text-[#F4EFE6]">
                    จับคู่คำภาษาไทยกับภาษาอังกฤษ
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#B6B0A4]">
                    แตะคำฝั่งไทย 1 ใบ แล้วแตะคำฝั่งอังกฤษ 1 ใบที่ความหมายตรงกัน (แตะเพื่อฟังเสียงได้ทุกใบ)
                  </p>
                </div>
                <span className="text-xs text-[#B6B0A4] tabular-nums">
                  ลองจับคู่แล้ว {matchAttempts} ครั้ง
                </span>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                {/* Thai Column */}
                <div className="space-y-3">
                  <p className="text-xs text-[#E8B86D]">ภาษาไทย (Thai)</p>
                  {leftCards.map((card) => {
                    const isMatched = matchedKeys.includes(card.vocabKey);
                    const isSelected = selectedLeftKey === card.vocabKey;
                    const isFlashingMismatch = mismatchFlash?.left === card.vocabKey;

                    return (
                      <button
                        key={`left-${card.vocabKey}`}
                        type="button"
                        disabled={isMatched}
                        onClick={() => handleSelectLeftCard(card)}
                        className={`flex min-h-[64px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8B86D] ${
                          isMatched
                            ? 'border-[#E8B86D]/45 bg-[#E8B86D]/12 text-[#F7E3BA]'
                            : isFlashingMismatch
                              ? 'border-[#F4EFE6]/40 bg-[#2A2334] text-[#F7CFC6]'
                              : isSelected
                                ? 'border-[#E8B86D] bg-[#E8B86D]/20 text-[#F4EFE6] scale-[1.01]'
                                : 'border-[#F4EFE6]/14 bg-[#0E111B]/75 text-[#F4EFE6] hover:border-[#E8B86D]/60'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Volume2 className="h-4 w-4 shrink-0 text-[#E8B86D]" />
                          <span className="font-display text-lg font-medium">{card.wordTh}</span>
                        </div>
                        {isMatched && (
                          <span className="flex items-center gap-1 text-xs text-[#E8B86D]">
                            <Check className="h-4 w-4" />
                            <span>{card.wordEn}</span>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* English Column */}
                <div className="space-y-3">
                  <p className="text-xs text-[#E8B86D]">ภาษาอังกฤษ (English)</p>
                  {rightCards.map((card) => {
                    const isMatched = matchedKeys.includes(card.vocabKey);
                    const isSelected = selectedRightKey === card.vocabKey;
                    const isFlashingMismatch = mismatchFlash?.right === card.vocabKey;

                    return (
                      <button
                        key={`right-${card.vocabKey}`}
                        type="button"
                        disabled={isMatched}
                        onClick={() => handleSelectRightCard(card)}
                        className={`flex min-h-[64px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8B86D] ${
                          isMatched
                            ? 'border-[#E8B86D]/45 bg-[#E8B86D]/12 text-[#F7E3BA]'
                            : isFlashingMismatch
                              ? 'border-[#F4EFE6]/40 bg-[#2A2334] text-[#F7CFC6]'
                              : isSelected
                                ? 'border-[#E8B86D] bg-[#E8B86D]/20 text-[#F4EFE6] scale-[1.01]'
                                : 'border-[#F4EFE6]/14 bg-[#0E111B]/75 text-[#F4EFE6] hover:border-[#E8B86D]/60'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Volume2 className="h-4 w-4 shrink-0 text-[#E8B86D]" />
                          <span className="font-display text-lg font-medium">{card.wordEn}</span>
                        </div>
                        {isMatched && (
                          <span className="flex items-center gap-1 text-xs text-[#E8B86D]">
                            <Check className="h-4 w-4" />
                            <span>{card.wordTh}</span>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 border-t border-[#F4EFE6]/10 pt-4">
                <p className="text-xs text-[#CFC8BC]">
                  {mismatchFlash
                    ? 'คู่นี้ยังไม่ตรงกัน ลองเลือกคู่ใหม่อีกครั้งนะ'
                    : selectedLeftKey
                      ? 'เลือกคำภาษาอังกฤษฝั่งขวาที่ความหมายตรงกัน'
                      : selectedRightKey
                        ? 'เลือกคำภาษาไทยฝั่งซ้ายที่ความหมายตรงกัน'
                        : 'แตะการ์ดใบใดก็ได้เพื่อเริ่มต้นจับคู่'}
                </p>
              </div>
            </motion.div>
          )}

          {phase === 'ROUND_SUMMARY' && (
            <motion.div
              key="round-summary"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-2xl border border-[#F4EFE6]/10 bg-[#171B2A] p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F4EFE6]/10 pb-6">
                <div>
                  <p className="text-xs text-[#E8B86D]">จบรอบแล้ว · เก่งมากค่ะ</p>
                  <h3 className="mt-1 font-display text-2xl sm:text-3xl font-medium text-[#F4EFE6]">
                    ได้ดาว {starsEarned} จาก {maxRoundStars} ดวง
                  </h3>
                  <p className="mt-1 text-sm text-[#B6B0A4]">
                    {story.childName
                      ? `เยี่ยมมากเลยน้อง${story.childName} ได้ทบทวนคำศัพท์จากเรื่อง ${story.titleTh} ครบแล้ว`
                      : `ได้ทบทวนคำศัพท์แสนอบอุ่นจากเรื่อง ${story.titleTh} เรียบร้อยแล้ว`}
                  </p>
                </div>

                <div className="flex items-center gap-1.5" aria-label={`ดาวที่ได้ ${starsEarned} จาก ${maxRoundStars}`}>
                  {Array.from({ length: maxRoundStars }).map((_, idx) => {
                    const lit = idx < starsEarned;
                    return (
                      <Star
                        key={idx}
                        className={`h-6 w-6 ${
                          lit ? 'fill-[#E8B86D] text-[#E8B86D]' : 'text-[#F4EFE6]/20'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="mt-6">
                <p className="text-xs text-[#B6B0A4]">
                  คำศัพท์ที่ได้ฝึกในรอบนี้ (กดฟังเสียงซ้ำได้ทุกคำ)
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {reviewedWords.map((word) => {
                    const isActive = activeWordId === word.id;
                    return (
                      <button
                        key={`summary-${word.vocabKey}`}
                        type="button"
                        onClick={() => void onSpeakWord(word, 'bilingual')}
                        className={`flex min-h-[48px] items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-left text-sm transition-colors ${
                          isActive
                            ? 'border-[#E8B86D] bg-[#E8B86D]/18 text-[#F7E3BA]'
                            : 'border-[#F4EFE6]/12 bg-[#0E111B]/75 text-[#F4EFE6] hover:border-[#E8B86D]/60'
                        }`}
                      >
                        <span>
                          {word.wordTh}{' '}
                          <span className="text-xs text-[#B6B0A4]">({word.wordEn})</span>
                        </span>
                        <Volume2 className="h-4 w-4 shrink-0 text-[#E8B86D]" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-[#F4EFE6]/10 pt-6">
                <button
                  type="button"
                  onClick={() => (mode === 'listen' ? startListenRound() : startMatchRound())}
                  className="flex min-h-[44px] items-center gap-2 rounded-xl bg-[#E8B86D] px-5 py-2.5 text-sm font-semibold text-[#0E111B] transition-colors hover:bg-[#eec583] whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>เล่นรอบใหม่ (คำชุดถัดไป)</span>
                </button>

                <button
                  type="button"
                  onClick={() => (mode === 'listen' ? startMatchRound() : startListenRound())}
                  className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#F4EFE6]/15 bg-[#0E111B]/75 px-5 py-2.5 text-sm font-medium text-[#F4EFE6] transition-colors hover:border-[#E8B86D]/55 whitespace-nowrap shrink-0"
                >
                  <Puzzle className="h-4 w-4 text-[#E8B86D]" />
                  <span>{mode === 'listen' ? 'ลองเล่นเกมจับคู่คำ' : 'ลองเล่นเกมฟังเสียงทายคำ'}</span>
                </button>

                <button
                  type="button"
                  onClick={onBackToStory}
                  className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#F4EFE6]/12 px-4 py-2.5 text-sm text-[#CFC8BC] transition-colors hover:border-[#F4EFE6]/30 hover:text-[#F4EFE6] whitespace-nowrap shrink-0"
                >
                  <BookOpen className="h-4 w-4 text-[#E8B86D]" />
                  <span>กลับไปอ่านนิทาน</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </section>
  );
}
