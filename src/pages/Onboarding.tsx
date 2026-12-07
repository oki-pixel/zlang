import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../store';
import { LANGS, type Lang } from '../types';
import { THEME } from '../themes';
import { DATA } from '../data';
import { mcq } from '../engine/questions';
import { pick } from '../engine/rng';
import Mascot from '../components/Mascot';
import Logo from '../components/Logo';
import { LangSwitch, Wipe } from '../components/Shell';

const GOALS = [
  { id: 'friends', emoji: '🫶', label: 'Make friends' },
  { id: 'travel', emoji: '✈️', label: 'Travel & exchange' },
  { id: 'social', emoji: '📱', label: 'Understand social media' },
  { id: 'work', emoji: '💼', label: 'Fit in at work or uni' }
];
const LEVELS = [
  { d: 1, label: 'Total newbie', desc: 'I know the textbook basics' },
  { d: 2, label: 'Getting there', desc: 'I can chat but slang loses me' },
  { d: 3, label: 'Pretty confident', desc: 'I want the latest stuff' }
];

export default function Onboarding() {
  const { state, update, switchLang } = useStore();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('friends');
  const [level, setLevel] = useState(1);
  const [qi, setQi] = useState(0);
  const [right, setRight] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [phrase, setPhrase] = useState(0);
  const lang = state.lang;

  useEffect(() => {
    const t = setInterval(() => setPhrase((p) => (p + 1) % 3), 2200);
    return () => clearInterval(t);
  }, []);

  const placement = useMemo(() => {
    const all = DATA[lang].filter((e) => !e.spicy);
    return [1, 2, 3].map((d) => mcq(pick(all.filter((e) => e.difficulty === d), 1)[0], all, Math.random));
  }, [lang]);

  const finish = (score: number) => {
    const start = Math.min(4, Math.max(1, level + (score === 3 ? 1 : score === 0 ? -1 : 0)));
    update((s) => {
      s.onboarded = true;
      s.name = name.trim();
      s.goal = goal;
      s.progress[s.lang].startDifficulty = start;
    });
  };

  const answer = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    const ok = i === placement[qi].answer;
    const total = right + (ok ? 1 : 0);
    setRight(total);
    setTimeout(() => {
      setPicked(null);
      if (qi < 2) setQi(qi + 1);
      else finish(total);
    }, 700);
  };

  const pl: Lang = LANGS[phrase];
  const steps = [
    <div key="0" className="ob-step center">
      <div className="mascot-trio">{LANGS.map((l, i) => <motion.div key={l} initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 * i }}><Mascot lang={l} state={l === pl ? 'cheer' : 'idle'} size={90} /></motion.div>)}</div>
      <div className="ob-logo"><Logo /></div>
      <AnimatePresence mode="wait">
        <motion.p key={pl} className="ob-phrase" lang={pl} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }}>{THEME[pl].catchphrase}</motion.p>
      </AnimatePresence>
      <p className="muted">Learn the slang people actually use in English, French and Chinese.</p>
      <button className="btn primary big" onClick={() => setStep(1)}>Get started</button>
    </div>,
    <div key="1" className="ob-step">
      <Mascot lang={lang} size={90} />
      <h2>What should we call you?</h2>
      <label className="sr-only" htmlFor="ob-name">Your name</label>
      <input id="ob-name" className="input big" autoFocus value={name} maxLength={24} placeholder="Your name or nickname" onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && setStep(2)} />
      <button className="btn primary" onClick={() => setStep(2)}>{name.trim() ? 'Next' : 'Skip'}</button>
    </div>,
    <div key="2" className="ob-step">
      <Mascot lang={lang} state="cheer" size={110} />
      <h2>Which slang do you want first?</h2>
      <p className="muted">You can switch anytime — each language has its own world.</p>
      <div className="ob-langs">
        {LANGS.map((l) => (
          <button key={l} className={`ob-lang ${lang === l ? 'on' : ''}`} style={{ background: THEME[l].primary }} onClick={() => switchLang(l)} aria-pressed={lang === l}>
            <strong>{THEME[l].name}</strong>
            <span>with {THEME[l].mascot}</span>
          </button>
        ))}
      </div>
      <button className="btn primary" onClick={() => setStep(3)}>Next</button>
    </div>,
    <div key="3" className="ob-step">
      <h2>Why are you learning?</h2>
      <div className="grid-2">
        {GOALS.map((g) => (
          <button key={g.id} className={`card choice ${goal === g.id ? 'on' : ''}`} onClick={() => setGoal(g.id)} aria-pressed={goal === g.id}>
            <span className="action-emoji">{g.emoji}</span>{g.label}
          </button>
        ))}
      </div>
      <button className="btn primary" onClick={() => setStep(4)}>Next</button>
    </div>,
    <div key="4" className="ob-step">
      <h2>How’s your {THEME[lang].name}?</h2>
      <div className="stack">
        {LEVELS.map((l) => (
          <button key={l.d} className={`card choice ${level === l.d ? 'on' : ''}`} onClick={() => setLevel(l.d)} aria-pressed={level === l.d}>
            <strong>{l.label}</strong><span className="muted">{l.desc}</span>
          </button>
        ))}
      </div>
      <button className="btn primary" onClick={() => setStep(5)}>Quick 3-question check →</button>
    </div>,
    <div key="5" className="ob-step">
      <Mascot lang={lang} state={picked === null ? 'thinking' : picked === placement[qi].answer ? 'cheer' : 'oops'} size={90} />
      <p className="muted">Placement {qi + 1}/3</p>
      <h2>{placement[qi].prompt}</h2>
      {placement[qi].sub && <p className="q-sub">{placement[qi].sub}</p>}
      <div className="options">
        {placement[qi].options!.map((o, i) => (
          <button key={i} className={`option ${picked === null ? '' : i === placement[qi].answer ? 'right' : i === picked ? 'wrong' : 'dim'}`} onClick={() => answer(i)}>{o}</button>
        ))}
      </div>
      <button className="link-btn" onClick={() => finish(1)}>Skip the check</button>
    </div>
  ];

  return (
    <div className="onboarding">
      {step >= 2 && <div className="ob-top"><LangSwitch /></div>}
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -50, opacity: 0 }}>
          {steps[step]}
        </motion.div>
      </AnimatePresence>
      {step > 0 && <div className="ob-dots">{[1, 2, 3, 4, 5].map((i) => <span key={i} className={i <= step ? 'on' : ''} />)}</div>}
      <Wipe />
    </div>
  );
}
