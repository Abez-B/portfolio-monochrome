import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';

import HeroPortrait3D from './HeroPortrait3D';
import { useCMS } from '../../cms/CMSContext';

const TERRACOTTA_LINK_CLASS =
  'font-medium text-[var(--accent)] underline underline-offset-4 decoration-[var(--accent)]/60 hover:decoration-current transition-colors';

const Hero: React.FC = () => {
  const { cmsData } = useCMS();
  const { hero } = cmsData;
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  const handleExploreProjects = () => {
    const targetId = hero.ctaTarget || 'featured-work';
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth', block: 'start' });
    } else {
      navigate('/projects');
    }
  };

  return (
    <section
      id="hero"
      className="text-[var(--text)] pt-3 pb-6 md:pt-12 md:pb-12 px-4 relative z-10"
    >
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-center">
          {/* Left Editorial Intro — Simple & Human */}
          <div className="md:col-span-7 text-left">
            <h1 className="text-4xl sm:text-5xl md:text-[3.25rem] font-extrabold leading-[1.08] tracking-tight font-display text-balance mb-3 text-[var(--text)]">
              Hey, I&apos;m Bharath!
            </h1>

            <p className="text-lg sm:text-xl md:text-2xl font-medium text-[var(--text)] leading-snug mb-3 text-balance">
              I love Linux and AI.
            </p>

            <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed max-w-lg mb-6 sm:mb-7">
              Final-year IT student at GCE Erode &amp; incoming AI Engineering Intern at{' '}
              <a
                href="https://www.finequs.com"
                target="_blank"
                rel="noopener noreferrer"
                className={TERRACOTTA_LINK_CLASS}
              >
                Finequs
              </a>
              . Building AI pipelines and open-source Linux tools.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-4">
              <button
                type="button"
                onClick={handleExploreProjects}
                className="px-4 py-2 sm:px-5 sm:py-2.5 rounded-lg text-sm font-semibold bg-[var(--text)] text-[var(--bg)] hover:opacity-90 transition-opacity"
              >
                Explore projects
              </button>

              {hero.resumeUrl && (
                <a
                  href={hero.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-btn px-4 py-2 sm:px-5 sm:py-2.5 rounded-lg text-sm font-semibold"
                >
                  Résumé
                </a>
              )}

              <Link
                to="/contact"
                className="editorial-link px-1.5 py-2 text-sm font-semibold"
              >
                Contact
              </Link>
            </div>
          </div>

          {/* Right Portrait Cutout + 10s Tux */}
          <div className="md:col-span-5 flex flex-col items-center">
            <HeroPortrait3D avatarUrl={hero.avatarUrl} alt={hero.name} />
          </div>
        </div>

        {/* Short Timeline */}
        <div className="mt-8 md:mt-14 pt-6 md:pt-8 border-t border-[var(--border)]">
          <h2 className="text-lg sm:text-xl font-bold tracking-tight font-display mb-4 text-[var(--text)]">
            A brief timeline
          </h2>

          <ul className="divide-y divide-[var(--border)]">
            <li className="py-3 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-6">
              <span className="font-mono text-xs sm:text-sm tabular-nums text-[var(--text-muted)] sm:w-36 shrink-0 whitespace-nowrap">
                Dec 2026–Mar 2027
              </span>
              <p className="text-sm sm:text-base text-[var(--text-muted)]">
                <strong className="font-semibold text-[var(--text)]">AI Engineering Intern</strong> at{' '}
                <a
                  href="https://www.finequs.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={TERRACOTTA_LINK_CLASS}
                >
                  Finequs
                </a>
                {' '}(Flocamo, Chennai).
              </p>
            </li>

            <li className="py-3 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-6">
              <span className="font-mono text-xs sm:text-sm tabular-nums text-[var(--text-muted)] sm:w-36 shrink-0 whitespace-nowrap">
                Jun–Jul 2026
              </span>
              <p className="text-sm sm:text-base text-[var(--text-muted)]">
                <strong className="font-semibold text-[var(--text)]">Junior AI Engineer Intern</strong> at Techedusy (SIGMA offline voice AI).
              </p>
            </li>

            <li className="py-3 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-6">
              <span className="font-mono text-xs sm:text-sm tabular-nums text-[var(--text-muted)] sm:w-36 shrink-0 whitespace-nowrap">
                2024–now
              </span>
              <p className="text-sm sm:text-base text-[var(--text-muted)]">
                <strong className="font-semibold text-[var(--text)]">FOSS Club Lead</strong> at GCE Erode —{' '}
                <Link to="/experience" className={TERRACOTTA_LINK_CLASS}>
                  more experience
                </Link>
                .
              </p>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
};

export default Hero;
