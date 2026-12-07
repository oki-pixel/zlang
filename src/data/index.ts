import en from './en.json';
import fr from './fr.json';
import zh from './zh.json';
import scenesData from './scenes.json';
import type { Entry, Lang, Scene } from '../types';

export const DATA: Record<Lang, Entry[]> = {
  en: en as Entry[],
  fr: fr as Entry[],
  zh: zh as Entry[]
};

export const SCENES = scenesData as Scene[];

const BY_ID = new Map<string, Entry>();
for (const list of Object.values(DATA)) for (const e of list) BY_ID.set(e.id, e);

export const getEntry = (id: string) => BY_ID.get(id);

/** Entries a learner may see: spicy ones only when Spicy mode is on. */
export function pool(lang: Lang, spicy: boolean): Entry[] {
  return DATA[lang].filter((e) => spicy || !e.spicy);
}

export const TOPICS: { id: string; emoji: string; label: Record<Lang, string> }[] = [
  { id: 'greetings', emoji: '👋', label: { en: 'Greetings', fr: 'Salutations', zh: '打招呼' } },
  { id: 'emotions', emoji: '🤯', label: { en: 'Emotions', fr: 'Émotions', zh: '情绪' } },
  { id: 'food', emoji: '🍜', label: { en: 'Food', fr: 'Bouffe', zh: '吃货' } },
  { id: 'dating', emoji: '💘', label: { en: 'Friends & dating', fr: 'Potes & love', zh: '朋友与恋爱' } },
  { id: 'school-work', emoji: '📚', label: { en: 'School & work', fr: 'Fac & boulot', zh: '学习与工作' } },
  { id: 'money', emoji: '💸', label: { en: 'Money', fr: 'Thune', zh: '搞钱' } },
  { id: 'internet', emoji: '📱', label: { en: 'Internet & memes', fr: 'Internet & mèmes', zh: '网络热梗' } },
  { id: 'going-out', emoji: '🪩', label: { en: 'Going out', fr: 'Sorties', zh: '出去嗨' } }
];
