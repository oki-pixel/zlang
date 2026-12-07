import type { Lang } from '../types';

const VOICE_LANG: Record<Lang, string> = { en: 'en-US', fr: 'fr-FR', zh: 'zh-CN' };

export function canSpeak() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

/** Text-to-speech with the browser's built-in voices (Web Speech API). */
export function speak(text: string, lang: Lang) {
  if (!canSpeak()) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = VOICE_LANG[lang];
  const voice = speechSynthesis.getVoices().find((v) => v.lang.replace('_', '-').startsWith(VOICE_LANG[lang].slice(0, 2)));
  if (voice) u.voice = voice;
  u.rate = 0.95;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

// ---- tiny synth sound effects (no audio files needed) ----
let ctx: AudioContext | null = null;
function tone(freqs: number[], dur = 0.09, type: OscillatorType = 'sine', gain = 0.08) {
  try {
    ctx = ctx ?? new AudioContext();
    let t = ctx.currentTime;
    for (const f of freqs) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.value = f;
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + dur);
      t += dur * 0.8;
    }
  } catch { /* audio blocked */ }
}

export const sfx = {
  correct: () => tone([660, 880], 0.1, 'triangle'),
  wrong: () => tone([220, 180], 0.14, 'sawtooth', 0.04),
  tap: () => tone([520], 0.04, 'sine', 0.04),
  win: () => tone([523, 659, 784, 1046], 0.12, 'triangle'),
  zap: () => tone([300, 900, 600], 0.05, 'square', 0.03)
};
