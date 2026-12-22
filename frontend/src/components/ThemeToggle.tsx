import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface ThemeToggleProps {
  variant?: 'sidebar' | 'header' | 'surface';
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  variant = 'surface',
  className = '',
}) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  if (variant === 'sidebar') {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
        className={`w-full flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-white/8 hover:bg-white/15 text-xs font-semibold text-[#e7f1ee] transition cursor-pointer ${className}`}
      >
        <span className="inline-flex items-center gap-2">
          {isDark ? (
            <Sun className="w-4 h-4 text-[#e6cd7c]" />
          ) : (
            <Moon className="w-4 h-4 text-[#e6cd7c]" />
          )}
          <span>{isDark ? 'Light Theme' : 'Dark Theme'}</span>
        </span>
        <span
          className={`w-8 h-4.5 rounded-full p-0.5 flex items-center transition-colors ${
            isDark ? 'bg-[#e6cd7c] justify-end' : 'bg-white/25 justify-start'
          }`}
        >
          <span
            className={`w-3.5 h-3.5 rounded-full shadow-xs ${
              isDark ? 'bg-[#092b24]' : 'bg-white'
            }`}
          />
        </span>
      </button>
    );
  }

  if (variant === 'header') {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
        title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
        className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition cursor-pointer ${className}`}
      >
        {isDark ? <Sun className="w-3.5 h-3.5 text-[#e6cd7c]" /> : <Moon className="w-3.5 h-3.5 text-[#e6cd7c]" />}
        <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#cfd9d4] bg-white text-xs font-semibold text-[#0b3b32] hover:bg-[#edf3f0] transition cursor-pointer ${className}`}
    >
      {isDark ? <Sun className="w-4 h-4 text-[#e6cd7c]" /> : <Moon className="w-4 h-4 text-[#0b3b32]" />}
      <span className="hidden sm:inline">{isDark ? 'Light Mode' : 'Dark Mode'}</span>
    </button>
  );
};
