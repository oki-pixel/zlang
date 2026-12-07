import type { Lang, LangProgress, State } from '../types';
import { LANGS } from '../types';
import { daysBetween, today, weekId } from './dates';
import { isMastered } from './srs';

export const XP = { correct: 10, combo: 5, lesson: 20 };

export const LEVELS = [
  { min: 0, name: { en: 'Newbie', fr: 'Débutant', zh: '小白' } },
  { min: 100, name: { en: 'Tourist', fr: 'Touriste', zh: '游客' } },
  { min: 300, name: { en: 'Regular', fr: 'Habitué', zh: '常客' } },
  { min: 700, name: { en: 'Insider', fr: 'Initié', zh: '圈内人' } },
  { min: 1500, name: { en: 'Local', fr: 'Local', zh: '本地人' } },
  { min: 3000, name: { en: 'Legend', fr: 'Légende', zh: '大神' } }
];

export function levelOf(xp: number) {
  let i = 0;
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1].min) i++;
  const cur = LEVELS[i];
  const next = LEVELS[i + 1];
  const pct = next ? (xp - cur.min) / (next.min - cur.min) : 1;
  return { index: i, level: i + 1, cur, next, pct };
}

/** Max difficulty unlocked: starts from placement, rises with level. */
export function maxDifficulty(p: LangProgress): number {
  return Math.min(5, Math.max(p.startDifficulty, 1) + levelOf(p.xp).index);
}

export function newProgress(): LangProgress {
  return {
    xp: 0, weekXp: 0, weekId: weekId(), streak: 0, bestStreak: 0, lastActive: '', freezes: 1, freezeWeek: weekId(),
    srs: {}, lessonsDone: 0, dailyDone: '', bestTimed: 0, correct: 0, answered: 0, perfectScenes: 0,
    bridgeMatches: 0, startDifficulty: 1
  };
}

export function initialState(): State {
  return {
    onboarded: false,
    name: '',
    goal: 'friends',
    lang: 'en',
    settings: { spicy: false, sound: true, pinyin: true, reducedMotion: false, aiUrl: '' },
    progress: { en: newProgress(), fr: newProgress(), zh: newProgress() },
    badges: [],
    activeDays: {},
    quizzesMade: 0
  };
}

/** Roll over weekly XP and weekly streak freezes. */
export function refreshWeek(p: LangProgress) {
  const w = weekId();
  if (p.weekId !== w) { p.weekId = w; p.weekXp = 0; }
  if (p.freezeWeek !== w) { p.freezeWeek = w; p.freezes = 1; }
}

export function addXp(s: State, lang: Lang, amount: number) {
  const p = s.progress[lang];
  refreshWeek(p);
  p.xp += amount;
  p.weekXp += amount;
}

/** Call when an activity is completed. Updates the per-language streak. */
export function markActive(s: State, lang: Lang) {
  const p = s.progress[lang];
  refreshWeek(p);
  const t = today();
  if (p.lastActive !== t) {
    const gap = p.lastActive ? daysBetween(p.lastActive, t) : 99;
    if (gap === 1) p.streak += 1;
    else if (gap === 2 && p.freezes > 0) { p.freezes -= 1; p.streak += 1; }
    else p.streak = 1;
    p.lastActive = t;
    p.bestStreak = Math.max(p.bestStreak, p.streak);
  }
  const days = s.activeDays[t] || [];
  if (!days.includes(lang)) s.activeDays[t] = [...days, lang];
}

/** Streak shown to the user: 0 once a day has been missed (beyond a freeze). */
export function liveStreak(p: LangProgress): number {
  if (!p.lastActive) return 0;
  const gap = daysBetween(p.lastActive, today());
  if (gap <= 1) return p.streak;
  if (gap === 2 && p.freezes > 0) return p.streak;
  return 0;
}

export function streakAtRisk(p: LangProgress): boolean {
  return liveStreak(p) > 0 && p.lastActive !== today();
}

export function masteredCount(p: LangProgress) {
  return Object.values(p.srs).filter(isMastered).length;
}

// ---------- Badges ----------
export interface Badge { id: string; emoji: string; name: string; desc: string; test: (s: State) => boolean }

const anyLang = (s: State, f: (p: LangProgress) => boolean) => LANGS.some((l) => f(s.progress[l]));
const totalXp = (s: State) => LANGS.reduce((n, l) => n + s.progress[l].xp, 0);

export const BADGES: Badge[] = [
  { id: 'first-words', emoji: '🐣', name: 'First Words', desc: 'Finish your first lesson', test: (s) => anyLang(s, (p) => p.lessonsDone >= 1) },
  { id: 'flame-7', emoji: '🔥', name: '7-Day Flame', desc: 'Keep a 7-day streak', test: (s) => anyLang(s, (p) => p.bestStreak >= 7) },
  { id: 'flame-30', emoji: '☄️', name: '30-Day Inferno', desc: 'Keep a 30-day streak', test: (s) => anyLang(s, (p) => p.bestStreak >= 30) },
  { id: 'polyglot', emoji: '🌍', name: 'Polyglot', desc: 'Practise all 3 languages in one day', test: (s) => Object.values(s.activeDays).some((d) => d.length >= 3) },
  { id: 'spicy', emoji: '🌶️', name: 'Spicy Unlocked', desc: 'Turn on Spicy mode', test: (s) => s.settings.spicy },
  { id: 'perfect-scene', emoji: '🎬', name: 'Perfect Scene', desc: 'Ace a real-life scene', test: (s) => anyLang(s, (p) => p.perfectScenes >= 1) },
  { id: 'night-owl', emoji: '🦉', name: 'Night Owl', desc: 'Practise after 11pm', test: () => new Date().getHours() >= 23 },
  { id: 'bridge', emoji: '🌉', name: 'Bridge Builder', desc: 'Make 50 cross-language matches', test: (s) => LANGS.reduce((n, l) => n + s.progress[l].bridgeMatches, 0) >= 50 },
  { id: 'xp-500', emoji: '⚡', name: 'Charged Up', desc: 'Earn 500 XP in total', test: (s) => totalXp(s) >= 500 },
  { id: 'local', emoji: '🏙️', name: 'Basically Local', desc: 'Reach the Local level in any language', test: (s) => anyLang(s, (p) => p.xp >= 1500) },
  { id: 'speedrun', emoji: '⏱️', name: 'Speedrunner', desc: 'Score 15+ in a timed challenge', test: (s) => anyLang(s, (p) => p.bestTimed >= 15) },
  { id: 'daily-5', emoji: '📅', name: 'Daily Grinder', desc: 'Complete a daily challenge', test: (s) => anyLang(s, (p) => !!p.dailyDone) },
  { id: 'creator', emoji: '✍️', name: 'Quiz Creator', desc: 'Share your own quiz', test: (s) => s.quizzesMade >= 1 },
  { id: 'mastered-25', emoji: '🧠', name: 'Big Brain', desc: 'Master 25 terms', test: (s) => LANGS.reduce((n, l) => n + masteredCount(s.progress[l]), 0) >= 25 }
];

/** Adds newly earned badges to the state and returns them. */
export function checkBadges(s: State): Badge[] {
  const fresh = BADGES.filter((b) => !s.badges.includes(b.id) && b.test(s));
  s.badges.push(...fresh.map((b) => b.id));
  return fresh;
}
