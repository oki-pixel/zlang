import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store';
import { DATA, getEntry, pool, SCENES, TOPICS } from '../data';
import { LANGS, type Entry, type Question } from '../types';
import { dueIds } from '../engine/srs';
import { buildQuick, match } from '../engine/questions';
import { pick } from '../engine/rng';
import Session from '../components/Session';
import TermCard from '../components/TermCard';
import Mascot from '../components/Mascot';
import { go } from '../router';

export default function Practice() {
  const { state } = useStore();
  const lang = state.lang;
  const due = dueIds(state.progress[lang].srs).length;
  const scenes = SCENES.filter((s) => s.lang === lang);
  const items = [
    { href: '#/review', emoji: '🧠', title: 'Review', desc: due ? `${due} terms due — spaced repetition` : 'Practise your weakest terms' },
    { href: '#/match', emoji: '🌉', title: 'Bridge match', desc: 'Match slang across all 3 languages' },
    { href: '#/timed', emoji: '⏱️', title: 'Timed challenge', desc: 'As many as you can in 60 seconds' },
    { href: '#/words', emoji: '📖', title: 'All slang', desc: `Browse ${pool(lang, state.settings.spicy).length} terms` }
  ];
  return (
    <div className="practice">
      <div className="page-head">
        <Mascot lang={lang} state="thinking" size={72} />
        <div><h1>Practice</h1><p className="muted">Pick a mode. Every answer updates your review schedule.</p></div>
      </div>
      <div className="grid-2">
        {items.map((it, i) => (
          <motion.a key={it.href} href={it.href} className="card action" whileHover={{ y: -4, rotate: i % 2 ? 1 : -1 }}>
            <span className="action-emoji">{it.emoji}</span>
            <strong>{it.title}</strong>
            <span className="muted">{it.desc}</span>
          </motion.a>
        ))}
      </div>
      <h2>🎬 Real-life scenes</h2>
      <div className="grid-2">
        {scenes.map((s) => (
          <a key={s.id} href={`#/scene/${s.id}`} className="card scene-card">
            <strong lang={lang}>{s.title}</strong>
            <span className="muted" lang={lang}>{s.setting}</span>
          </a>
        ))}
      </div>
      <h2>🚧 Coming soon</h2>
      <div className="soon">
        {['Sort by register', 'Word association', 'Chat simulator', 'Slang mind map', 'Label the scene', 'Personal notebook'].map((x) => (
          <span key={x} className="tag soon-tag">{x}</span>
        ))}
      </div>
    </div>
  );
}

export function Review() {
  const { state } = useStore();
  const lang = state.lang;
  const questions = useMemo(() => {
    const srs = state.progress[lang].srs;
    let ids = dueIds(srs).slice(0, 12);
    if (!ids.length) ids = Object.entries(srs).sort((a, b) => b[1].wrong - a[1].wrong || a[1].reps - b[1].reps).slice(0, 8).map(([id]) => id);
    const entries = ids.map(getEntry).filter((e): e is Entry => !!e && (state.settings.spicy || !e.spicy));
    return buildQuick(entries, pool(lang, state.settings.spicy), Math.random, ['mcq', 'reverse', 'fill', 'order', 'tf']);
  }, [lang]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!questions.length)
    return (
      <div className="empty">
        <Mascot lang={lang} state="thinking" size={100} />
        <p>Nothing to review yet — finish a lesson first.</p>
        <button className="btn primary" onClick={() => go('/')}>Go to lessons</button>
      </div>
    );
  return <Session lang={lang} title="Review" questions={questions} />;
}

export function MatchGame() {
  const { state } = useStore();
  const lang = state.lang;
  const questions = useMemo(() => {
    const p = pool(lang, state.settings.spicy);
    const seen = p.filter((e) => state.progress[lang].srs[e.id]);
    const base = seen.length >= 8 ? seen : p;
    const others = LANGS.filter((l) => l !== lang);
    return [0, 1, 2, 3].map((i) => match(pick(base, 4), Math.random, i === 0 ? undefined : others[i % 2]));
  }, [lang]); // eslint-disable-line react-hooks/exhaustive-deps
  return <Session lang={lang} title="Bridge match" questions={questions} />;
}

export function ScenePage({ id }: { id: string }) {
  const { state, update } = useStore();
  const scene = SCENES.find((s) => s.id === id);
  const [started, setStarted] = useState(false);
  const [showTr, setShowTr] = useState<number[]>([]);
  if (!scene) return <p className="empty">Scene not found.</p>;
  const lang = scene.lang;
  if (started) {
    const qs: Question[] = scene.questions.map((q) => ({ type: 'custom', prompt: q.q, options: q.options, answer: q.answer, explain: q.explain }));
    return (
      <Session
        lang={lang}
        title={scene.title}
        questions={qs}
        onDone={(r) => { if (r.correct === r.total) update((s) => { s.progress[lang].perfectScenes += 1; }); }}
      />
    );
  }
  return (
    <div className="scene">
      <h1 lang={lang}>🎬 {scene.title}</h1>
      <p className="muted" lang={lang}>{scene.setting}</p>
      <div className="chat phone">
        {scene.lines.map((l, i) => (
          <motion.div key={i} className="msg" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.5 }}>
            <span className="who">{l.who}</span>
            <div className="bubble them" lang={lang}>{l.text}</div>
            <button className="link-btn" onClick={() => setShowTr(showTr.includes(i) ? showTr.filter((x) => x !== i) : [...showTr, i])}>
              {showTr.includes(i) ? l.tr : 'Show translation'}
            </button>
          </motion.div>
        ))}
      </div>
      <button className="btn primary big" onClick={() => setStarted(true)}>Answer {scene.questions.length} questions →</button>
      <p className="muted small">Tip: try without translations first. {state.settings.sound ? '' : '(Sound is off.)'}</p>
    </div>
  );
}

export function Words() {
  const { state } = useStore();
  const lang = state.lang;
  const [q, setQ] = useState('');
  const [topic, setTopic] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const list = DATA[lang].filter((e) => (state.settings.spicy || !e.spicy) && (!topic || e.topic.includes(topic)) && (!q || `${e.term} ${e.meaning} ${e.pinyin ?? ''}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <div className="words">
      <h1>All slang</h1>
      <div className="row wrap">
        <label className="sr-only" htmlFor="search">Search</label>
        <input id="search" className="input" placeholder="Search a term or meaning…" value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="sr-only" htmlFor="topic">Topic</label>
        <select id="topic" className="input" value={topic} onChange={(e) => setTopic(e.target.value)}>
          <option value="">All topics</option>
          {TOPICS.map((t) => <option key={t.id} value={t.id}>{t.emoji} {t.label.en}</option>)}
        </select>
      </div>
      <p className="muted small">{list.length} terms</p>
      <ul className="word-list">
        {list.map((e) => (
          <li key={e.id}>
            <button className="word-row" onClick={() => setOpen(open === e.id ? null : e.id)} aria-expanded={open === e.id}>
              <strong lang={lang}>{e.term}</strong>
              <span className="muted">{e.meaning}</span>
              {state.progress[lang].srs[e.id] && <span className="tag">seen</span>}
            </button>
            {open === e.id && <TermCard e={e} />}
          </li>
        ))}
      </ul>
    </div>
  );
}
