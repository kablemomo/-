import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Puzzle, Sparkles, Trash2 } from 'lucide-react';
import { CURATED_STORIES } from './data/curatedStories';
import type { BedtimeStory, ReadingLanguageMode } from './types/story';
import { NightSkyBackdrop, StoryIllustration } from './components/StoryIllustration';
import { StoryReader } from './components/StoryReader';
import { extractStoryVocabulary } from './components/VocabularyGame';
import { CreateStoryModal } from './components/CreateStoryModal';
import { MusicBoxBar } from './components/MusicBoxBar';

const STORAGE_CUSTOM_STORIES = 'dara_storylight_custom_stories_v1';
const STORAGE_LANGUAGE_MODE = 'dara_storylight_lang_mode_v1';

type LibraryFilter = 'all' | 'curated' | 'custom';
type DurationFilter = 'all' | 'short' | 'long';

function loadSavedStories(): BedtimeStory[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_CUSTOM_STORIES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as BedtimeStory[]) : [];
  } catch {
    return [];
  }
}

function loadSavedLanguageMode(): ReadingLanguageMode {
  try {
    const raw = window.localStorage.getItem(STORAGE_LANGUAGE_MODE);
    if (raw === 'th' || raw === 'en' || raw === 'bilingual') return raw;
    return 'bilingual';
  } catch {
    return 'bilingual';
  }
}

