import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import type { Question } from '../types';
import { shuffle } from '../engine/rng';
import { sfx } from '../services/audio';

/** Tap a slang, then tap its match. Works fully with keyboard (Tab + Enter). */
export default function MatchQ({ q, onAnswer, sound }: { q: Question; onAnswer: (ok: boolean) => void; sound: boolean }) {
  const pairs = q.pairs ?? [];
  const rights = useMemo(() => shuffle(pairs.map((p, i) => ({ text: p.right, i }))), [q]);
  const [sel, setSel] = useState<number | null>(null);
  const [done, setDone] = useState<number[]>([]);
  const [bad, setBad] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState(0);

  const tapRight = (i: number) => {
    if (sel === null || done.includes(i)) return;
    if (i === sel) {
      const next = [...done, i];
      setDone(next);
      setSel(null);
      if (sound) sfx.tap();
      if (next.length === pairs.length) {
        const ok = mistakes <= 1;
        if (sound) (ok ? sfx.correct : sfx.wrong)();
        onAnswer(ok);
      }
    } else {
      setBad(i);
      setMistakes((m) => m + 1);
      if (sound) sfx.wrong();
      setTimeout(() => setBad(null), 400);
    }
  };

  return (
    <div className="exercise">
      <h2 className="q-prompt">{q.prompt}</h2>
      <p className="q-sub">Pick a slang on the left, then its match on the right.{mistakes > 0 && ` Mistakes: ${mistakes}`}</p>
      <div className="match-grid">
        <div className="col">
          {pairs.map((p, i) => (
            <motion.button
              key={i}
              className={`tile ${sel === i ? 'selected' : ''} ${done.includes(i) ? 'locked' : ''}`}
              onClick={() => !done.includes(i) && setSel(i)}
              disabled={done.includes(i)}
              aria-pressed={sel === i}
              whileTap={{ scale: 0.95 }}
            >
              {p.left}
            </motion.button>
          ))}
        </div>
        <div className="col">
          {rights.map((r) => (
            <motion.button
              key={r.i}
              className={`tile right ${done.includes(r.i) ? 'locked' : ''} ${bad === r.i ? 'bad' : ''}`}
              onClick={() => tapRight(r.i)}
              disabled={done.includes(r.i)}
              animate={bad === r.i ? { x: [0, -6, 6, 0] } : {}}
              whileTap={{ scale: 0.95 }}
            >
              {r.text}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}
