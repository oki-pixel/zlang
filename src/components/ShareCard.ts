import type { Entry } from '../types';
import { THEME } from '../themes';

/** Draws a 1080×1080 "slang of the day" card and downloads it as PNG. */
export async function downloadShareCard(e: Entry) {
  const t = THEME[e.lang];
  const c = document.createElement('canvas');
  c.width = 1080;
  c.height = 1080;
  const g = c.getContext('2d');
  if (!g) return;
  await document.fonts?.ready;
  const font = e.lang === 'zh' ? '"ZCOOL KuaiLe", "Noto Sans SC", sans-serif' : e.lang === 'fr' ? 'Fraunces, serif' : '"Space Grotesk", sans-serif';
  const body = e.lang === 'zh' ? '"Noto Sans SC", sans-serif' : 'Inter, sans-serif';

  g.fillStyle = t.primary;
  g.fillRect(0, 0, 1080, 1080);
  g.fillStyle = t.accent;
  g.beginPath(); g.arc(980, 120, 220, 0, Math.PI * 2); g.fill();
  g.fillStyle = t.accent2;
  g.beginPath(); g.arc(80, 1000, 160, 0, Math.PI * 2); g.fill();

  g.fillStyle = '#ffffff';
  roundRect(g, 80, 200, 920, 680, 48);
  g.fill();

  g.fillStyle = '#14142B';
  g.font = `700 34px ${body}`;
  g.fillText('SLANG OF THE DAY', 140, 290);
  g.font = `800 ${e.term.length > 12 ? 96 : 140}px ${font}`;
  g.fillStyle = t.primary;
  g.fillText(e.term, 140, 450);
  g.fillStyle = '#14142B';
  if (e.pinyin) { g.font = `500 40px ${body}`; g.fillText(e.pinyin, 140, 510); }
  g.font = `500 44px ${body}`;
  wrap(g, e.meaning, 140, e.pinyin ? 590 : 560, 800, 58);
  g.font = `italic 400 36px ${body}`;
  g.fillStyle = '#555';
  wrap(g, `“${e.examples[0].text}”`, 140, 760, 800, 48);

  g.fillStyle = '#ffffff';
  g.font = `800 64px "Space Grotesk", sans-serif`;
  g.fillText('Zlang', 80, 1000);
  g.font = `500 34px ${body}`;
  g.fillText(t.catchphrase, 300, 996);

  const a = document.createElement('a');
  a.download = `zlang-${e.id}.png`;
  a.href = c.toDataURL('image/png');
  a.click();
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function wrap(g: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number) {
  const cjk = /[㐀-鿿]/.test(text);
  const parts = cjk ? [...text] : text.split(' ');
  let line = '';
  for (const p of parts) {
    const test = line + (cjk || !line ? '' : ' ') + p;
    if (g.measureText(test).width > max && line) {
      g.fillText(line, x, y);
      line = p;
      y += lh;
    } else line = test;
  }
  g.fillText(line, x, y);
}
