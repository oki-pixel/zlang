import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import type { Question } from '../types';
import { sfx } from '../services/audio';

export default function ChoiceQ({ q, onAnswer, sound }: { q: Question; onAnswer: (ok: boolean) => void; sound: boolean }) {
  const [picked, setPicked] = useState<number | null>(null);

  const choose = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    const ok = i === q.answer;
    if (sound) (ok ? sfx.correct : sfx.wrong)();
    onAnswer(ok);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= (q.options?.length ?? 0)) choose(n - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="exercise">
      <h2 className="q-prompt">{q.prompt}</h2>
      {q.sub && q.type !== 'fill' && <p className="q-sub">{q.sub}</p>}
      {q.chat && (
        <div className="chat" aria-label="Text message">
          <div className="bubble them">
            {q.chat.before}
            <span className="blank">{picked !== null && q.options ? q.options[q.answer!] : '_____'}</span>
            {q.chat.after}
          </div>
        </div>
      )}
      <div className={`options ${q.type === 'tf' ? 'two' : ''}`} role="group" aria-label="Answer options">
        {q.options?.map((o, i) => {
          const state = picked === null ? '' : i === q.answer ? 'right' : i === picked ? 'wrong' : 'dim';
          return (
            <motion.button
              key={i}
              className={`option ${state}`}
              onClick={() => choose(i)}
              disabled={picked !== null}
              whileTap={{ scale: 0.96 }}
              animate={state === 'wrong' ? { x: [0, -6, 6, -3, 3, 0] } : state === 'right' ? { scale: [1, 1.05, 1] } : {}}
              aria-label={`${i + 1}. ${o}${state === 'right' ? ' (correct answer)' : state === 'wrong' ? ' (your answer, wrong)' : ''}`}
            >
              <span className="key" aria-hidden>{i + 1}</span>
              <span>{o}</span>
              {state === 'right' && <span className="mark" aria-hidden>✓</span>}
              {state === 'wrong' && <span className="mark" aria-hidden>✗</span>}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
