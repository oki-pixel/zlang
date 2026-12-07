import type { SrsCard } from '../types';
import { addDays, today } from './dates';

/**
 * A light SM-2 schedule. Correct answers push the next review further away;
 * wrong answers reset the card so it comes back today.
 */
export function review(card: SrsCard | undefined, correct: boolean, now = today()): SrsCard {
  const c: SrsCard = card ? { ...card } : { ef: 2.5, interval: 0, reps: 0, due: now, wrong: 0 };
  if (correct) {
    c.reps += 1;
    c.interval = c.reps === 1 ? 1 : c.reps === 2 ? 3 : Math.round(c.interval * c.ef);
    c.ef = Math.min(3, c.ef + 0.1);
  } else {
    c.reps = 0;
    c.interval = 0;
    c.ef = Math.max(1.3, c.ef - 0.2);
    c.wrong += 1;
  }
  c.due = addDays(now, c.interval);
  return c;
}

export function dueIds(srs: Record<string, SrsCard>, now = today()): string[] {
  return Object.entries(srs)
    .filter(([, c]) => c.due <= now)
    .sort((a, b) => a[1].due.localeCompare(b[1].due) || b[1].wrong - a[1].wrong)
    .map(([id]) => id);
}

export function isMastered(c: SrsCard | undefined): boolean {
  return !!c && c.reps >= 3;
}
