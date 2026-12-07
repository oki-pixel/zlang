import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../store';
import { DATA, getEntry, pool } from '../data';
import type { Entry, Question } from '../types';
import { THEME } from '../themes';
import { buildQuick } from '../engine/questions';
import { makeRng } from '../engine/rng';
import { decodeShare, shareUrl, copyOrShare, type SharePayload } from '../services/share';
import Session, { type SessionResult } from '../components/Session';
import Mascot from '../components/Mascot';
import { go } from '../router';

interface Custom { q: string; options: string[]; answer: number }

export function MakeQuiz() {
  const { state, update, showToast } = useStore();
  const lang = state.lang;
  const [title, setTitle] = useState('');
  const [ids, setIds] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [custom, setCustom] = useState<Custom[]>([]);
  const [link, setLink] = useState('');
  const list = DATA[lang].filter((e) => !e.spicy && `${e.term} ${e.meaning}`.toLowerCase().includes(search.toLowerCase()));

  const toggle = (id: string) => setIds(ids.includes(id) ? ids.filter((x) => x !== id) : ids.length < 10 ? [...ids, id] : ids);
  const validCustom = custom.filter((c) => c.q.trim() && c.options.every((o) => o.trim()));

  const create = async () => {
    const url = shareUrl({ v: 1, kind: 'quiz', lang, ids, seed: String(Date.now()), title: title || 'My slang quiz', by: state.name || 'A friend', custom: validCustom });
    setLink(url);
    update((s) => { s.quizzesMade += 1; });
    const r = await copyOrShare(url, `Try my Zlang quiz: ${title || 'My slang quiz'}`);
    if (r === 'copied') showToast({ text: 'Link copied — send it to your friends!' });
  };

  return (
    <div className="make">
      <h1>✍️ Create a quiz</h1>
      <p className="muted">Pick up to 10 {THEME[lang].name} terms and/or write your own questions. Everything is stored in the link — no account needed.</p>
      <label className="field">Quiz title
        <input className="input" value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Can you survive a Paris party?" />
      </label>

      <h2>Terms ({ids.length}/10)</h2>
      <label className="sr-only" htmlFor="term-search">Search terms</label>
      <input id="term-search" className="input" placeholder="Search…" value={search} onChange={(e) => setSearch(e.target.value)} />
      <div className="pick-list">
        {list.map((e) => (
          <label key={e.id} className={`pick ${ids.includes(e.id) ? 'on' : ''}`}>
            <input type="checkbox" checked={ids.includes(e.id)} onChange={() => toggle(e.id)} />
            <strong lang={lang}>{e.term}</strong> <span className="muted small">{e.meaning}</span>
          </label>
        ))}
      </div>

      <h2>Your own questions</h2>
      {custom.map((c, i) => (
        <fieldset key={i} className="custom-q card">
          <legend>Question {i + 1}</legend>
          <input className="input" placeholder="Question" value={c.q} onChange={(e) => setCustom(custom.map((x, j) => (j === i ? { ...x, q: e.target.value } : x)))} />
          {c.options.map((o, k) => (
            <div key={k} className="row">
              <input type="radio" name={`ans-${i}`} checked={c.answer === k} onChange={() => setCustom(custom.map((x, j) => (j === i ? { ...x, answer: k } : x)))} aria-label={`Option ${k + 1} is correct`} />
              <input className="input" placeholder={`Option ${k + 1}${k === c.answer ? ' (correct)' : ''}`} value={o} onChange={(e) => setCustom(custom.map((x, j) => (j === i ? { ...x, options: x.options.map((y, m) => (m === k ? e.target.value : y)) } : x)))} />
            </div>
          ))}
          <button className="link-btn" onClick={() => setCustom(custom.filter((_, j) => j !== i))}>Remove</button>
        </fieldset>
      ))}
      {custom.length < 5 && <button className="btn small" onClick={() => setCustom([...custom, { q: '', options: ['', '', '', ''], answer: 0 }])}>+ Add a question</button>}

      <div className="row center">
        <button className="btn primary big" disabled={!ids.length && !validCustom.length} onClick={create}>Create & share link 🔗</button>
      </div>
      {link && (
        <div className="card share-box">
          <p>Your quiz link:</p>
          <input className="input" readOnly value={link} onFocus={(e) => e.target.select()} aria-label="Quiz link" />
          <div className="row">
            <button className="btn small" onClick={() => copyOrShare(link, 'Zlang quiz')}>Copy / share again</button>
            <a className="btn small" href={link}>Try it yourself</a>
          </div>
        </div>
      )}
    </div>
  );
}

export function Play({ data }: { data: string }) {
  const { state, update, showToast } = useStore();
  const payload = useMemo(() => decodeShare(data), [data]);
  const [started, setStarted] = useState(false);
  const [result, setResult] = useState<SessionResult | null>(null);

  const questions = useMemo(() => {
    if (!payload) return [];
    const rng = makeRng(payload.seed);
    const entries = payload.ids.map(getEntry).filter((e): e is Entry => !!e);
    const qs: Question[] = buildQuick(entries, pool(payload.lang, false), rng);
    for (const c of payload.custom ?? []) qs.push({ type: 'custom', prompt: c.q, options: c.options, answer: c.answer });
    return qs;
  }, [payload]);

  // Show the quiz in its language's theme before the friend starts.
  useEffect(() => {
    if (payload && state.lang !== payload.lang) update((s) => { s.lang = payload.lang; });
  }, [payload]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!payload) return <div className="empty"><p>This link looks broken. Ask your friend to send it again.</p><button className="btn" onClick={() => go('/')}>Home</button></div>;

  const lang = payload.lang;
  const challengeBack = async (r: SessionResult) => {
    const back: SharePayload = { ...payload, kind: 'battle', by: state.name || 'Your friend', score: r.correct, total: r.total };
    const res = await copyOrShare(shareUrl(back), `I scored ${r.correct}/${r.total} on Zlang. Beat me!`);
    if (res === 'copied') showToast({ text: 'Battle link copied — send it!' });
  };

  if (!started)
    return (
      <div className="empty play-intro">
        <Mascot lang={lang} state="cheer" size={120} />
        <p className="muted">{payload.kind === 'battle' ? '⚔️ Slang battle' : '✍️ Friend’s quiz'} · {THEME[lang].name}</p>
        <h1>{payload.title ?? 'Slang quiz'}</h1>
        <p>From <strong>{payload.by ?? 'a friend'}</strong> · {questions.length} questions</p>
        {payload.score !== undefined && <p className="beat">They scored <strong>{payload.score}/{payload.total}</strong>. Can you beat it?</p>}
        <button className="btn primary big" onClick={() => setStarted(true)}>Let’s go!</button>
      </div>
    );

  return (
    <Session
      lang={lang}
      title={payload.title ?? 'Quiz'}
      questions={questions}
      onDone={setResult}
      resultExtra={(r) => (
        <div className="card battle-box">
          {payload.score !== undefined && (
            <p className="battle-verdict">
              You {r.correct}/{r.total} vs {payload.by} {payload.score}/{payload.total} —{' '}
              <strong>{r.correct > payload.score ? 'You win! 🏆' : r.correct === payload.score ? 'It’s a tie! 🤝' : `${payload.by} wins this time 😤`}</strong>
            </p>
          )}
          <button className="btn primary" onClick={() => challengeBack(result ?? r)}>⚔️ Send my score as a challenge</button>
        </div>
      )}
    />
  );
}
