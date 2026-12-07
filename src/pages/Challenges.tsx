import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../store';
import { pool } from '../data';
import type { Question } from '../types';
import { dailyEntries } from '../engine/select';
import { buildQuick, make } from '../engine/questions';
import { makeRng, pick } from '../engine/rng';
import { addXp, markActive } from '../engine/progress';
import { hashString } from '../engine/rng';
import { today, weekId } from '../engine/dates';
import { THEME } from '../themes';
import Session from '../components/Session';
import Mascot from '../components/Mascot';
import { celebrate } from '../components/celebrate';
import { shareUrl } from '../services/share';
import { sfx } from '../services/audio';
import { useCountdown } from './Home';
import { go } from '../router';

export default function Challenges() {
  const { state, showToast } = useStore();
  const lang = state.lang;
  const p = state.progress[lang];
  const countdown = useCountdown();
  const dailyDone = p.dailyDone === today();

  const battle = async () => {
    const ids = pick(pool(lang, false), 10).map((e) => e.id);
    const url = shareUrl({ v: 1, kind: 'battle', lang, ids, seed: String(Date.now()), by: state.name || 'A friend', title: 'Slang battle' });
    go(url.split('#')[1]);
    showToast({ text: 'Play first, then send the link with your score!' });
  };

  return (
    <div className="challenges">
      <div className="page-head">
        <Mascot lang={lang} state="cheer" size={72} />
        <div><h1>Challenges</h1><p className="muted">Compete with yourself, your friends and the clock.</p></div>
      </div>
      <div className="grid-2">
        <motion.button className="card action daily" whileHover={{ y: -4 }} onClick={() => go('/daily')} disabled={dailyDone}>
          <span className="action-emoji">📅</span>
          <strong>Daily challenge</strong>
          <span className="muted">{dailyDone ? `Completed ✓ — next in ${countdown}` : `Same 5 questions for everyone today · ends in ${countdown}`}</span>
        </motion.button>
        <motion.button className="card action" whileHover={{ y: -4 }} onClick={() => go('/timed')}>
          <span className="action-emoji">⏱️</span>
          <strong>Timed challenge</strong>
          <span className="muted">60 seconds · best: {p.bestTimed}</span>
        </motion.button>
        <motion.button className="card action" whileHover={{ y: -4 }} onClick={battle}>
          <span className="action-emoji">⚔️</span>
          <strong>Battle a friend</strong>
          <span className="muted">Play 10 questions, then send the link — same questions, compare scores</span>
        </motion.button>
        <motion.button className="card action" whileHover={{ y: -4 }} onClick={() => go('/make')}>
          <span className="action-emoji">✍️</span>
          <strong>Create a quiz</strong>
          <span className="muted">Pick terms or write your own questions, share a link</span>
        </motion.button>
      </div>
      <h2>🚧 Coming soon (needs accounts)</h2>
      <div className="soon">
        {['Live 1v1 battles', 'Group challenges', 'Explain to others', 'Discussion threads', 'Language buddies'].map((x) => <span key={x} className="tag soon-tag">{x}</span>)}
      </div>
    </div>
  );
}

export function Daily() {
  const { state, update } = useStore();
  const lang = state.lang;
  const date = today();
  const questions = useMemo(() => {
    const { entries, rng } = dailyEntries(lang, date);
    return buildQuick(entries, pool(lang, false), rng);
  }, [lang, date]);
  if (state.progress[lang].dailyDone === date)
    return <div className="empty"><Mascot lang={lang} state="cheer" size={100} /><p>Today’s challenge is done. Come back tomorrow!</p></div>;
  return (
    <Session
      lang={lang}
      title="Daily challenge"
      questions={questions}
      bonusXp={15}
      onDone={() => update((s) => { s.progress[lang].dailyDone = date; })}
    />
  );
}

