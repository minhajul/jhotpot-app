'use client';

import { useSyncExternalStore } from 'react';
import { isDark, onThemeChange, toggleTheme } from '@/lib/theme';

export function ThemeToggle() {
  // The server cannot know the theme. The styles pick the icon, so it is right from the start.
  const dark = useSyncExternalStore(onThemeChange, isDark, () => false);

  return (
    <button
      className="theme"
      type="button"
      aria-label="Dark mode"
      aria-pressed={dark}
      title={dark ? 'Use light mode' : 'Use dark mode'}
      onClick={toggleTheme}
    >
      <svg className="moon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.5 14.2A8.8 8.8 0 0 1 9.8 3.5a8.8 8.8 0 1 0 10.7 10.7Z" fill="currentColor" />
      </svg>
      <svg className="sun" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="4.6" fill="currentColor" />
        <path
          d="M12 1.8v2.6M12 19.6v2.6M1.8 12h2.6M19.6 12h2.6M4.8 4.8l1.8 1.8M17.4 17.4l1.8 1.8M19.2 4.8l-1.8 1.8M6.6 17.4l-1.8 1.8"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}
