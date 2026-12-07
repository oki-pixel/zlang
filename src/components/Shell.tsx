import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../store';
import { LANGS } from '../types';
import { THEME } from '../themes';
import Logo from './Logo';
import Mascot from './Mascot';
import { liveStreak } from '../engine/progress';
import { sfx } from '../services/audio';

const TABS = [
  { path: '', icon: '🏠', label: 'Learn' },
  { path: 'practice', icon: '🎯', label: 'Practice' },
  { path: 'challenges', icon: '⚔️', label: 'Challenges' },
  { path: 'ranks', icon: '🏆', label: 'Ranks' },
  { path: 'profile', icon: '😎', label: 'Profile' }
];

export function LangSwitch() {
  const { state, switchLang } = useStore();
  return (
    <div className="lang-switch" role="radiogroup" aria-label="Language you are learning">
      {LANGS.map((l) => (
        <button
          key={l}
          role="radio"
          aria-checked={state.lang === l}
          className={state.lang === l ? 'active' : ''}
          onClick={() => { if (state.settings.sound) sfx.zap(); switchLang(l); }}
          lang={l}
        >
          {state.lang === l && <motion.span layoutId="lang-pill" className="pill-bg" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />}
          <span className="pill-text">{THEME[l].label}</span>
        </button>
      ))}
    </div>
  );
}

export function Wipe() {
  const { wipe } = useStore();
  return (
    <AnimatePresence>
      {wipe && (
        <motion.div
          className="wipe"
          style={{ background: THEME[wipe].primary }}
          initial={{ clipPath: 'circle(0% at 50% 0%)' }}
          animate={{ clipPath: 'circle(150% at 50% 0%)' }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: 'easeInOut' }}
          aria-hidden
        >
          <motion.div initial={{ y: 80, scale: 0.5 }} animate={{ y: [80, -30, 0], scale: 1 }} transition={{ duration: 0.5 }}>
            <Mascot lang={wipe} state="cheer" size={140} />
          </motion.div>
          <motion.p className="wipe-text" initial={{ opacity: 0 }} animate={{ opacity: 1 }} lang={wipe}>{THEME[wipe].catchphrase}</motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Toast() {
  const { toast } = useStore();
  return (
    <AnimatePresence>
      {toast && (
        <motion.div className="toast" role="status" initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -80, opacity: 0 }}>
          {toast.badge ? (
            <>
              <motion.span className="toast-emoji" animate={{ rotate: [0, -15, 15, 0], scale: [1, 1.4, 1] }}>{toast.badge.emoji}</motion.span>
              <span><strong>Badge unlocked: {toast.badge.name}</strong><br />{toast.badge.desc}</span>
            </>
          ) : <span>{toast.text}</span>}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function Shell({ route, children }: { route: string; children: ReactNode }) {
  const { state } = useStore();
  const p = state.progress[state.lang];
  const streak = liveStreak(p);
  return (
    <div className="app">
      <a className="skip" href="#main">Skip to content</a>
      <header className="topbar">
        <a href="#/" className="brand" aria-label="Zlang home"><Logo zapKey={state.lang} /></a>
        <LangSwitch />
        <div className="chips">
          <span className="chip-stat" title="Day streak" aria-label={`${streak} day streak`}>🔥 {streak}</span>
          <span className="chip-stat" title="XP" aria-label={`${p.xp} XP`}>⚡ {p.xp}</span>
        </div>
      </header>
      <nav className="nav" aria-label="Main">
        {TABS.map((t) => (
          <a key={t.path} href={`#/${t.path}`} className={route === t.path ? 'active' : ''} aria-current={route === t.path ? 'page' : undefined}>
            <span className="nav-icon" aria-hidden>{t.icon}</span>
            <span className="nav-label">{t.label}</span>
          </a>
        ))}
      </nav>
      <main id="main" className="main">
        <AnimatePresence mode="wait">
          <motion.div key={route + state.lang} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.22 }}>
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
      <Wipe />
      <Toast />
    </div>
  );
}