export function Timed() {
  const { state, update } = useStore();
  const lang = state.lang;
  const [phase, setPhase] = useState<'ready' | 'play' | 'done'>('ready');
  const [time, setTime] = useState(60);
  const [score, setScore] = useState(0);
  const [miss, setMiss] = useState(0);
  const [q, setQ] = useState<Question | null>(null);
  const [flash, setFlash] = useState<'good' | 'bad' | null>(null);
  const prevBest = useRef(state.progress[lang].bestTimed);
  const list = useMemo(() => pool(lang, state.settings.spicy), [lang, state.settings.spicy]);

  const nextQ = () => {
    const e = list[Math.floor(Math.random() * list.length)];
    const types = ['mcq', 'reverse', 'tf'] as const;
    setQ(make(types[Math.floor(Math.random() * 3)], e, list, Math.random));
  };

  useEffect(() => {
    if (phase !== 'play') return;
    const t = setInterval(() => setTime((x) => x - 1), 1000);
    return () => clearInterval(t);
  }, [phase]);

  useEffect(() => {
    if (phase === 'play' && time <= 0) {
      setPhase('done');
      update((s) => {
        const p = s.progress[lang];
        p.bestTimed = Math.max(p.bestTimed, score);
        addXp(s, lang, score * 5);
        markActive(s, lang);
      });
      if (score > prevBest.current) celebrate([THEME[lang].primary, THEME[lang].accent]);
    }
  }, [time, phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const answer = (i: number) => {
    if (!q) return;
    const ok = i === q.answer;
    setFlash(ok ? 'good' : 'bad');
    if (state.settings.sound) (ok ? sfx.correct : sfx.wrong)();
    if (ok) setScore((s) => s + 1); else setMiss((m) => m + 1);
    setTimeout(() => setFlash(null), 200);
    nextQ();
  };

  if (phase === 'ready')
    return (
      <div className="empty">
        <Mascot lang={lang} state="idle" size={110} />
        <h1>60-second challenge</h1>
        <p>Answer as many as you can. Personal best: <strong>{state.progress[lang].bestTimed}</strong></p>
        <button className="btn primary big" onClick={() => { nextQ(); setPhase('play'); }}>Start ⏱️</button>
      </div>
    );
  if (phase === 'done')
    return (
      <div className="results">
        <Mascot lang={lang} state={score > prevBest.current ? 'cheer' : 'idle'} size={120} />
        <h1>{score > prevBest.current ? 'New personal best!' : 'Time’s up!'}</h1>
        <div className="stat-row">
          <div className="stat"><span className="big">{score}</span><span>correct</span></div>
          <div className="stat"><span className="big">{miss}</span><span>missed</span></div>
          <div className="stat"><span className="big">+{score * 5}</span><span>XP</span></div>
        </div>
        <div className="row center">
          <button className="btn primary" onClick={() => { setScore(0); setMiss(0); setTime(60); prevBest.current = Math.max(prevBest.current, score); setPhase('ready'); }}>Again</button>
          <button className="btn" onClick={() => go('/')}>Home</button>
        </div>
      </div>
    );
  return (
    <div className={`timed ${flash ?? ''}`}>
      <div className="timed-top">
        <span className={`timer ${time <= 10 ? 'low' : ''}`} aria-live="off">⏱️ {time}s</span>
        <span className="chip-stat">✓ {score}</span>
      </div>
      <AnimatePresence mode="wait">
        {q && (
          <motion.div key={q.prompt + q.options?.join()} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }} className="exercise">
            <h2 className="q-prompt">{q.prompt}</h2>
            {q.sub && <p className="q-sub">{q.sub}</p>}
            <div className={`options ${q.type === 'tf' ? 'two' : ''}`}>
              {q.options?.map((o, i) => <button key={i} className="option" onClick={() => answer(i)}><span className="key">{i + 1}</span>{o}</button>)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------- Leaderboard ----------
const BOTS = ['Mia', 'Leo', 'Chloé', 'Kenji', 'Amara', 'Lucas', 'Wei', 'Sofia', 'Noah', 'Inès', 'Yuna', 'Omar', 'Lin', 'Jade'];

/** Weekly XP for bot players: deterministic per week, grows through the week. */
function botBoard(lang: string) {
  const w = weekId();
  const dayOfWeek = ((new Date().getDay() + 6) % 7) + 1;
  return BOTS.map((name) => {
    const r = makeRng(`${w}:${lang}:${name}`);
    const pace = 15 + Math.floor(r() * 90);
    return { name, xp: Math.round(pace * dayOfWeek * (0.6 + r() * 0.6)), bot: true, avatar: (hashString(name) % 6) };
  });
}

export function Ranks() {
  const { state } = useStore();
  const lang = state.lang;
  const p = state.progress[lang];
  const board = [...botBoard(lang), { name: state.name || 'You', xp: p.weekId === weekId() ? p.weekXp : 0, bot: false, avatar: -1 }]
    .sort((a, b) => b.xp - a.xp);
  const me = board.findIndex((r) => !r.bot);
  const avatars = ['🦊', '🐦', '🥟', '🐼', '🐸', '🦄'];
  return (
    <div className="ranks">
      <div className="page-head">
        <Mascot lang={lang} state="cheer" size={72} />
        <div>
          <h1>Weekly league · {THEME[lang].name}</h1>
          <p className="muted">You’re <strong>#{me + 1}</strong> this week. Resets every Monday.</p>
        </div>
      </div>
      <p className="notice">Practice league: the other players are bots until accounts launch.</p>
      <ol className="board">
        {board.map((r, i) => (
          <motion.li key={r.name + i} className={`board-row ${r.bot ? '' : 'me'}`} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}>
            <span className="rank">{i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</span>
            <span className="avatar" aria-hidden>{r.bot ? avatars[r.avatar] : '⭐'}</span>
            <span className="board-name">{r.name}{r.bot && <span className="bot-tag">bot</span>}</span>
            <span className="board-xp">{r.xp} XP</span>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

