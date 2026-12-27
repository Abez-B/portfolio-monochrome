import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Heart } from 'lucide-react';
import { ABI_LOVE_GIFS, LoveGifItem } from '../../data/abiLoveGifs';
import { ThemeToggle } from '../ThemeToggle';
import { WindSunflower } from '../WindSunflower';
import crownThumbSrc from '../../assets/images/sunflower/crown.png';

const CYCLE_INTERVAL_MS = 3800;

interface AbiSecretProps {
  gifs?: LoveGifItem[];
}

const AbiSecret: React.FC<AbiSecretProps> = ({ gifs = ABI_LOVE_GIFS }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const safeGifs = useMemo(() => (gifs.length > 0 ? gifs : []), [gifs]);
  const currentGif = safeGifs[activeIndex % Math.max(1, safeGifs.length)];

  // Preload next GIF seamlessly for smooth transitions
  useEffect(() => {
    if (safeGifs.length <= 1 || typeof Image === 'undefined') return;
    const nextItem = safeGifs[(activeIndex + 1) % safeGifs.length];
    if (nextItem?.src) {
      const preload = new Image();
      preload.referrerPolicy = 'no-referrer';
      preload.src = nextItem.src;
    }
  }, [activeIndex, safeGifs]);

  // Auto-cycle continuously through all love GIFs
  useEffect(() => {
    if (safeGifs.length <= 1 || isHovered) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) return undefined;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % safeGifs.length);
    }, CYCLE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [safeGifs.length, isHovered]);

  const handleImgError = () => {
    if (safeGifs.length > 1) {
      setActiveIndex((prev) => (prev + 1) % safeGifs.length);
    }
  };

  return (
    <div className="studio-canvas relative min-h-[112vh] text-[var(--text)] font-sans transition-colors duration-200 flex flex-col justify-between overflow-x-clip">
      <Helmet>
        <title>Love You Abinaya</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <header className="relative z-20 flex items-center justify-between px-4 sm:px-8 pt-4 sm:pt-5">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--border)] bg-[var(--surface-card)] backdrop-blur-sm">
          <img
            src={crownThumbSrc}
            alt=""
            aria-hidden="true"
            className="w-4 h-4 rounded-full object-cover"
          />
          <span className="font-mono text-[11px] tracking-wide text-[var(--text-muted)]">
            just for you, abi
          </span>
        </div>

        <ThemeToggle compact />
      </header>

      <main className="relative z-10 flex-1 flex items-center px-4 sm:px-8 pt-4 sm:pt-6 pb-48 sm:pb-24">
        <div className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-9 xl:col-span-8 lg:pr-10 space-y-5">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--accent)]">
                <Heart
                  className="w-3.5 h-3.5 fill-current animate-pulse"
                  aria-hidden="true"
                />
                <span>our little sunflower corner</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight leading-[1.06] text-[var(--text)]">
                Love You{' '}
                <span className="bg-gradient-to-r from-[#E07A5F] via-[#F59E0B] to-[#E07A5F] bg-clip-text text-transparent">
                  Abinaya
                </span>
              </h1>
            </div>

            {currentGif && (
              <div
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className="editorial-tile rounded-2xl p-2.5 sm:p-3.5 border border-[var(--border-strong)] shadow-2xl w-full max-w-2xl"
              >
                <div className="relative flex items-center justify-center rounded-xl overflow-hidden bg-[var(--bg)]/55">
                  <img
                    key={currentGif.id}
                    src={currentGif.src}
                    alt={currentGif.alt}
                    referrerPolicy="no-referrer"
                    onError={handleImgError}
                    className="w-full h-[320px] sm:h-[430px] lg:h-[470px] object-contain rounded-lg block"
                  />
                </div>
              </div>
            )}

            <p className="font-mono text-[11px] text-[var(--text-muted)]">
              scroll or swipe anytime to watch the sunflower breeze drift.
            </p>
          </div>
        </div>
      </main>

      <WindSunflower />
    </div>
  );
};

export default AbiSecret;
