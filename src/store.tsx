import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Lang, State } from './types';
import { LANGS } from './types';
import { checkBadges, initialState, newProgress, type Badge } from './engine/progress';

const KEY = 'zlang:v1';

/** All persistence goes through here, so it can later be swapped for Supabase/Firebase. */
export const storage = {
  load(): State {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return initialState();
      const s = JSON.parse(raw) as State;
      const base = initialState();
      const merged: State = { ...base, ...s, settings: { ...base.settings, ...s.settings } };
      for (const l of LANGS) merged.progress[l] = { ...newProgress(), ...(s.progress?.[l] ?? {}) };
      return merged;
    } catch {
      return initialState();
    }
  },
  save(s: State) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage full or blocked */ }
  },
  clear() {
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  }
};

interface Ctx {
  state: State;
  update: (fn: (draft: State) => void) => void;
  switchLang: (l: Lang) => void;
  wipe: Lang | null;
  toast: { badge?: Badge; text?: string } | null;
  showToast: (t: { badge?: Badge; text?: string }) => void;
  reset: () => void;
}

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(() => storage.load());
  const [wipe, setWipe] = useState<Lang | null>(null);
  const [toast, setToast] = useState<Ctx['toast']>(null);
  const toastTimer = useRef<number>();

  useEffect(() => { storage.save(state); }, [state]);
  useEffect(() => { document.documentElement.dataset.lang = state.lang; }, [state.lang]);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    document.documentElement.dataset.motion = state.settings.reducedMotion || mq.matches ? 'reduced' : 'full';
  }, [state.settings.reducedMotion]);

  const showToast = useCallback((t: { badge?: Badge; text?: string }) => {
    setToast(t);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const update = useCallback((fn: (draft: State) => void) => {
    setState((prev) => {
      const draft = structuredClone(prev);
      fn(draft);
      const fresh = checkBadges(draft);
      if (fresh.length) setTimeout(() => showToast({ badge: fresh[0] }), 50);
      return draft;
    });
  }, [showToast]);

  const switchLang = useCallback((l: Lang) => {
    if (l === state.lang || wipe) return;
    setWipe(l);
    window.setTimeout(() => update((s) => { s.lang = l; }), 320);
    window.setTimeout(() => setWipe(null), 900);
  }, [state.lang, wipe, update]);

  const reset = useCallback(() => { storage.clear(); setState(initialState()); }, []);

  return <StoreCtx.Provider value={{ state, update, switchLang, wipe, toast, showToast, reset }}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('useStore outside provider');
  return c;
}
