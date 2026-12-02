export type ReadingLanguageMode = 'bilingual' | 'th' | 'en';

export type StoryCharacter = 'bear' | 'bunny' | 'owl' | 'sheep' | 'whale' | 'star';

export type StoryTheme = 'clouds' | 'forest' | 'moon' | 'ocean' | 'stars';

export type SceneMood = 'twilight' | 'moonrise' | 'starlight' | 'dreaming';

export type SceneVariant =
  | 'evening-meadow'
  | 'floating-sky'
  | 'warm-cloud'
  | 'moon-pillow'
  | 'cloud-nest'
  | 'cabin-prep'
  | 'mossy-path'
  | 'firefly-dance'
  | 'bedroom-lantern'
  | 'cozy-quilt'
  | 'paper-fold'
  | 'mirror-lake'
  | 'star-ripples'
  | 'lakeside-dock'
  | 'branch-perch'
  | 'night-blossoms'
  | 'forest-hollow'
  | 'under-wing'
  | 'ocean-glide'
  | 'aurora-ribbons'
  | 'jellyfish-glow'
  | 'deep-slumber';

export interface VocabularyItem {
  id: string;
  wordTh: string;
  wordEn: string;
  x: number;
  y: number;
}

export interface StoryPage {
  pageNumber: number;
  textTh: string;
  textEn: string;
  sceneMood: SceneMood;
  sceneVariant?: SceneVariant;
  sceneLabelTh?: string;
  sceneLabelEn?: string;
  pageImage?: string;
  vocabulary?: VocabularyItem[];
}

export interface BedtimeStory {
  id: string;
  titleTh: string;
  titleEn: string;
  subtitleTh: string;
  subtitleEn: string;
  moralTh: string;
  moralEn: string;
  character: StoryCharacter;
  theme: StoryTheme;
  readingMinutes: number;
  coverImage?: string;
  isCustom?: boolean;
  childName?: string;
  createdAt?: string;
  pages: StoryPage[];
}

export interface GenerateStoryRequest {
  childName: string;
  character: StoryCharacter;
  theme: StoryTheme;
  pageCount: number;
  customNote?: string;
}
