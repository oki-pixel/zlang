import type { Entry, Lang, QType, Question } from '../types';
import { LANGS } from '../types';
import { pick, shuffle, type Rng } from './rng';

const LANG_NAME: Record<Lang, string> = { en: 'English', fr: 'French', zh: 'Chinese' };

function distractors(e: Entry, pool: Entry[], key: (x: Entry) => string, n: number, rng: Rng): string[] {
  const own = key(e);
  const seen = new Set([own.toLowerCase()]);
  const scored = shuffle(pool.filter((x) => x.id !== e.id), rng)
    .map((x) => ({ v: key(x), s: (x.topic.some((t) => e.topic.includes(t)) ? 2 : 0) + (Math.abs(x.difficulty - e.difficulty) <= 1 ? 1 : 0) + rng() }))
    .sort((a, b) => b.s - a.s);
  const out: string[] = [];
  for (const c of scored) {
    if (out.length >= n) break;
    if (seen.has(c.v.toLowerCase())) continue;
    seen.add(c.v.toLowerCase());
    out.push(c.v);
  }
  return out;
}

function choices(correct: string, wrong: string[], rng: Rng) {
  const options = shuffle([correct, ...wrong], rng);
  return { options, answer: options.indexOf(correct) };
}

export function mcq(e: Entry, pool: Entry[], rng: Rng): Question {
  const { options, answer } = choices(e.meaning, distractors(e, pool, (x) => x.meaning, 3, rng), rng);
  return { type: 'mcq', entryId: e.id, prompt: `What does “${e.term}” mean?`, sub: e.pinyin, options, answer };
}

export function reverse(e: Entry, pool: Entry[], rng: Rng): Question {
  const { options, answer } = choices(e.term, distractors(e, pool, (x) => x.term, 3, rng), rng);
  return { type: 'reverse', entryId: e.id, prompt: `Which slang means “${e.meaning}”?`, options, answer };
}

export function tf(e: Entry, pool: Entry[], rng: Rng): Question {
  if (rng() < 0.6) {
    const truth = rng() < 0.5;
    const shown = truth ? e.meaning : distractors(e, pool, (x) => x.meaning, 1, rng)[0] ?? e.meaning;
    const isTrue = shown === e.meaning;
    return {
      type: 'tf', entryId: e.id, prompt: `“${e.term}” means “${shown}”.`, sub: e.pinyin,
      options: ['True', 'False'], answer: isTrue ? 0 : 1,
      explain: isTrue ? undefined : `It actually means “${e.meaning}”.`
    };
  }
  const ok = e.register === 'neutral';
  return {
    type: 'tf', entryId: e.id, prompt: `You can say “${e.term}” to your boss or teacher.`, sub: e.pinyin,
    options: ['True', 'False'], answer: ok ? 0 : 1,
    explain: ok ? 'It’s neutral enough for anyone.' : `It’s ${e.register} — keep it for friends.`
  };
}

