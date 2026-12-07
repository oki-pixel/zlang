import type { Lang } from '../types';

/** Everything needed to replay a quiz or battle lives in the link — no server. */
export interface SharePayload {
  v: 1;
  kind: 'quiz' | 'battle';
  lang: Lang;
  ids: string[];
  seed: string;
  title?: string;
  by?: string;
  score?: number;
  total?: number;
  custom?: { q: string; options: string[]; answer: number }[];
}

function toB64Url(s: string) {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromB64Url(s: string) {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export function encodeShare(p: SharePayload): string {
  return toB64Url(JSON.stringify(p));
}

export function decodeShare(s: string): SharePayload | null {
  try {
    const p = JSON.parse(fromB64Url(s));
    return p && p.v === 1 && Array.isArray(p.ids) ? p : null;
  } catch {
    return null;
  }
}

export function shareUrl(p: SharePayload): string {
  const base = window.location.href.split('#')[0];
  return `${base}#/play/${encodeShare(p)}`;
}

export async function copyOrShare(url: string, text: string): Promise<'shared' | 'copied' | 'failed'> {
  try {
    if (navigator.share) { await navigator.share({ title: 'Zlang', text, url }); return 'shared'; }
  } catch { /* user cancelled; fall back to copy */ }
  try { await navigator.clipboard.writeText(url); return 'copied'; } catch { return 'failed'; }
}
