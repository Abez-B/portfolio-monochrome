import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import portraitCutout from '../../assets/images/portrait-cutout.png';
import { CuteTuxPeek } from './CuteTuxPeek';
import { useCMS } from '../../cms/CMSContext';

interface HeroPortrait3DProps {
  avatarUrl?: string;
  alt?: string;
}

const MAX_TILT_DEG = 5;

const HeroPortrait3D: React.FC<HeroPortrait3DProps> = ({
  avatarUrl,
  alt = 'Bharath Kumar P',
}) => {
  const { cmsData } = useCMS();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isInView, setIsInView] = useState(true);

  const portraitSrc = avatarUrl || portraitCutout;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setIsInView(entries[0].isIntersecting);
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion && stageRef.current) {
      stageRef.current.style.transform = 'none';
      setIsHovered(false);
    }
  }, [prefersReducedMotion]);

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType === 'touch') return;
    setIsHovered(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType === 'touch') return;
    const stage = stageRef.current;
    if (!stage) return;

    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    const rotateY = (nx * MAX_TILT_DEG * 2).toFixed(2);
    const rotateX = (-ny * MAX_TILT_DEG * 2).toFixed(2);

    stage.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    if (stageRef.current && !prefersReducedMotion) {
      stageRef.current.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-[230px] sm:max-w-[260px] mx-auto md:-translate-x-16 lg:-translate-x-24 xl:-translate-x-28 select-none"
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div
        ref={stageRef}
        className="relative w-full flex items-end justify-center"
        style={{
          transformStyle: 'preserve-3d',
          transform: prefersReducedMotion
            ? 'none'
            : 'perspective(1000px) rotateX(0deg) rotateY(0deg)',
          transition: prefersReducedMotion
            ? 'none'
            : isHovered
              ? 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1)'
              : 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* Official Linux Tux peeking up from behind Bharath's right hand & laptop (z-0 behind cutout) */}
        {cmsData.widgets.enableTux && (
          <div className="absolute top-[42%] left-[11%] sm:top-[42%] sm:left-[12%] z-0">
            <CuteTuxPeek isInView={isInView} greetings={cmsData.widgets.tuxGreetings} />
          </div>
        )}

        {/* Pure transparent cutout of Bharath (no card, no border, no text) */}
        <img
          src={portraitSrc}
          alt={alt}
          width={240}
          height={479}
          decoding="async"
          className="relative z-10 w-full h-auto block"
        />
      </div>
    </div>
  );
};

export default HeroPortrait3D;