export default function App() {
  const [customStories, setCustomStories] = useState<BedtimeStory[]>(() => loadSavedStories());
  const [languageMode, setLanguageMode] = useState<ReadingLanguageMode>(() => loadSavedLanguageMode());
  const [activeStory, setActiveStory] = useState<BedtimeStory | null>(null);
  const [initialReaderView, setInitialReaderView] = useState<'read' | 'game'>('read');
  const [filter, setFilter] = useState<LibraryFilter>('all');
  const [durationFilter, setDurationFilter] = useState<DurationFilter>('all');
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);
  const [musicExpanded, setMusicExpanded] = useState(false);

  const openStory = (story: BedtimeStory, view: 'read' | 'game' = 'read') => {
    setInitialReaderView(view);
    setActiveStory(story);
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CUSTOM_STORIES, JSON.stringify(customStories));
    } catch {
      // Ignore storage quota errors
    }
  }, [customStories]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_LANGUAGE_MODE, languageMode);
    } catch {
      // Ignore storage quota errors
    }
  }, [languageMode]);

  const allStories = useMemo(() => [...customStories, ...CURATED_STORIES], [customStories]);

  const visibleStories = useMemo(() => {
    const byCategory =
      filter === 'curated' ? CURATED_STORIES : filter === 'custom' ? customStories : allStories;
    if (durationFilter === 'short') {
      return byCategory.filter((s) => s.readingMinutes <= 4);
    }
    if (durationFilter === 'long') {
      return byCategory.filter((s) => s.readingMinutes >= 5);
    }
    return byCategory;
  }, [allStories, customStories, durationFilter, filter]);

  const featuredStory = CURATED_STORIES[0];

  const handleStoryCreated = (story: BedtimeStory) => {
    setCustomStories((prev) => [story, ...prev]);
    setIsCreatorOpen(false);
    setFilter('all');
    setDurationFilter('all');
    openStory(story, 'read');
  };

  const handleDeleteCustomStory = (storyId: string) => {
    setCustomStories((prev) => prev.filter((item) => item.id !== storyId));
    if (activeStory?.id === storyId) {
      setActiveStory(null);
    }
  };

  const scrollToLibrary = (nextFilter: LibraryFilter) => {
    setActiveStory(null);
    setFilter(nextFilter);
    window.setTimeout(() => {
      document.getElementById('story-library')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  return (
    <div className="relative min-h-screen bg-[#0E111B] text-[#F4EFE6]">
      <NightSkyBackdrop illustrated={!activeStory} />

      {/* Three-Zone Top Bar */}
      <header className="relative z-20 border-b border-[#F4EFE6]/10 bg-[#0E111B]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-4 sm:px-6">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveStory(null);
            }}
            className="font-display text-xl font-medium tracking-tight text-[#F4EFE6] whitespace-nowrap shrink-0"
          >
            Dara Storylight
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm text-[#B6B0A4]">
            <button
              type="button"
              onClick={() => scrollToLibrary('all')}
              className="transition-colors hover:text-[#F4EFE6] hover:underline underline-offset-8 decoration-[#E8B86D]/70 whitespace-nowrap shrink-0"
            >
              คลังนิทาน
            </button>
            <button
              type="button"
              onClick={() => scrollToLibrary('custom')}
              className="transition-colors hover:text-[#F4EFE6] hover:underline underline-offset-8 decoration-[#E8B86D]/70 whitespace-nowrap shrink-0"
            >
              นิทานของฉัน
            </button>
            <button
              type="button"
              onClick={() => setMusicExpanded((prev) => !prev)}
              className="transition-colors hover:text-[#F4EFE6] hover:underline underline-offset-8 decoration-[#E8B86D]/70 whitespace-nowrap shrink-0"
            >
              กล่องดนตรี
            </button>
          </nav>

          <button
            type="button"
            onClick={() => setIsCreatorOpen(true)}
            className="min-h-[40px] rounded-xl bg-[#E8B86D] px-4 py-2 text-xs sm:text-sm font-semibold text-[#0E111B] transition-colors hover:bg-[#eec583] whitespace-nowrap shrink-0"
          >
            สร้างนิทานใหม่
          </button>
        </div>
      </header>

      <main id="top" className="relative z-10">
        {activeStory ? (
          <StoryReader
            story={activeStory}
            languageMode={languageMode}
            initialView={initialReaderView}
            onChangeLanguageMode={setLanguageMode}
            onClose={() => setActiveStory(null)}
          />
        ) : (
          <div className="mx-auto max-w-6xl px-4 pb-28 pt-8 sm:px-6 sm:pt-12">
            {/* Hero Spotlight Split */}
            <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
              <div className="flex flex-col items-center justify-center text-center lg:col-span-6">
                <h1 className="max-w-xl font-display text-3xl sm:text-4xl lg:text-[42px] font-medium leading-[1.22] text-[#F4EFE6] [text-wrap:balance]">
                  เรื่องเล่าอบอุ่นใต้แสงดาว เพื่อค่ำคืนอันแสนสงบ
                </h1>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => openStory(featuredStory, 'read')}
                    className="flex min-h-[46px] items-center gap-2 rounded-xl bg-[#E8B86D] px-6 py-3 text-sm font-semibold text-[#0E111B] transition-colors hover:bg-[#eec583] whitespace-nowrap shrink-0"
                  >
                    <BookOpen className="h-4 w-4" />
                    <span>เริ่มอ่านเรื่องแนะนำคืนนี้</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCreatorOpen(true)}
                    className="flex min-h-[46px] items-center gap-2 rounded-xl border border-[#F4EFE6]/15 bg-[#171B2A] px-5 py-3 text-sm font-medium text-[#F4EFE6] transition-colors hover:border-[#E8B86D]/50 whitespace-nowrap shrink-0"
                  >
                    <Sparkles className="h-4 w-4 text-[#E8B86D]" />
                    <span>แต่งนิทานชื่อลูกน้อย</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <button
                  type="button"
                  onClick={() => openStory(featuredStory, 'read')}
                  className="group relative block h-full w-full overflow-hidden rounded-2xl border border-[#F4EFE6]/12 bg-[#171B2A] text-center aspect-[4/3] lg:aspect-auto lg:min-h-[340px]"
                >
                  <StoryIllustration
                    imageSrc={featuredStory.coverImage}
                    alt={featuredStory.titleTh}
                    character={featuredStory.character}
                    theme={featuredStory.theme}
                    animateScene={true}
                    className="h-full w-full group-hover:scale-[1.02] transition-transform duration-500"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0E111B]/90 via-[#0E111B]/55 to-transparent p-6 text-center">
                    <p className="text-xs text-[#E8B86D]">
                      เรื่องแนะนำคืนนี้ · {featuredStory.readingMinutes} นาที · {featuredStory.pages.length} หน้า
                    </p>
                    <h2 className="mt-1 font-display text-xl sm:text-2xl font-medium text-[#F4EFE6]">
                      {featuredStory.titleTh}
                    </h2>
                    <p className="mt-0.5 text-xs sm:text-sm text-[#D7D1C5]">
                      {featuredStory.titleEn}
                    </p>
                  </div>
                </button>
              </div>
            </section>

            {/* Divider */}
            <div className="my-12 border-t border-[#F4EFE6]/10" />

            {/* Story Library Section */}
            <section id="story-library" aria-labelledby="library-heading">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <h2 id="library-heading" className="font-display text-2xl sm:text-3xl font-medium text-[#F4EFE6]">
                    คลังนิทานยามค่ำคืน
                  </h2>
                  <p className="mt-1 text-sm text-[#B6B0A4]">
                    เลือกความยาวตั้งแต่ 2 ถึง 6 นาที แล้วสลับภาษาหรือเปิดเสียงพากย์ได้ทันทีในหน้าอ่าน
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {/* Category Filter Tabs */}
                  <div className="flex items-center gap-1 rounded-xl border border-[#F4EFE6]/10 bg-[#171B2A] p-1">
                    {[
                      { id: 'all' as const, label: 'ทั้งหมด' },
                      { id: 'curated' as const, label: 'นิทานคลาสสิก' },
                      { id: 'custom' as const, label: `นิทานของฉัน (${customStories.length})` },
                    ].map((tab) => {
                      const active = filter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setFilter(tab.id)}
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

                  {/* Duration Filter Tabs */}
                  <div
                    role="group"
                    aria-label="กรองตามความยาวนิทาน"
                    className="flex items-center gap-1 rounded-xl border border-[#F4EFE6]/10 bg-[#171B2A] p-1"
                  >
                    {[
                      { id: 'all' as const, label: 'ทุกความยาว' },
                      { id: 'short' as const, label: 'สั้น 2–4 นาที' },
                      { id: 'long' as const, label: 'ยาว 5–6 นาที' },
                    ].map((dur) => {
                      const active = durationFilter === dur.id;
                      return (
                        <button
                          key={dur.id}
                          type="button"
                          onClick={() => setDurationFilter(dur.id)}
                          className={`min-h-[36px] rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-[#262C42] text-[#F4EFE6]'
                              : 'text-[#B6B0A4] hover:text-[#F4EFE6]'
                          }`}
                        >
                          {dur.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Reading Mode Preference */}
                  <div
                    role="group"
                    aria-label="รูปแบบการแสดงภาษาเริ่มต้น"
                    className="flex items-center gap-1 rounded-xl border border-[#F4EFE6]/10 bg-[#171B2A] p-1"
                  >
                    {[
                      { id: 'bilingual' as const, label: '2 ภาษา' },
                      { id: 'th' as const, label: 'ไทย' },
                      { id: 'en' as const, label: 'EN' },
                    ].map((mode) => {
                      const active = languageMode === mode.id;
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => setLanguageMode(mode.id)}
                          className={`min-h-[36px] rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-[#262C42] text-[#F4EFE6]'
                              : 'text-[#B6B0A4] hover:text-[#F4EFE6]'
                          }`}
                        >
                          {mode.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {visibleStories.length === 0 ? (
                <div className="mt-8 rounded-2xl border border-[#F4EFE6]/10 bg-[#171B2A] px-6 py-14 text-center">
                  <p className="font-display text-xl text-[#F4EFE6]">
                    {filter === 'custom'
                      ? 'ยังไม่มีนิทานที่แต่งเองในคลัง'
                      : 'ไม่พบนิทานในช่วงเวลาที่เลือก'}
                  </p>
                  <p className="mt-2 text-sm text-[#B6B0A4]">
                    ลองสร้างนิทานเรื่องใหม่ที่มีชื่อลูกน้อยเป็นตัวเอก หรือปรับตัวกรองความยาวดูนะครับ
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (filter === 'custom') {
                        setIsCreatorOpen(true);
                      } else {
                        setDurationFilter('all');
                      }
                    }}
                    className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#E8B86D] px-5 py-2.5 text-sm font-semibold text-[#0E111B] transition-colors hover:bg-[#eec583]"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>{filter === 'custom' ? 'สร้างนิทานใหม่' : 'แสดงนิทานทั้งหมด'}</span>
                  </button>
                </div>
              ) : (
                <div className="mt-7 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
                  {visibleStories.map((story) => {
                    const primaryTitle = languageMode === 'en' ? story.titleEn : story.titleTh;
                    const secondaryTitle = languageMode === 'en' ? story.titleTh : story.titleEn;
                    const primarySubtitle = languageMode === 'en' ? story.subtitleEn : story.subtitleTh;
                    const vocabCount = extractStoryVocabulary(story).length;

                    return (
                      <article
                        key={story.id}
                        className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#F4EFE6]/10 bg-[#171B2A] transition-colors hover:border-[#E8B86D]/35"
                      >
                        <button
                          type="button"
                          onClick={() => openStory(story, 'read')}
                          className="flex flex-1 flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8B86D]"
                        >
                          <div className="aspect-[4/3] w-full overflow-hidden">
                            <StoryIllustration
                              imageSrc={story.coverImage}
                              alt={primaryTitle}
                              character={story.character}
                              theme={story.theme}
                              className="h-full w-full group-hover:scale-[1.02] transition-transform duration-500"
                            />
                          </div>

                          <div className="flex flex-1 flex-col justify-between p-5">
                            <div>
                              <p className="text-xs text-[#B6B0A4] tabular-nums">
                                {story.isCustom && story.childName
                                  ? `สำหรับ ${story.childName} · `
                                  : ''}
                                {story.readingMinutes} นาที · {story.pages.length} หน้า
                              </p>
                              <h3 className="mt-2 font-display text-lg font-medium text-[#F4EFE6]">
                                {primaryTitle}
                              </h3>
                              {languageMode === 'bilingual' && (
                                <p className="mt-0.5 text-xs text-[#E8B86D]/90">{secondaryTitle}</p>
                              )}
                              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#B6B0A4]">
                                {primarySubtitle}
                              </p>
                            </div>
                          </div>
                        </button>

                        <div className="flex items-center justify-between gap-2 border-t border-[#F4EFE6]/10 px-5 py-2.5">
                          <button
                            type="button"
                            onClick={() => openStory(story, 'read')}
                            className="flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-[#CFC8BC] transition-colors hover:text-[#F4EFE6] whitespace-nowrap shrink-0"
                          >
                            <BookOpen className="h-3.5 w-3.5 text-[#E8B86D]" />
                            <span>อ่านนิทาน</span>
                          </button>

                          {vocabCount >= 2 && (
                            <button
                              type="button"
                              onClick={() => openStory(story, 'game')}
                              className="flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-[#E8B86D] transition-colors hover:text-[#F7E3BA] whitespace-nowrap shrink-0"
                            >
                              <Puzzle className="h-3.5 w-3.5" />
                              <span>เกมคำศัพท์ · {vocabCount} คำ</span>
                            </button>
                          )}
                        </div>

                        {story.isCustom && (
                          <button
                            type="button"
                            onClick={() => handleDeleteCustomStory(story.id)}
                            aria-label={`ลบนิทาน ${story.titleTh}`}
                            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-lg bg-[#0E111B]/75 text-[#B6B0A4] transition-colors hover:bg-[#0E111B] hover:text-[#F4EFE6]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      <CreateStoryModal
        isOpen={isCreatorOpen}
        onClose={() => setIsCreatorOpen(false)}
        onStoryCreated={handleStoryCreated}
      />

      <MusicBoxBar
        expandedPanel={musicExpanded}
        onToggleExpanded={() => setMusicExpanded((prev) => !prev)}
      />
    </div>
  );
}
