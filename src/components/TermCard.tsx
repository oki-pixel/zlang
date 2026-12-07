import { useState } from 'react';
import { motion } from 'framer-motion';
import type { Entry, Lang } from '../types';
import { LANGS } from '../types';
import { THEME } from '../themes';
import { canSpeak, speak } from '../services/audio';
import { aiExplain } from '../services/ai';
import { useStore } from '../store';

const FLAG_NAME: Record<Lang, string> = { en: 'EN', fr: 'FR', zh: '中文' };

/** Cringe-o-meter: how safe a term is, by register and freshness. */
export function cringe(e: Entry): { level: number; label: string } {
  const base = { neutral: { level: 1, label: 'Safe anywhere — even with your boss' }, casual: { level: 2, label: 'Perfect with friends' }, 'very informal': { level: 3, label: 'Friends only — never at work' }, vulgar: { level: 4, label: 'Close friends only — handle with care' } }[e.register];
  if (e.freshness === 'dated') return { level: Math.max(base.level, 2), label: `${base.label}. Might make you sound like your parents.` };
  return base;
}

export default function TermCard({ e, compact = false }: { e: Entry; compact?: boolean }) {
  const { state } = useStore();
  const [ai, setAi] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const ex = e.examples[0];
  const cm = cringe(e);
  const others = LANGS.filter((l) => l !== e.lang);

  const explain = async () => {
    setAiLoading(true);
    const r = await aiExplain(state.settings.aiUrl, e);
    setAiLoading(false);
    setAi(r?.text ?? 'The AI helper is not reachable right now.');
  };

  return (
    <motion.article className="term-card" initial={{ opacity: 0, y: 20, rotate: -1 }} animate={{ opacity: 1, y: 0, rotate: 0 }}>
      <header className="term-head">
        <div>
          <h2 className="term">{e.term}</h2>
          {e.pinyin && state.settings.pinyin && <p className="pinyin">{e.pinyin}</p>}
          {e.literal && <p className="literal">lit. {e.literal}</p>}
        </div>
        {canSpeak() && (
          <button className="icon-btn" onClick={() => speak(e.term, e.lang)} aria-label={`Hear “${e.term}”`}>🔊</button>
        )}
      </header>
      <p className="meaning">{e.meaning}</p>

      <div className="chat small">
        <div className="bubble them">
          {ex.text}
          {canSpeak() && <button className="inline-audio" onClick={() => speak(ex.text, e.lang)} aria-label="Hear the example">🔊</button>}
        </div>
        {!compact && <p className="translation">{e.lang === 'en' ? ex.fr : ex.en}</p>}
      </div>

      <div className="cringe" aria-label={`Cringe-o-meter: ${cm.label}`}>
        <span className="cringe-title">Cringe-o-meter</span>
        <div className="cringe-bar">
          {[1, 2, 3, 4].map((i) => <span key={i} className={i <= cm.level ? `on l${cm.level}` : ''} />)}
        </div>
        <span className="cringe-label">{cm.label}</span>
      </div>

      <div className="tags">
        {e.region.map((r) => <span key={r} className="tag">{r}</span>)}
        {e.freshness === 'trending' && <span className="tag hot">🔥 trending</span>}
        {e.freshness === 'dated' && <span className="tag old">👴 your parents say this</span>}
        {e.spicy && <span className="tag spicy">🌶️ spicy</span>}
      </div>

      {!compact && (
        <section className="bridge" aria-label="Same vibe in other languages">
          <h3>Same vibe, 3 languages</h3>
          <div className="bridge-row">
            {others.map((l) => (
              <div key={l} className={`bridge-col l-${l}`} style={{ borderColor: THEME[l].primary }}>
                <span className="bridge-lang" style={{ background: THEME[l].primary }}>{FLAG_NAME[l]}</span>
                <span>{e.equivalents[l]?.join(' · ') ?? '—'}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {e.usageNote && <p className="note">💡 {e.usageNote}</p>}
      {state.settings.aiUrl && !compact && (
        <div className="ai-box">
          {ai ? <p>{ai}</p> : <button className="btn small" onClick={explain} disabled={aiLoading}>{aiLoading ? 'Asking…' : '✨ Explain more'}</button>}
        </div>
      )}
    </motion.article>
  );
}
