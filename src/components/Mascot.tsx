import { motion, type TargetAndTransition } from 'framer-motion';
import type { Lang } from '../types';

export type MascotState = 'idle' | 'cheer' | 'oops' | 'thinking' | 'sleepy';

const MOVES: Record<MascotState, TargetAndTransition> = {
  idle: { y: [0, -3, 0], transition: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' } },
  cheer: { y: [0, -18, 0, -8, 0], rotate: [0, -8, 8, 0], transition: { duration: 0.8 } },
  oops: { x: [0, -7, 7, -4, 4, 0], transition: { duration: 0.5 } },
  thinking: { rotate: [-4, 4, -4], transition: { duration: 1.6, repeat: Infinity, ease: 'easeInOut' } },
  sleepy: { y: [0, 3, 0], transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' } }
};

function Eyes({ x1, x2, y, state, color = '#20151A' }: { x1: number; x2: number; y: number; state: MascotState; color?: string }) {
  const both = (fn: (x: number) => JSX.Element) => <>{fn(x1)}{fn(x2)}</>;
  switch (state) {
    case 'cheer':
      return both((x) => <path key={x} d={`M${x - 5} ${y + 2} Q${x} ${y - 5} ${x + 5} ${y + 2}`} stroke={color} strokeWidth="3" fill="none" strokeLinecap="round" />);
    case 'oops':
      return both((x) => <path key={x} d={`M${x - 4} ${y - 4} L${x + 4} ${y + 4} M${x + 4} ${y - 4} L${x - 4} ${y + 4}`} stroke={color} strokeWidth="3" strokeLinecap="round" />);
    case 'sleepy':
      return both((x) => <path key={x} d={`M${x - 5} ${y + 1} Q${x} ${y + 4} ${x + 5} ${y + 1}`} stroke={color} strokeWidth="3" fill="none" strokeLinecap="round" />);
    case 'thinking':
      return both((x) => <g key={x}><circle cx={x} cy={y} r="5" fill="#fff" /><circle cx={x + 2} cy={y - 2} r="3" fill={color} /></g>);
    default:
      return both((x) => <g key={x}><circle cx={x} cy={y} r="4.5" fill={color} /><circle cx={x + 1.5} cy={y - 1.5} r="1.4" fill="#fff" /></g>);
  }
}

function Mouth({ x, y, state }: { x: number; y: number; state: MascotState }) {
  const c = '#20151A';
  switch (state) {
    case 'cheer': return <path d={`M${x - 7} ${y - 1} Q${x} ${y + 10} ${x + 7} ${y - 1}Z`} fill="#B8323F" stroke={c} strokeWidth="2" strokeLinejoin="round" />;
    case 'oops': return <path d={`M${x - 6} ${y + 2} q3 -4 6 0 q3 4 6 0`} stroke={c} strokeWidth="2.5" fill="none" strokeLinecap="round" />;
    case 'thinking': return <circle cx={x + 3} cy={y + 1} r="2.6" fill={c} />;
    case 'sleepy': return <path d={`M${x - 4} ${y + 1} H${x + 4}`} stroke={c} strokeWidth="2.5" strokeLinecap="round" />;
    default: return <path d={`M${x - 5} ${y} Q${x} ${y + 5} ${x + 5} ${y}`} stroke={c} strokeWidth="2.5" fill="none" strokeLinecap="round" />;
  }
}

function Extras({ state }: { state: MascotState }) {
  if (state === 'sleepy')
    return (
      <motion.text x="92" y="26" fontSize="16" fontWeight="700" fill="currentColor" animate={{ opacity: [0, 1, 0], y: [0, -8] }} transition={{ duration: 2, repeat: Infinity }}>
        z
      </motion.text>
    );
  if (state === 'oops') return <path d="M94 34 q-5 8 0 10 q5 -2 0 -10Z" fill="#6CC6FF" />;
  if (state === 'cheer')
    return (
      <g fill="#FFC83D">
        <path d="M14 22 l3 6 6 3 -6 3 -3 6 -3 -6 -6 -3 6 -3Z" />
        <path d="M102 14 l2 4 4 2 -4 2 -2 4 -2 -4 -4 -2 4 -2Z" />
      </g>
    );
  if (state === 'thinking') return <g fill="currentColor" opacity=".6"><circle cx="96" cy="30" r="3" /><circle cx="104" cy="20" r="4.5" /></g>;
  return null;
}

function Sly({ state }: { state: MascotState }) {
  return (
    <>
      <path d="M24 120 Q24 82 60 80 Q96 82 96 120Z" fill="#2D6BFF" />
      <path d="M38 92 Q60 104 82 92" stroke="#1B47C9" strokeWidth="3" fill="none" />
      <path d="M52 94 v12 M68 94 v12" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M33 46 L24 10 L52 30Z" fill="#FF8A3D" />
      <path d="M87 46 L96 10 L68 30Z" fill="#FF8A3D" />
      <path d="M35 38 L30 18 L46 30Z" fill="#7A2E12" />
      <path d="M85 38 L90 18 L74 30Z" fill="#7A2E12" />
      <path d="M28 58 Q28 28 60 26 Q92 28 92 58 Q90 84 60 88 Q30 84 28 58Z" fill="#FF8A3D" />
      <path d="M38 62 Q60 48 82 62 Q78 86 60 88 Q42 86 38 62Z" fill="#FFF4E8" />
      <ellipse cx="60" cy="64" rx="5.5" ry="3.8" fill="#2B1B17" />
      <ellipse cx="40" cy="64" rx="5" ry="3" fill="#FF6B8B" opacity=".55" />
      <ellipse cx="80" cy="64" rx="5" ry="3" fill="#FF6B8B" opacity=".55" />
      <Eyes x1={47} x2={73} y={52} state={state} />
      <Mouth x={60} y={73} state={state} />
    </>
  );
}

function Pip({ state }: { state: MascotState }) {
  const beakOpen = state === 'cheer';
  return (
    <>
      <path d="M48 110 v8 M44 118 h8 M72 110 v8 M68 118 h8" stroke="#F2A65A" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="60" cy="82" rx="34" ry="30" fill="#9AA3B5" />
      <ellipse cx="30" cy="84" rx="9" ry="18" fill="#7D869A" transform="rotate(15 30 84)" />
      <ellipse cx="90" cy="84" rx="9" ry="18" fill="#7D869A" transform="rotate(-15 90 84)" />
      <ellipse cx="60" cy="90" rx="18" ry="16" fill="#C3C9D6" />
      <circle cx="60" cy="44" r="25" fill="#AEB6C6" />
      <path d="M38 58 Q60 72 82 58 L83 66 Q60 80 37 66Z" fill="#3DDC97" />
      <path d="M40 64 Q60 76 80 64 L80 68 Q60 80 40 68Z" fill="#8E5BD9" opacity=".8" />
      <path d="M34 62 Q60 78 86 62 L86 70 Q60 86 34 70Z" fill="#FF4F5E" />
      <path d="M78 68 l10 22 l-9 -2 l-4 -18Z" fill="#E23C4B" />
      <Eyes x1={49} x2={71} y={42} state={state} />
      {beakOpen ? (
        <g fill="#F2A65A" stroke="#C97A2E" strokeWidth="1"><path d="M54 50 L66 50 L60 55Z" /><path d="M55 57 L65 57 L60 63Z" /></g>
      ) : (
        <path d="M54 50 L66 50 L60 59Z" fill="#F2A65A" stroke="#C97A2E" strokeWidth="1" />
      )}
      {state === 'oops' && <path d="M52 32 l6 3 M68 32 l-6 3" stroke="#20151A" strokeWidth="2.5" strokeLinecap="round" />}
    </>
  );
}

function Baobao({ state }: { state: MascotState }) {
  return (
    <>
      {state === 'thinking' || state === 'cheer' ? (
        <g stroke="#fff" strokeWidth="2.5" fill="none" opacity=".7" strokeLinecap="round">
          <path d="M50 22 q-4 -6 0 -12" /><path d="M70 22 q4 -6 0 -12" />
        </g>
      ) : null}
      <path d="M18 82 Q18 42 60 36 Q102 42 102 82 Q102 108 60 110 Q18 108 18 82Z" fill="#FFF8EE" />
      <path d="M18 82 Q18 108 60 110 Q102 108 102 82 Q90 100 60 102 Q30 100 18 82Z" fill="#F1E2CC" />
      <g stroke="#E2CDAE" strokeWidth="2.2" fill="none" strokeLinecap="round">
        <path d="M60 36 Q52 46 44 44" /><path d="M60 36 Q68 46 76 44" /><path d="M60 36 Q60 46 60 50" />
        <path d="M60 36 Q46 40 36 50" /><path d="M60 36 Q74 40 84 50" />
      </g>
      <circle cx="60" cy="36" r="5" fill="#F1E2CC" />
      <path d="M16 74 Q16 22 60 20 Q104 22 104 74" stroke="#00C389" strokeWidth="6" fill="none" strokeLinecap="round" />
      <rect x="8" y="64" width="15" height="26" rx="6" fill="#00C389" />
      <rect x="97" y="64" width="15" height="26" rx="6" fill="#00C389" />
      <rect x="11" y="69" width="6" height="16" rx="3" fill="#FFC83D" />
      <rect x="103" y="69" width="6" height="16" rx="3" fill="#FFC83D" />
      <ellipse cx="38" cy="86" rx="6.5" ry="4" fill="#FF7A8A" opacity=".6" />
      <ellipse cx="82" cy="86" rx="6.5" ry="4" fill="#FF7A8A" opacity=".6" />
      <Eyes x1={47} x2={73} y={74} state={state} />
      <Mouth x={60} y={86} state={state} />
    </>
  );
}

export default function Mascot({ lang, state = 'idle', size = 96 }: { lang: Lang; state?: MascotState; size?: number }) {
  const Body = lang === 'en' ? Sly : lang === 'fr' ? Pip : Baobao;
  const name = lang === 'en' ? 'Sly the fox' : lang === 'fr' ? 'Pip the pigeon' : 'Baobao the steamed bun';
  return (
    <motion.svg
      key={state}
      className="mascot"
      viewBox="0 0 120 120"
      width={size}
      height={size}
      role="img"
      aria-label={`${name} (${state})`}
      animate={MOVES[state]}
      style={{ overflow: 'visible' }}
    >
      <ellipse cx="60" cy="118" rx="30" ry="4" fill="currentColor" opacity=".12" />
      <Body state={state} />
      <Extras state={state} />
    </motion.svg>
  );
}
