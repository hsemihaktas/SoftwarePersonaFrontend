import { useState, useEffect } from 'react';
export function useTheme() {
  const [theme, setTheme] = useState(() => {
    try { const stored=localStorage.getItem('jobtrack:theme'); if (['dark','light'].includes(stored)) return stored; } catch { /* Theme still works without storage. */ }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try { localStorage.setItem('jobtrack:theme', theme); } catch { /* Non-persistent theme is still usable. */ }
  }, [theme]);
  const toggle = () => setTheme(t => t === 'dark' ? 'light' : 'dark');
  return { theme, toggle };
}
