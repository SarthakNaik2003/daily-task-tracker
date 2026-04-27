/**
 * useTheme.js — Dark mode preference with localStorage and system preference detection
 * @returns {{ dark: boolean, toggle: Function }}
 */
import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'theme_preference';

function getInitialTheme() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'dark') return true;
    if (stored === 'light') return false;
  } catch {}
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  return false;
}

export default function useTheme() {
  const [dark, setDark] = useState(() => getInitialTheme());

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEY, dark ? 'dark' : 'light');
    } catch {}
  }, [dark]);

  const toggle = useCallback(() => {
    setDark(prev => !prev);
  }, []);

  return { dark, toggle };
}
