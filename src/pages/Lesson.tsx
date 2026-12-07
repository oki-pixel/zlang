import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../store';
import { pool, TOPICS } from '../data';
import { lessonEntries } from '../engine/select';
import { buildLesson } from '../engine/questions';
import { XP } from '../engine/progress';
import TermCard from '../components/TermCard';
import Session from '../components/Session';
import Mascot from '../components/Mascot';
import { go } from '../router';

export default function Lesson({ topic }: { topic: string }) {
  const { state, update } = useStore();
  const lang = state.lang;
  const tp = TOPICS.find((t) => t.id === topic) ?? TOPICS[0];
  const entries = useMemo(() => lessonEntries(state, tp.id), [tp.id, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  const questions = useMemo(() => buildLesson(entries, pool(lang, state.settings.spicy), Math.random), [entries]); // eslint-disable-line react-hooks/exhaustive-deps
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState<'cards' | 'quiz'>('cards');

  if (!entries.length) return <p className="empty">No terms in this topic yet.</p>;

  if (phase === 'quiz')
    return (
      <Session
        lang={lang}
        title={`Lesson: ${tp.label.en}`}
        questions={questions}
        bonusXp={XP.lesson}
        onDone={() => update((s) => { s.progress[lang].lessonsDone += 1; })}
      />
    );

  const e = entries[step];
  return (
    <div className="lesson-cards">
      <div className="session-top">
        <button className="icon-btn" onClick={() => go('/')} aria-label="Quit lesson">✕</button>
        <div className="dots" aria-label={`Card ${step + 1} of ${entries.length}`}>
          {entries.map((_, i) => <span key={i} className={i <= step ? 'on' : ''} />)}
        </div>
      </div>
      <div className="lesson-intro">
        <Mascot lang={lang} state="idle" size={64} />
        <p><strong>{tp.emoji} {tp.label[lang]}</strong> — new term {step + 1} of {entries.length}</p>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={e.id} initial={{ x: 60, opacity: 0, rotate: 3 }} animate={{ x: 0, opacity: 1, rotate: 0 }} exit={{ x: -60, opacity: 0, rotate: -3 }}>
          <TermCard e={e} />
        </motion.div>
      </AnimatePresence>
      <div className="row center">
        {step > 0 && <button className="btn" onClick={() => setStep(step - 1)}>← Back</button>}
        {step < entries.length - 1 ? (
          <button className="btn primary" onClick={() => setStep(step + 1)}>Next term →</button>
        ) : (
          <button className="btn primary big" onClick={() => setPhase('quiz')}>Start practice 🚀</button>
        )}
      </div>
    </div>
  );
}
