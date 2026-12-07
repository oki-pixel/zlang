import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Lang, Question } from '../types';
import { sfx } from '../services/audio';

/** Build the sentence by tapping words (tap-based instead of drag, so it works on keyboard and touch). */
export default function OrderQ({ q, lang, onAnswer, sound }: { q: Question; lang: Lang; onAnswer: (ok: boolean) => void; sound: boolean }) {
  const tokens = q.tokens ?? [];
  const [line, setLine] = useState<number[]>([]);
  const [checked, setChecked] = useState<boolean | null>(null);
  const joiner = lang === 'zh' ? '' : ' ';

  const check = () => {
    const built = line.map((i) => tokens[i]).join(joiner);
    const ok = built === (q.solution ?? []).join(joiner);
    setChecked(ok);
    if (sound) (ok ? sfx.correct : sfx.wrong)();
    onAnswer(ok);
  };

  return (
    <div className="exercise">
      <h2 className="q-prompt">{q.prompt}</h2>
      {q.sub && <p className="q-sub">Meaning: “{q.sub}”</p>}
      <div className={`order-line ${checked === true ? 'ok' : checked === false ? 'ko' : ''}`} aria-label="Your sentence">
        <AnimatePresence>
          {line.map((ti, pos) => (
            <motion.button
              layout
              key={ti}
              className="chip"
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
              disabled={checked !== null}
              onClick={() => setLine(line.filter((_, p) => p !== pos))}
              aria-label={`Remove ${tokens[ti]}`}
            >
              {tokens[ti]}
            </motion.button>
          ))}
        </AnimatePresence>
        {!line.length && <span className="placeholder">Tap the words below</span>}
      </div>
      <div className="bank">
        {tokens.map((t, i) => (
          <motion.button
            layout
            key={i}
            className={`chip ${line.includes(i) ? 'used' : ''}`}
            disabled={line.includes(i) || checked !== null}
            onClick={() => { setLine([...line, i]); if (sound) sfx.tap(); }}
            whileTap={{ scale: 0.92 }}
          >
            {t}
          </motion.button>
        ))}
      </div>
      {checked === null ? (
        <button className="btn primary" disabled={line.length !== tokens.length} onClick={check}>Check</button>
      ) : (
        !checked && <p className="solution">Correct order: <strong>{(q.solution ?? []).join(joiner)}</strong></p>
      )}
    </div>
  );
}
