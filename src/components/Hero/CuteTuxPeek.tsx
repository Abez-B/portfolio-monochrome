import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import tuxOfficial from '../../assets/images/tux-official.svg';

export interface CuteTuxPeekProps {
  isInView?: boolean;
  greetings?: readonly string[];
}

export const TUX_GREETINGS = [
  'Hi!',
  'வணக்கம்!',
  'నమస్తే!',
  'ನಮಸ್ಕಾರ!',
  'നമസ്കാരം!',
  'नमस्ते!',
  'Moi!',
  '¡Hola!',
  'Salut!',
  'Hallo!',
  'こんにちは!',
  '안녕!',
  'Ciao!',
  'Olá!',
] as const;

const INITIAL_PEEK_DELAY_MS = 1200;
const POP_INTERVAL_MS = 10000;
const POP_DURATION_MS = 4200;
const REDUCED_MOTION_CYCLE_MS = 4000;

export const CuteTuxPeek: React.FC<CuteTuxPeekProps> = ({
  isInView = true,
  greetings,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const activeGreetings =
    greetings && greetings.length > 0 ? greetings : TUX_GREETINGS;
  const [isPopped, setIsPopped] = useState(false);
  const [greetingIndex, setGreetingIndex] = useState(0);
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

  const greetingCount = activeGreetings.length;

  const triggerPop = useCallback(
    (advanceLanguage: boolean) => {
      if (hideTimerRef.current !== null) {
        clearTimeout(hideTimerRef.current);
      }
      if (advanceLanguage) {
        setGreetingIndex((prev) => (prev + 1) % greetingCount);
      }
      setIsPopped(true);
      hideTimerRef.current = setTimeout(() => {
        setIsPopped(false);
        hideTimerRef.current = null;
      }, POP_DURATION_MS);
    },
    [greetingCount]
  );

  useEffect(() => {
    setGreetingIndex((prev) => (prev >= greetingCount ? 0 : prev));
  }, [greetingCount]);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const handleVisibility = () => setIsDocumentHidden(document.hidden);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  useEffect(() => {
    if (!isInView || isDocumentHidden) {
      clearTimers();
      if (!prefersReducedMotion) setIsPopped(false);
      return undefined;
    }

    if (prefersReducedMotion) {
      intervalRef.current = setInterval(() => {
        setGreetingIndex((prev) => (prev + 1) % greetingCount);
      }, REDUCED_MOTION_CYCLE_MS);
      return () => clearTimers();
    }

    initialTimerRef.current = setTimeout(() => {
      initialTimerRef.current = null;
      triggerPop(false);
    }, INITIAL_PEEK_DELAY_MS);

    intervalRef.current = setInterval(() => {
      triggerPop(true);
    }, POP_INTERVAL_MS);

    return () => clearTimers();
  }, [prefersReducedMotion, isInView, isDocumentHidden, triggerPop, clearTimers, greetingCount]);

  const visible = prefersReducedMotion || isPopped;
  const greeting = activeGreetings[greetingIndex % greetingCount];

  return (
    <div
      className="relative flex flex-col items-center select-none pointer-events-none"
      aria-hidden="true"
    >
      {/* Clean multilingual speech bubble floating cleanly in front of Tux above laptop/hand */}
      <div
        data-testid="tux-greeting-bubble"
        className={`mb-1 -translate-x-1 px-2.5 py-0.5 whitespace-nowrap rounded-full border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)] text-[11px] font-semibold tracking-normal shadow-sm transition-all duration-300 ${
          visible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-2 scale-90'
        }`}
      >
        {greeting}
      </div>

      {/* Shoulder/hand-clipped container keeps Tux peeking head/chest over right hand/arm */}
      <div className="w-[80px] sm:w-[90px] h-[62px] sm:h-[70px] overflow-hidden flex items-start justify-center">
        <img
          src={tuxOfficial}
          alt=""
          width={90}
          height={107}
          decoding="async"
          className={`w-[80px] sm:w-[90px] max-w-none h-auto origin-bottom-right transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            visible
              ? 'translate-x-0 translate-y-0.5 -rotate-[10deg] opacity-100 scale-100'
              : 'translate-x-4 translate-y-8 rotate-0 opacity-0 scale-75'
          }`}
        />
      </div>
    </div>
  );
};

export default CuteTuxPeek;
