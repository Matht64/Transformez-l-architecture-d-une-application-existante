import { useEffect, useState } from 'react';

const THEME_KEY = 'renote_theme';
const THEMES = ['light', 'dark', 'system'];

function getInitialTheme() {
  const stored = localStorage.getItem(THEME_KEY);
  return THEMES.includes(stored) ? stored : 'system';
}

/**
 * Apparence clair/sombre/système — préférence côté client, sans endpoint
 * (doc §3.b Settings, ADR 0010). Applique la classe `dark` sur <html>
 * (variant Tailwind v4).
 */
export function useTheme() {
  const [theme, setThemeState] = useState(getInitialTheme);
  const [systemPrefersDark, setSystemPrefersDark] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
  );

  const resolved = theme === 'system' ? (systemPrefersDark ? 'dark' : 'light') : theme;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolved === 'dark');
  }, [resolved]);

  // Suit la préférence système quand le thème est 'system'.
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event) => setSystemPrefersDark(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const setTheme = (next) => {
    if (!THEMES.includes(next)) return;
    setThemeState(next);
    localStorage.setItem(THEME_KEY, next);
  };

  return { theme, setTheme, resolved };
}