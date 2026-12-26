import React, { useContext, useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { ThemeContext } from "../context/ThemeContext";

export function ThemeToggle() {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <button
        type="button"
        aria-label="Toggle theme placeholder"
        className="relative inline-flex items-center justify-center rounded-full p-2 text-[var(--text)] transition-colors duration-200 hover:bg-[var(--surface-hover)]"
        style={{ width: "36px", height: "36px" }}
      >
        <div className="w-5 h-5 opacity-0" />
      </button>
    );
  }

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className="relative inline-flex items-center justify-center rounded-full p-2 text-[var(--text)] transition-all duration-300 hover:bg-[var(--surface-hover)] group active:scale-95"
      style={{ width: "36px", height: "36px" }}
    >
      <Sun
        className="absolute w-5 h-5 text-[var(--text)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          transform: isDark ? "rotate(90deg) scale(0)" : "rotate(0deg) scale(1)",
          opacity: isDark ? 0 : 1,
        }}
      />
      <Moon
        className="absolute w-5 h-5 text-[var(--text)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          transform: isDark ? "rotate(0deg) scale(1)" : "rotate(-90deg) scale(0)",
          opacity: isDark ? 1 : 0,
        }}
      />
    </button>
  );
}
