import { motion } from 'framer-motion';

/** Zlang logo: a speech-bubble "Z" with a lightning-bolt middle stroke. */
export function LogoMark({ size = 40, zapKey }: { size?: number; zapKey?: string }) {
  return (
    <motion.svg
      key={zapKey}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="Zlang logo"
      initial={{ rotate: -12, scale: 0.7 }}
      animate={{ rotate: [-12, 8, 0], scale: [0.7, 1.15, 1] }}
      transition={{ duration: 0.6, ease: 'backOut' }}
    >
      <path d="M8 6 H56 a6 6 0 0 1 6 6 V44 a6 6 0 0 1 -6 6 H26 L12 60 L14 50 H8 a6 6 0 0 1 -6 -6 V12 a6 6 0 0 1 6 -6Z" fill="var(--primary)" />
      <path d="M15 14 H48 L30 28 H40 L24 42 H49" stroke="var(--on-primary)" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="52" cy="13" r="4" fill="var(--accent2)" />
    </motion.svg>
  );
}

export default function Logo({ zapKey }: { zapKey?: string }) {
  return (
    <span className="logo">
      <LogoMark zapKey={zapKey} />
      <span className="logo-word">Zlang</span>
    </span>
  );
}
