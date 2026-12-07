export type Lang = 'en' | 'fr' | 'zh';
export const LANGS: Lang[] = ['en', 'fr', 'zh'];

export type Register = 'neutral' | 'casual' | 'very informal' | 'vulgar';

export interface Example {
  text: string;
  en?: string;
  fr?: string;
  zh?: string;
}

export interface Entry {
  id: string;
  lang: Lang;
  term: string;
  pinyin?: string;
  literal?: string;
  meaning: string;
  register: Register;
  region: string[];
  topic: string[];
  difficulty: number;
  freshness: 'evergreen' | 'trending' | 'dated';
  spicy: boolean;
  examples: Example[];
  equivalents: Partial<Record<Lang, string[]>>;
  usageNote?: string;
  related?: string[];
  needsReview?: boolean;
}

export interface Scene {
  id: string;
  lang: Lang;
  title: string;
  setting: string;
  lines: { who: string; text: string; tr: string }[];
  questions: { q: string; options: string[]; answer: number; explain: string }[];
}

export type QType = 'mcq' | 'reverse' | 'tf' | 'fill' | 'match' | 'order' | 'open' | 'custom';

export interface Question {
  type: QType;
  entryId?: string;
  prompt: string;
  sub?: string;
  options?: string[];
  answer?: number;
  // matching
  pairs?: { left: string; right: string }[];
  // ordering
  tokens?: string[];
  solution?: string[];
  // open
  model?: string;
  explain?: string;
  chat?: { before: string; after: string; who: string };
}

export interface SrsCard {
  ef: number;
  interval: number;
  reps: number;
  due: string; // YYYY-MM-DD
  wrong: number;
}

export interface LangProgress {
  xp: number;
  weekXp: number;
  weekId: string;
  streak: number;
  bestStreak: number;
  lastActive: string;
  freezes: number;
  freezeWeek: string;
  srs: Record<string, SrsCard>;
  lessonsDone: number;
  dailyDone: string;
  bestTimed: number;
  correct: number;
  answered: number;
  perfectScenes: number;
  bridgeMatches: number;
  startDifficulty: number;
}

export interface Settings {
  spicy: boolean;
  sound: boolean;
  pinyin: boolean;
  reducedMotion: boolean;
  aiUrl: string;
}

export interface State {
  onboarded: boolean;
  name: string;
  goal: string;
  lang: Lang;
  settings: Settings;
  progress: Record<Lang, LangProgress>;
  badges: string[];
  activeDays: Record<string, Lang[]>;
  quizzesMade: number;
}
