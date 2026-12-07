import { useState } from 'react';
import type { Question } from '../types';
import { getEntry } from '../data';
import { aiGrade, fuzzyGrade } from '../services/ai';
import { sfx } from '../services/audio';

/**
 * Open answer. Graded by AI when a Worker URL is set, otherwise by keyword
 * matching. The learner always gets the final say (self-assessment).
 */
export default function OpenQ({ q, aiUrl, onAnswer, sound }: { q: Question; aiUrl: string; onAnswer: (ok: boolean) => void; sound: boolean }) {
  const [text, setText] = useState('');
  const [verdict, setVerdict] = useState<{ ok: boolean; feedback?: string; by: 'ai' | 'auto' } | null>(null);
  const [loading, setLoading] = useState(false);
  const [final, setFinal] = useState<boolean | null>(null);
  const e = q.entryId ? getEntry(q.entryId) : undefined;

  const check = async () => {
    if (!e) return;
    setLoading(true);
    const ai = aiUrl ? await aiGrade(aiUrl, e, text) : null;
    setLoading(false);
    setVerdict(ai ? { ok: ai.correct, feedback: ai.feedback, by: 'ai' } : { ok: fuzzyGrade(e, text), by: 'auto' });
  };

  const decide = (ok: boolean) => {
    setFinal(ok);
    if (sound) (ok ? sfx.correct : sfx.wrong)();
    onAnswer(ok);
  };

  return (
    <div className="exercise">
      <h2 className="q-prompt">{q.prompt}</h2>
      {q.sub && <p className="q-sub">{q.sub}</p>}
      <label className="sr-only" htmlFor="open-answer">Your answer</label>
      <textarea
        id="open-answer"
        className="open-input"
        rows={3}
        placeholder="Type what it means, or use it in a sentence…"
        value={text}
        onChange={(ev) => setText(ev.target.value)}
        disabled={verdict !== null}
      />
      {!verdict && (
        <button className="btn primary" disabled={text.trim().length < 2 || loading} onClick={check}>
          {loading ? 'Checking…' : 'Check'}
        </button>
      )}
      {verdict && (
        <div className="open-verdict">
          <p>
            <strong>{verdict.ok ? 'Looks right!' : 'Not quite.'}</strong> {verdict.feedback}
          </p>
          <p className="model">Model answer: <strong>{q.model}</strong></p>
          {final === null && (
            <div className="row">
              <span className="muted">{verdict.by === 'auto' ? 'Auto-check is approximate — you decide:' : 'Agree?'}</span>
              <button className="btn small good" onClick={() => decide(true)}>I got it</button>
              <button className="btn small" onClick={() => decide(false)}>I missed it</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
