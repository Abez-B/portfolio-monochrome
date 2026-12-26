import React, { useContext, useEffect, useRef, useState } from 'react';
import { ThemeContext } from '../context/ThemeContext';
import { MEME_ITEMS } from '../data/memes';

const INITIAL_POPUP_DELAY_MS = 3500;
const VISIBLE_DURATION_MS = 7000;
const NEXT_POPUP_INTERVAL_MS = 7000;
const SHUFFLE_STORAGE_KEY = 'portfolio_meme_deck_v1';
const LOCAL_FALLBACK_IDX = Math.max(
  0,
  MEME_ITEMS.findIndex((item) => Boolean(item.darkSrc || item.lightSrc))
);

interface MemeDeckState {
  order: string[];
  cursor: number;
  lastId: string | null;
}

const shuffleIds = (ids: string[], avoidFirstId: string | null): string[] => {
  const arr = [...ids];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.length > 1 && avoidFirstId && arr[0] === avoidFirstId) {
    const swapIdx = 1 + Math.floor(Math.random() * (arr.length - 1));
    [arr[0], arr[swapIdx]] = [arr[swapIdx], arr[0]];
  }
  return arr;
};

const readStoredDeck = (): MemeDeckState | null => {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(SHUFFLE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MemeDeckState;
    if (!Array.isArray(parsed.order) || typeof parsed.cursor !== 'number') return null;
    return parsed;
  } catch {
    return null;
  }
};

const writeStoredDeck = (deck: MemeDeckState): void => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(SHUFFLE_STORAGE_KEY, JSON.stringify(deck));
    }
  } catch {
    // Ignore storage quota / private mode restrictions
  }
};

const drawNextMemeIndex = (memoryDeckRef: React.MutableRefObject<MemeDeckState | null>): number => {
  if (MEME_ITEMS.length === 0) return 0;
  const allIds = MEME_ITEMS.map((item) => item.id);
  const validIdSet = new Set(allIds);

  let deck = memoryDeckRef.current || readStoredDeck();
  if (deck) {
    const validRemaining = deck.order.slice(deck.cursor).filter((id) => validIdSet.has(id));
    if (validRemaining.length === 0) {
      deck = {
        order: shuffleIds(allIds, deck.lastId),
        cursor: 0,
        lastId: deck.lastId,
      };
    } else {
      // Merge any newly added meme IDs into the remaining shuffled queue
      const remainingSet = new Set(validRemaining);
      const seenBeforeCursor = new Set(deck.order.slice(0, deck.cursor));
      const newIds = allIds.filter((id) => !remainingSet.has(id) && !seenBeforeCursor.has(id));
      if (newIds.length > 0) {
        deck = {
          order: shuffleIds([...validRemaining, ...newIds], deck.lastId),
          cursor: 0,
          lastId: deck.lastId,
        };
      }
    }
  } else {
    deck = {
      order: shuffleIds(allIds, null),
      cursor: 0,
      lastId: null,
    };
  }

  const nextId = deck.order[deck.cursor];
  const nextDeck: MemeDeckState = {
    order: deck.order,
    cursor: deck.cursor + 1,
    lastId: nextId,
  };
  memoryDeckRef.current = nextDeck;
  writeStoredDeck(nextDeck);

  const foundIdx = MEME_ITEMS.findIndex((item) => item.id === nextId);
  return foundIdx >= 0 ? foundIdx : 0;
};

export const MemePopup: React.FC = () => {
  const { theme } = useContext(ThemeContext);
  const isDark = theme === 'dark';

  const deckRef = useRef<MemeDeckState | null>(null);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState<number>(0);
  const [hasShownOnce, setHasShownOnce] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const errorCountRef = useRef<number>(0);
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
        errorCountRef.current = 0;
        setLoaded(false);
        setIndex(drawNextMemeIndex(deckRef));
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

  const handleLoad = () => {
    errorCountRef.current = 0;
    setLoaded(true);
  };

  const handleError = () => {
    errorCountRef.current += 1;
    if (errorCountRef.current >= 2 && index !== LOCAL_FALLBACK_IDX) {
      setLoaded(false);
      setIndex(LOCAL_FALLBACK_IDX);
      return;
    }
    if (MEME_ITEMS.length > 1 && errorCountRef.current < 3) {
      setLoaded(false);
      setIndex(drawNextMemeIndex(deckRef));
    } else {
      setOpen(false);
    }
  };

  return (
    <aside
      aria-label="Random Linux meme popup"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`fixed bottom-3 left-3 sm:bottom-5 sm:left-5 lg:left-4 lg:bottom-14 z-40 w-auto max-w-[165px] sm:max-w-[230px] lg:max-w-[244px] min-w-[120px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-1.5 shadow-2xl transition-opacity duration-200 ${
        loaded ? 'opacity-100' : 'opacity-0'
      }`}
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
          onLoad={handleLoad}
          onError={handleError}
          className="max-w-full max-h-40 sm:max-h-48 lg:max-h-44 w-auto h-auto object-contain block mx-auto"
        />
      </button>
    </aside>
  );
};