/** Find the term inside the example and blank out the whole word(s) around it. */
function blank(text: string, term: string, lang: Lang): { before: string; after: string } | null {
  const idx = text.toLowerCase().indexOf(term.toLowerCase());
  if (idx < 0) return null;
  let start = idx;
  let end = idx + term.length;
  if (lang !== 'zh') {
    const word = /[\p{L}\p{N}'’-]/u;
    while (start > 0 && word.test(text[start - 1])) start--;
    while (end < text.length && word.test(text[end])) end++;
  }
  return { before: text.slice(0, start), after: text.slice(end) };
}

export function fill(e: Entry, pool: Entry[], rng: Rng): Question | null {
  const ex = e.examples[0];
  const b = blank(ex.text, e.term, e.lang);
  if (!b) return null;
  const { options, answer } = choices(e.term, distractors(e, pool, (x) => x.term, 3, rng), rng);
  return {
    type: 'fill', entryId: e.id, prompt: 'Complete the message', options, answer,
    chat: { ...b, who: 'friend' }, explain: e.lang === 'en' ? undefined : ex.en
  };
}

export function match(entries: Entry[], rng: Rng, bridgeTo?: Lang): Question {
  const pairs = entries.slice(0, 4).map((e) => {
    const eq = bridgeTo ? e.equivalents[bridgeTo]?.[0] : undefined;
    return { left: e.term, right: eq ?? e.meaning };
  });
  return {
    type: 'match',
    prompt: bridgeTo ? `Match each slang with its ${LANG_NAME[bridgeTo]} equivalent` : 'Match each slang with its meaning',
    sub: bridgeTo ? 'bridge' : undefined,
    pairs: shuffle(pairs, rng)
  };
}

export function tokenize(text: string, lang: Lang): string[] {
  const clean = text.replace(/[。！？!?.…]+$/u, '').trim();
  if (lang === 'zh') {
    const Seg = (Intl as unknown as { Segmenter?: new (l: string, o: object) => { segment: (s: string) => Iterable<{ segment: string; isWordLike?: boolean }> } }).Segmenter;
    if (Seg) {
      const seg = new Seg('zh', { granularity: 'word' });
      return [...seg.segment(clean)].map((s) => s.segment).filter((s) => s.trim());
    }
    return [...clean];
  }
  return clean.split(/\s+/);
}

export function order(e: Entry, rng: Rng): Question | null {
  const ex = e.examples[0];
  const solution = tokenize(ex.text, e.lang);
  if (solution.length < 3 || solution.length > 10) return null;
  let tokens = shuffle(solution, rng);
  if (tokens.join('') === solution.join('')) tokens = [...solution].reverse();
  return {
    type: 'order', entryId: e.id, prompt: 'Put the words in order',
    sub: e.lang === 'en' ? e.meaning : ex.en, tokens, solution
  };
}

export function open(e: Entry): Question {
  return {
    type: 'open', entryId: e.id, prompt: `Explain “${e.term}” in your own words`, sub: e.pinyin, model: e.meaning,
    explain: e.examples[0]?.text
  };
}

export function make(type: QType, e: Entry, pool: Entry[], rng: Rng): Question {
  switch (type) {
    case 'reverse': return reverse(e, pool, rng);
    case 'tf': return tf(e, pool, rng);
    case 'fill': return fill(e, pool, rng) ?? mcq(e, pool, rng);
    case 'order': return order(e, rng) ?? reverse(e, pool, rng);
    case 'open': return open(e);
    default: return mcq(e, pool, rng);
  }
}

const LESSON_PLAN: (QType | 'match' | 'bridge')[] = ['mcq', 'fill', 'reverse', 'match', 'tf', 'order', 'mcq', 'bridge', 'fill', 'open'];

/** 10 mixed questions around a set of focus entries. */
export function buildLesson(focus: Entry[], pool: Entry[], rng: Rng): Question[] {
  const qs: Question[] = [];
  let i = 0;
  for (const step of LESSON_PLAN) {
    if (step === 'match' || step === 'bridge') {
      const set = focus.length >= 4 ? pick(focus, 4, rng) : [...focus, ...pick(pool.filter((p) => !focus.includes(p)), 4 - focus.length, rng)];
      const others = LANGS.filter((l) => l !== set[0].lang);
      qs.push(match(set, rng, step === 'bridge' ? others[Math.floor(rng() * 2)] : undefined));
      continue;
    }
    qs.push(make(step, focus[i % focus.length], pool, rng));
    i++;
  }
  return qs;
}

/** Quick question types for reviews, daily and timed challenges. */
export function buildQuick(entries: Entry[], pool: Entry[], rng: Rng, types: QType[] = ['mcq', 'reverse', 'fill', 'tf']): Question[] {
  return entries.map((e, i) => make(types[(i + Math.floor(rng() * types.length)) % types.length], e, pool, rng));
}
