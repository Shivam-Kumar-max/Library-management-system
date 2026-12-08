import React from 'react';

export function ThemeToggle({ theme, onToggle, className = '' }) {
  const nextTheme = theme === 'light' ? 'dark' : 'light';

  return (
    <button className={`btn btn-light theme-toggle ${className}`} type="button" onClick={onToggle} aria-label={`Switch to ${nextTheme} mode`} title={`Switch to ${nextTheme} mode`}>
      <span aria-hidden="true">{theme === 'light' ? '☾' : '☀'}</span>
      <span>{theme === 'light' ? 'Dark mode' : 'Light mode'}</span>
    </button>
  );
}
