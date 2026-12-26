import React, { useContext, useEffect, useRef, useState } from 'react';
import { ThemeContext } from '../context/ThemeContext';
import { MEME_ITEMS } from '../data/memes';

const INITIAL_POPUP_DELAY_MS = 3500;
const VISIBLE_DURATION_MS = 7000;
const NEXT_POPUP_INTERVAL_MS = 7000;

const pickRandomIndex = (excludeIdx: number): number => {
  if (MEME_ITEMS.length <= 1) return 0;
  let next = Math.floor(Math.random() * MEME_ITEMS.length);
  if (next === excludeIdx) {
    next = (next + 1 + Math.floor(Math.random() * (MEME_ITEMS.length - 1))) % MEME_ITEMS.length;
  }
  return next;
};

export const MemePopup: React.FC = () => {
  const { theme } = useContext(ThemeContext);
  const isDark = theme === 'dark';

  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState<number>(() =>
    Math.floor(Math.random() * Math.max(1, MEME_ITEMS.length))
  );
  const [hasShownOnce, setHasShownOnce] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [hovered, setHovered] = useState(false);
  const timerRef = useRef<number | null>(null);

  const clearScheduled = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    if (dismissed || MEME_ITEMS.length === 0) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) return undefined;

    clearScheduled();

    if (!open) {
      const delay = hasShownOnce ? NEXT_POPUP_INTERVAL_MS : INITIAL_POPUP_DELAY_MS;
      timerRef.current = window.setTimeout(() => {
        setHasShownOnce(true);
        setIndex((prev) => pickRandomIndex(prev));
        setOpen(true);
      }, delay);
    } else if (!hovered) {
      timerRef.current = window.setTimeout(() => {
        setOpen(false);
      }, VISIBLE_DURATION_MS);
    }

    return clearScheduled;
  }, [open, hasShownOnce, dismissed, hovered]);

  if (!open || dismissed || MEME_ITEMS.length === 0) return null;

  const current = MEME_ITEMS[index];
  const mediaSrc = current.src || (isDark ? current.darkSrc : current.lightSrc) || '';

  const handleDismiss = () => {
    clearScheduled();
    setOpen(false);
    setDismissed(true);
  };

  const handleError = () => {
    if (MEME_ITEMS.length > 1) {
      setIndex((prev) => pickRandomIndex(prev));
    } else {
      setOpen(false);
    }
  };

  return (
    <aside
      aria-label="Random Linux meme popup"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 w-auto max-w-[240px] sm:max-w-[280px] min-w-[140px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-1.5 shadow-2xl transition-opacity duration-200"
    >
      <button
        type="button"
        onClick={handleDismiss}
        title="Click to close"
        aria-label={`Close meme popup: ${current.alt}`}
        className="block w-full overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--bg)] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
      >
        <img
          src={mediaSrc}
          alt={current.alt}
          onError={handleError}
          className="max-w-full max-h-56 w-auto h-auto object-contain block mx-auto"
        />
      </button>
    </aside>
  );
};
