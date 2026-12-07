import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

// ── small localStorage-backed preferences (this device only) ──
const listeners = new Set();
const read = (key, fallback) => {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
};

export function usePref(key, fallback) {
  const value = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => read(key, fallback),
  );
  const set = useCallback(
    (next) => {
      try {
        if (next === null || next === '') localStorage.removeItem(key);
        else localStorage.setItem(key, next);
      } catch {
        /* private mode */
      }
      listeners.forEach((l) => l());
    },
    [key],
  );
  return [value, set];
}

// ── theme: 'system' | 'light' | 'dark' ──
export function applyTheme(theme) {
  const dark = theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#14131a' : '#f7f4ee');
}

export function useTheme() {
  const [theme, setTheme] = usePref('sb:theme', 'system');
  useEffect(() => {
    applyTheme(theme);
    if (theme !== 'system') return;
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => applyTheme('system');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [theme]);
  return [theme, setTheme];
}

// ── "Install app" (Android / desktop Chrome & Edge fire beforeinstallprompt; iOS does not) ──
let deferredPrompt = null;
const installListeners = new Set();
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installListeners.forEach((l) => l());
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    installListeners.forEach((l) => l());
  });
}

export function useInstall() {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force((n) => n + 1);
    installListeners.add(l);
    return () => installListeners.delete(l);
  }, []);
  const standalone = typeof window !== 'undefined' && (matchMedia('(display-mode: standalone)').matches || navigator.standalone === true);
  const ios = typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent);
  return {
    installed: standalone,
    canPrompt: Boolean(deferredPrompt),
    ios,
    prompt: async () => {
      if (!deferredPrompt) return false;
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      deferredPrompt = null;
      installListeners.forEach((l) => l());
      return outcome === 'accepted';
    },
  };
}
