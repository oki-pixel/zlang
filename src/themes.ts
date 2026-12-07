import type { Lang } from './types';

export const THEME: Record<Lang, {
  label: string;
  name: string;
  catchphrase: string;
  catchphraseRoman?: string;
  mascot: string;
  primary: string;
  accent: string;
  accent2: string;
  bg: string;
  ink: string;
  hello: string;
}> = {
  en: {
    label: 'EN', name: 'English', catchphrase: 'Talk like a local.', mascot: 'Sly',
    primary: '#2D6BFF', accent: '#FF3D9A', accent2: '#C6FF3D', bg: '#F7F8FF', ink: '#14142B', hello: 'Sup! Ready to sound like a local?'
  },
  fr: {
    label: 'FR', name: 'Français', catchphrase: 'Parle comme un vrai.', mascot: 'Pip',
    primary: '#FF4F5E', accent: '#3A4DFF', accent2: '#3DDC97', bg: '#FFF4E6', ink: '#2A1A1F', hello: 'Wesh ! On s’y met ?'
  },
  zh: {
    label: '中文', name: '中文', catchphrase: '说得像本地人一样', catchphraseRoman: 'shuō de xiàng běndì rén yíyàng', mascot: 'Baobao',
    primary: '#FF3B30', accent: '#00C389', accent2: '#FFC83D', bg: '#1B1B2F', ink: '#FFF7E8', hello: '在吗？一起学点地道的！'
  }
};
