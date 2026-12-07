import type { Entry } from '../types';

/**
 * Optional AI features. They only run when the user pastes the URL of their
 * Cloudflare Worker (see /worker) in Profile → Settings. The API key lives in
 * the Worker, never in this front-end code.
 */
async function call<T>(url: string, body: object): Promise<T | null> {
  if (!url) return null;
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000);
    const res = await fetch(url.replace(/\/$/, ''), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: ctrl.signal
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export function aiGrade(url: string, e: Entry, answer: string) {
  return call<{ correct: boolean; feedback: string }>(url, {
    task: 'grade', lang: e.lang, term: e.term, meaning: e.meaning, answer
  });
}

export function aiExplain(url: string, e: Entry) {
  return call<{ text: string }>(url, { task: 'explain', lang: e.lang, term: e.term, meaning: e.meaning });
}

// ---- offline fallback: fuzzy keyword grading ----
const STOP = new Set('a an the to of and or in on for with is are be it its that this you your someone something when very really just like from at by as'.split(' '));
const words = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));
const stem = (w: string) => w.replace(/(ing|ed|es|s|ly)$/, '');

/** Returns true when the answer shares a key word with the meaning or an equivalent. */
export function fuzzyGrade(e: Entry, answer: string): boolean {
  const a = new Set(words(answer).map(stem));
  if (!a.size) return false;
  const targets = [e.meaning, ...Object.values(e.equivalents).flat().filter(Boolean) as string[]];
  return targets.some((t) => words(t).map(stem).some((w) => a.has(w)));
}
