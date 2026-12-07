import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Lang, Question } from '../types';
import { useStore } from '../store';
import { DATA, getEntry } from '../data';
import { review } from '../engine/srs';
import { addXp, levelOf, markActive, XP } from '../engine/progress';
import { THEME } from '../themes';
import { canSpeak, sfx, speak } from '../services/audio';
import Mascot, { type MascotState } from './Mascot';
import ChoiceQ from '../exercises/ChoiceQ';
import MatchQ from '../exercises/MatchQ';
import OrderQ from '../exercises/OrderQ';
import OpenQ from '../exercises/OpenQ';
import { celebrate } from './celebrate';
import { go } from '../router';

export interface SessionResult { correct: number; total: number; xp: number; mastered: string[] }

interface Props {
  lang: Lang;
  title: string;
  questions: Question[];
  /** Update the learner's review schedule and XP (off for friends' custom questions only). */
  track?: boolean;
  bonusXp?: number;
  onDone?: (r: SessionResult) => void;
  resultExtra?: (r: SessionResult) => ReactNode;
}

export default function Session({ lang, title, questions, track = true, bonusXp = 0, onDone, resultExtra }: Props) {
  const { state, update } = useStore();
  const [i, setI] = useState(0);
  const [answered, setAnswered] = useState<boolean | null>(null);
  const [combo, setCombo] = useState(0);
  const [score, setScore] = useState({ correct: 0, xp: 0 });
  const [result, setResult] = useState<SessionResult | null>(null);
  const startLevel = useRef(levelOf(state.progress[lang].xp).index);
  const q = questions[i];
  const sound = state.settings.sound;
  const entry = q?.entryId ? getEntry(q.entryId) : undefined;

  const mascot: MascotState = answered === null ? 'idle' : answered ? 'cheer' : 'oops';

  const onAnswer = (ok: boolean) => {
    setAnswered(ok);
    const nextCombo = ok ? combo + 1 : 0;
    setCombo(nextCombo);
    const gained = ok ? XP.correct + (nextCombo >= 3 ? XP.combo : 0) : 0;
    setScore((s) => ({ correct: s.correct + (ok ? 1 : 0), xp: s.xp + gained }));
    update((s) => {
      const p = s.progress[lang];
      p.answered += 1;
      if (ok) p.correct += 1;
      if (track && gained) addXp(s, lang, gained);
      if (track && q.entryId) p.srs[q.entryId] = review(p.srs[q.entryId], ok);
      if (track && q.type === 'match' && q.pairs) {
        for (const pr of q.pairs) {
          const e = DATA[lang].find((x) => x.term === pr.left);
          if (e) p.srs[e.id] = review(p.srs[e.id], ok);
        }
        if (ok && q.sub === 'bridge') p.bridgeMatches += q.pairs.length;
      }
    });
  };

  const next = () => {
    if (i + 1 < questions.length) {
      setI(i + 1);
      setAnswered(null);
      return;
    }
    const total = questions.length;
    const r: SessionResult = { correct: score.correct, total, xp: score.xp + bonusXp, mastered: [] };
    update((s) => {
      if (track && bonusXp) addXp(s, lang, bonusXp);
      markActive(s, lang);
    });
    setResult(r);
    onDone?.(r);
    if (sound) sfx.win();
    if (r.correct / total >= 0.6) celebrate([THEME[lang].primary, THEME[lang].accent, THEME[lang].accent2]);
  };

  // Enter = continue
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Enter' && answered !== null && !result) next(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const levelUp = useMemo(() => result && levelOf(state.progress[lang].xp).index > startLevel.current, [result, state.progress, lang]);
  useEffect(() => { if (levelUp) celebrate(['#FFC83D', '#FF3D9A', '#2D6BFF']); }, [levelUp]);

  if (result) {
    const pct = Math.round((result.correct / result.total) * 100);
    const lv = levelOf(state.progress[lang].xp);
    return (
      <div className="results">
        <Mascot lang={lang} state={pct >= 60 ? 'cheer' : 'oops'} size={130} />
        <h1>{pct >= 90 ? 'Unreal!' : pct >= 60 ? 'Nice one!' : 'Keep going!'}</h1>
        {levelUp && <motion.p className="level-up" initial={{ scale: 0 }} animate={{ scale: 1 }}>⬆️ Level up! You’re now <strong>{lv.cur.name[lang]}</strong></motion.p>}
        <div className="stat-row">
          <div className="stat"><span className="big">{result.correct}/{result.total}</span><span>correct</span></div>
          <div className="stat"><span className="big">{pct}%</span><span>accuracy</span></div>
          <div className="stat"><span className="big">+{result.xp}</span><span>XP</span></div>
        </div>
        {resultExtra?.(result)}
        <div className="row center">
          <button className="btn primary" onClick={() => go('/')}>Back home</button>
          <button className="btn" onClick={() => go('/practice')}>More practice</button>
        </div>
      </div>
    );
  }

  if (!q) return <p className="empty">Nothing to practise here yet.</p>;

  return (
    <div className="session">
      <div className="session-top">
        <button className="icon-btn" onClick={() => go('/')} aria-label="Quit session">✕</button>
        <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={i + (answered !== null ? 1 : 0)} aria-label={title}>
          <motion.div className="progress-fill" animate={{ width: `${((i + (answered !== null ? 1 : 0)) / questions.length) * 100}%` }} />
        </div>
        <AnimatePresence>{combo >= 3 && <motion.span className="combo" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>🔥 x{combo}</motion.span>}</AnimatePresence>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.25 }}>
          {q.type === 'match' ? <MatchQ q={q} onAnswer={onAnswer} sound={sound} />
            : q.type === 'order' ? <OrderQ q={q} lang={lang} onAnswer={onAnswer} sound={sound} />
            : q.type === 'open' ? <OpenQ q={q} aiUrl={state.settings.aiUrl} onAnswer={onAnswer} sound={sound} />
            : <ChoiceQ q={q} onAnswer={onAnswer} sound={sound} />}
        </motion.div>
      </AnimatePresence>

      <div className="session-mascot" aria-hidden><Mascot lang={lang} state={mascot} size={84} /></div>

      <AnimatePresence>
        {answered !== null && (
          <motion.div className={`feedback ${answered ? 'good' : 'bad'}`} initial={{ y: 120 }} animate={{ y: 0 }} exit={{ y: 120 }} role="status" aria-live="polite">
            <div className="feedback-body">
              <strong>{answered ? pickLine(true) : pickLine(false)}</strong>
              {q.explain && q.type !== 'open' && <p>{q.explain}</p>}
              {entry && (
                <p className="fb-entry">
                  <b>{entry.term}</b> — {entry.meaning}
                  {canSpeak() && <button className="inline-audio" onClick={() => speak(entry.examples[0].text, lang)} aria-label="Hear the example">🔊</button>}
                </p>
              )}
            </div>
            <button className="btn primary" onClick={next} autoFocus>Continue ↵</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const GOOD = ['Nailed it!', 'Slay!', 'Big W!', 'Easy!', 'Local behaviour!'];
const BAD = ['Not quite — it’ll come back soon.', 'Close one!', 'We’ll review this one.'];
function pickLine(ok: boolean) {
  const a = ok ? GOOD : BAD;
  return a[Math.floor(Math.random() * a.length)];
}
