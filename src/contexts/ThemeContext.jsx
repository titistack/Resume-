import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const ThemeContext = createContext(null);

export const ACCENTS = [
  { id: 'blue', labelKey: 'settings.accentBlue', from: '#74B9FF', to: '#A29BFE' },
  { id: 'purple', labelKey: 'settings.accentPurple', from: '#A29BFE', to: '#FD79A8' },
  { id: 'pink', labelKey: 'settings.accentPink', from: '#FD79A8', to: '#A29BFE' },
  { id: 'mint', labelKey: 'settings.accentMint', from: '#5FD3A6', to: '#74B9FF' },
];

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => (localStorage.getItem('orbit.theme') === 'light' ? 'light' : 'dark'));
  const [accent, setAccent] = useState(() => localStorage.getItem('orbit.accent') || 'blue');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('orbit.theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.accent = accent;
    localStorage.setItem('orbit.accent', accent);
  }, [accent]);

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      toggleTheme: () => setTheme((current) => (current === 'dark' ? 'light' : 'dark')),
      accent,
      setAccent,
      isDark: theme === 'dark',
    }),
    [theme, accent]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used inside ThemeProvider');
  return context;
}
