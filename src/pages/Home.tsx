import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store';
import { THEME } from '../themes';
import { TOPICS } from '../data';
import Mascot from '../components/Mascot';
import TermCard from '../components/TermCard';
import { slangOfTheDay, topicProgress } from '../engine/select';
import { dueIds } from '../engine/srs';
import { levelOf, liveStreak, streakAtRisk } from '../engine/progress';
import { formatCountdown, msUntilMidnight, today } from '../engine/dates';
import { downloadShareCard } from '../components/ShareCard';
import { go } from '../router';

export function useCountdown() {
  const [ms, setMs] = useState(msUntilMidnight());
  useEffect(() => {
    const t = setInterval(() => setMs(msUntilMidnight()), 1000);
    return () => clearInterval(t);
  }, []);
  return formatCountdown(ms);
}

export default function Home() {
  const { state } = useStore();
  const lang = state.lang;
  const t = THEME[lang];
  const p = state.progress[lang];
  const lv = levelOf(p.xp);
  const due = dueIds(p.srs).length;
  const streak = liveStreak(p);
  const risk = streakAtRisk(p);
  const dailyDone = p.dailyDone === today();
  const countdown = useCountdown();
  const sotd = slangOfTheDay(lang);

  const nextTopic = TOPICS.find((tp) => { const pr = topicProgress(state, lang, tp.id); return pr.seen < pr.total; }) ?? TOPICS[0];

  return (
    <div className="home">
      <section className="hero card">
        <Mascot lang={lang} state={risk ? 'sleepy' : 'idle'} size={110} />
        <div className="hero-text">
          <p className="hello">{risk ? `Your ${streak}-day streak is at risk! One quick activity saves it.` : t.hello}</p>
          <h1 lang={lang}>{state.name ? `${state.name}, ` : ''}<span className="accent">{t.catchphrase}</span></h1>
          {t.catchphraseRoman && <p className="roman">{t.catchphraseRoman}</p>}
          <div className="level">
            <span className="level-name">Lv {lv.level} · {lv.cur.name[lang]}</span>
            <div className="xpbar" role="progressbar" aria-valuenow={Math.round(lv.pct * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to next level">
              <motion.div className="xpbar-fill" initial={{ width: 0 }} animate={{ width: `${lv.pct * 100}%` }} />
            </div>
            <span className="muted small">{lv.next ? `${lv.next.min - p.xp} XP to ${lv.next.name[lang]}` : 'Max level!'}</span>
          </div>
        </div>
      </section>

      <div className="grid-3">
        <motion.button className="card action daily" whileHover={{ y: -4, rotate: -1 }} whileTap={{ scale: 0.97 }} onClick={() => go('/daily')} disabled={dailyDone}>
          <span className="action-emoji">📅</span>
          <strong>Daily challenge</strong>
          <span className="muted">{dailyDone ? `Done! Next in ${countdown}` : '5 questions · 3 min · same for everyone'}</span>
        </motion.button>
        <motion.button className="card action" whileHover={{ y: -4, rotate: 1 }} whileTap={{ scale: 0.97 }} onClick={() => go(`/lesson/${nextTopic.id}`)}>
          <span className="action-emoji">{nextTopic.emoji}</span>
          <strong>Continue: {nextTopic.label.en}</strong>
          <span className="muted">5 new terms + 10 questions</span>
        </motion.button>
        <motion.button className="card action" whileHover={{ y: -4, rotate: -1 }} whileTap={{ scale: 0.97 }} onClick={() => go('/review')} disabled={!due}>
          <span className="action-emoji">🧠</span>
          <strong>Review</strong>
          <span className="muted">{due ? `${due} term${due > 1 ? 's' : ''} due` : 'Nothing due — nice!'}</span>
        </motion.button>
      </div>

      <section>
        <div className="section-head">
          <h2>Slang of the day</h2>
          <button className="btn small" onClick={() => downloadShareCard(sotd)}>📸 Save as image</button>
        </div>
        <TermCard e={sotd} />
      </section>

      <section>
        <h2>Topics</h2>
        <div className="topics">
          {TOPICS.map((tp, i) => {
            const pr = topicProgress(state, lang, tp.id);
            return (
              <motion.a
                key={tp.id}
                href={`#/lesson/${tp.id}`}
                className="topic card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                whileHover={{ y: -4, rotate: i % 2 ? 1.5 : -1.5 }}
              >
                <span className="topic-emoji" aria-hidden>{tp.emoji}</span>
                <span className="topic-name" lang={lang}>{tp.label[lang]}</span>
                <span className="muted small">{pr.seen}/{pr.total} seen</span>
                <span className="mini-bar"><span style={{ width: `${(pr.seen / Math.max(1, pr.total)) * 100}%` }} /></span>
              </motion.a>
            );
          })}
        </div>
      </section>
      <p className="footer-note">🔥 {streak}-day streak · {p.freezes} streak freeze left this week · <a href="#/words">Browse all {lang.toUpperCase()} slang</a></p>
    </div>
  );
}
