import { useCallback, useEffect, useState } from 'react';
import {
  THEME_STORAGE_KEY,
  ThemeContext,
  getSavedTheme,
} from './useTheme';

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => getSavedTheme());

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem(THEME_STORAGE_KEY, next);
      return next;
    });
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
