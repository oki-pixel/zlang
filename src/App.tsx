import { MotionConfig } from 'framer-motion';
import { useStore } from './store';
import { useRoute } from './router';
import Shell from './components/Shell';
import Onboarding from './pages/Onboarding';
import Home from './pages/Home';
import Lesson from './pages/Lesson';
import Practice, { MatchGame, Review, ScenePage, Words } from './pages/Practice';
import Challenges, { Daily, Ranks, Timed } from './pages/Challenges';
import { MakeQuiz, Play } from './pages/Social';
import Profile from './pages/Profile';

export default function App() {
  const { state } = useStore();
  const [page = '', arg = ''] = useRoute();
  const reduced = state.settings.reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let content;
  if (!state.onboarded && page !== 'play') content = <Onboarding />;
  else {
    const view = (() => {
      switch (page) {
        case 'lesson': return <Lesson topic={arg} />;
        case 'practice': return <Practice />;
        case 'review': return <Review />;
        case 'match': return <MatchGame />;
        case 'scene': return <ScenePage id={arg} />;
        case 'words': return <Words />;
        case 'challenges': return <Challenges />;
        case 'daily': return <Daily />;
        case 'timed': return <Timed />;
        case 'ranks': return <Ranks />;
        case 'profile': return <Profile />;
        case 'make': return <MakeQuiz />;
        case 'play': return <Play data={arg} />;
        default: return <Home />;
      }
    })();
    const tab = ['practice', 'review', 'match', 'scene', 'words'].includes(page) ? 'practice' : ['challenges', 'daily', 'timed', 'make', 'play'].includes(page) ? 'challenges' : ['ranks', 'profile'].includes(page) ? page : '';
    content = <Shell route={tab}>{view}</Shell>;
  }
  return <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>{content}</MotionConfig>;
}
