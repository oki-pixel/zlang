import type { Entry, Lang, State } from '../types';
import { DATA, pool } from '../data';
import { makeRng, pick, shuffle } from './rng';
import { today } from './dates';
import { maxDifficulty } from './progress';

/** 5 entries for a lesson: unseen first, within the unlocked difficulty. */
export function lessonEntries(s: State, topic: string, rng = Math.random): Entry[] {
  const p = s.progress[s.lang];
  const max = maxDifficulty(p);
  const inTopic = pool(s.lang, s.settings.spicy).filter((e) => e.topic.includes(topic));
  const score = (e: Entry) => (p.srs[e.id] ? 10 + p.srs[e.id].reps : 0) + (e.difficulty > max ? 50 : 0) + e.difficulty * 0.1;
  return shuffle(inTopic, rng).sort((a, b) => score(a) - score(b)).slice(0, 5);
}

export function topicProgress(s: State, lang: Lang, topic: string) {
  const list = pool(lang, s.settings.spicy).filter((e) => e.topic.includes(topic));
  const seen = list.filter((e) => s.progress[lang].srs[e.id]).length;
  return { seen, total: list.length };
}

/** Same five entries for every learner on a given date (spicy terms never included). */
export function dailyEntries(lang: Lang, date = today()) {
  const rng = makeRng(`daily:${date}:${lang}`);
  return { entries: pick(DATA[lang].filter((e) => !e.spicy), 5, rng), rng };
}

export function slangOfTheDay(lang: Lang, date = today()): Entry {
  const list = DATA[lang].filter((e) => !e.spicy);
  return list[makeRng(`sotd:${date}:${lang}`)() * list.length | 0];
}
