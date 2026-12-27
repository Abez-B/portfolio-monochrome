import React, { useContext, useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { ThemeContext } from "../context/ThemeContext";

interface ThemeToggleProps {
  compact?: boolean;
}

export function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const dim = compact ? '32px' : '36px';
  const iconSize = compact ? 'w-4 h-4' : 'w-5 h-5';
  const padClass = compact ? "p-1.5 after:content-[''] after:absolute after:-inset-1" : 'p-2';

  if (!mounted) {
    return (
      <button
        type="button"
        aria-label="Toggle theme placeholder"
        className={`relative inline-flex items-center justify-center rounded-full ${padClass} text-[var(--text)] transition-colors duration-200 hover:bg-[var(--surface-hover)]`}
        style={{ width: dim, height: dim }}
      >
        <div className={`${iconSize} opacity-0`} />
      </button>
    );
  }

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className={`relative inline-flex items-center justify-center rounded-full ${padClass} text-[var(--text)] transition-all duration-300 hover:bg-[var(--surface-hover)] group active:scale-95`}
      style={{ width: dim, height: dim }}
    >
      <Sun
        className={`absolute ${iconSize} text-[var(--text)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]`}
        style={{
          transform: isDark ? "rotate(90deg) scale(0)" : "rotate(0deg) scale(1)",
          opacity: isDark ? 0 : 1,
        }}
      />
      <Moon
        className={`absolute ${iconSize} text-[var(--text)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]`}
        style={{
          transform: isDark ? "rotate(0deg) scale(1)" : "rotate(-90deg) scale(0)",
          opacity: isDark ? 1 : 0,
        }}
      />
    </button>
  );
}
