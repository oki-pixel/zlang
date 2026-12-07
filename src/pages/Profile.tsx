import { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store';
import { LANGS } from '../types';
import { THEME } from '../themes';
import { BADGES, levelOf, liveStreak, masteredCount } from '../engine/progress';
import Mascot from '../components/Mascot';

export default function Profile() {
  const { state, update, reset } = useStore();
  const [confirmReset, setConfirmReset] = useState(false);
  const total = LANGS.reduce((n, l) => n + state.progress[l].xp, 0);
  const set = <K extends keyof typeof state.settings>(k: K, v: (typeof state.settings)[K]) => update((s) => { s.settings[k] = v; });

  return (
    <div className="profile">
      <div className="page-head">
        <div className="mascot-trio" aria-hidden>{LANGS.map((l) => <Mascot key={l} lang={l} size={60} />)}</div>
        <div>
          <label className="sr-only" htmlFor="name">Your name</label>
          <input id="name" className="name-input" value={state.name} placeholder="Your name" maxLength={24} onChange={(e) => update((s) => { s.name = e.target.value; })} />
          <p className="muted">⚡ {total} XP across all languages · {state.badges.length}/{BADGES.length} badges</p>
        </div>
      </div>

      <h2>Your languages</h2>
      <div className="grid-3">
        {LANGS.map((l) => {
          const p = state.progress[l];
          const lv = levelOf(p.xp);
          const acc = p.answered ? Math.round((p.correct / p.answered) * 100) : 0;
          return (
            <div key={l} className="card lang-stat" style={{ borderTop: `6px solid ${THEME[l].primary}` }}>
              <strong>{THEME[l].name}</strong>
              <span>Lv {lv.level} · {lv.cur.name[l]}</span>
              <span className="muted small">⚡ {p.xp} XP · 🔥 {liveStreak(p)} (best {p.bestStreak})</span>
              <span className="muted small">🧠 {masteredCount(p)} mastered · 🎯 {acc}% accuracy</span>
            </div>
          );
        })}
      </div>

      <h2>Badges</h2>
      <div className="badges">
        {BADGES.map((b, i) => {
          const has = state.badges.includes(b.id);
          return (
            <motion.div key={b.id} className={`badge ${has ? 'earned' : ''}`} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: i * 0.03 }} whileHover={has ? { rotate: [0, -8, 8, 0] } : {}}>
              <span className="badge-emoji" aria-hidden>{has ? b.emoji : '🔒'}</span>
              <strong>{b.name}</strong>
              <span className="muted small">{b.desc}</span>
            </motion.div>
          );
        })}
      </div>

      <h2>Settings</h2>
      <div className="card settings">
        <Toggle label="🌶️ Spicy mode" hint="Show rude and vulgar slang (off by default)" on={state.settings.spicy} set={(v) => set('spicy', v)} />
        <Toggle label="🔊 Sound effects" on={state.settings.sound} set={(v) => set('sound', v)} />
        <Toggle label="🀄 Show pinyin" hint="For Chinese terms" on={state.settings.pinyin} set={(v) => set('pinyin', v)} />
        <Toggle label="🐢 Reduce motion" hint="Also follows your device setting" on={state.settings.reducedMotion} set={(v) => set('reducedMotion', v)} />
        <label className="field">✨ AI helper URL (optional)
          <input className="input" placeholder="https://zlang-ai.<you>.workers.dev" value={state.settings.aiUrl} onChange={(e) => set('aiUrl', e.target.value.trim())} />
          <span className="muted small">Paste your Cloudflare Worker URL to turn on AI grading and explanations. See the README.</span>
        </label>
        <div className="row">
          {!confirmReset ? (
            <button className="btn small danger" onClick={() => setConfirmReset(true)}>Reset all progress</button>
          ) : (
            <>
              <span>This deletes everything on this device. Sure?</span>
              <button className="btn small danger" onClick={() => { reset(); setConfirmReset(false); }}>Yes, reset</button>
              <button className="btn small" onClick={() => setConfirmReset(false)}>Cancel</button>
            </>
          )}
        </div>
      </div>
      <p className="footer-note">Zlang v0.1 · Phase 1 MVP · progress is saved on this device only.</p>
    </div>
  );
}

function Toggle({ label, hint, on, set }: { label: string; hint?: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <div className="toggle-row">
      <div><strong>{label}</strong>{hint && <span className="muted small"> — {hint}</span>}</div>
      <button role="switch" aria-checked={on} aria-label={label} className={`switch ${on ? 'on' : ''}`} onClick={() => set(!on)}>
        <motion.span layout className="knob" />
      </button>
    </div>
  );
}
