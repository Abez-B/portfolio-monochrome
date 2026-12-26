import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import tuxOfficial from '../../assets/images/tux-official.svg';

export interface CuteTuxPeekProps {
  isInView?: boolean;
}

const INITIAL_PEEK_DELAY_MS = 1200;
const POP_INTERVAL_MS = 10000;
const POP_DURATION_MS = 3800;

export const CuteTuxPeek: React.FC<CuteTuxPeekProps> = ({ isInView = true }) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [isPopped, setIsPopped] = useState(false);
  const [isDocumentHidden, setIsDocumentHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );

  const initialTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimers = useCallback(() => {
    if (initialTimerRef.current !== null) {
      clearTimeout(initialTimerRef.current);
      initialTimerRef.current = null;
    }
    if (hideTimerRef.current !== null) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const triggerPop = useCallback(() => {
    if (hideTimerRef.current !== null) {
      clearTimeout(hideTimerRef.current);
    }
    setIsPopped(true);
    hideTimerRef.current = setTimeout(() => {
      setIsPopped(false);
      hideTimerRef.current = null;
    }, POP_DURATION_MS);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const handleVisibility = () => setIsDocumentHidden(document.hidden);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || !isInView || isDocumentHidden) {
      clearTimers();
      if (!prefersReducedMotion) setIsPopped(false);
      return undefined;
    }

    initialTimerRef.current = setTimeout(() => {
      initialTimerRef.current = null;
      triggerPop();
    }, INITIAL_PEEK_DELAY_MS);

    intervalRef.current = setInterval(() => {
      triggerPop();
    }, POP_INTERVAL_MS);

    return () => clearTimers();
  }, [prefersReducedMotion, isInView, isDocumentHidden, triggerPop, clearTimers]);

  const visible = prefersReducedMotion || isPopped;

  return (
    <div
      className="relative flex flex-col items-center select-none pointer-events-none"
      aria-hidden="true"
    >
      {/* Speech bubble */}
      <div
        className={`mb-1 translate-x-6 px-2.5 py-0.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)] font-mono text-[11px] font-semibold shadow-sm transition-all duration-300 ${
          visible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-2 scale-90'
        }`}
      >
        Hi!
      </div>

      {/* Actual Official Linux Tux Logo peeking out from behind shoulder */}
      <img
        src={tuxOfficial}
        alt=""
        width={96}
        height={114}
        decoding="async"
        className={`w-20 sm:w-24 h-auto origin-bottom-left transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          visible
            ? 'translate-x-5 -translate-y-0.5 rotate-12 opacity-100 scale-100'
            : '-translate-x-8 translate-y-5 rotate-0 opacity-0 scale-75'
        }`}
      />
    </div>
  );
};

export default CuteTuxPeek;
