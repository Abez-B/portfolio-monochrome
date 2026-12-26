import React, { useContext } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useCMS } from '../../cms/CMSContext';
import { ThemeContext } from '../../context/ThemeContext';
import portraitCutout from '../../assets/images/portrait-cutout.png';
import memeTuxLight from '../../assets/images/meme-tux-light.png';
import memeTuxDark from '../../assets/images/meme-tux-dark.png';

interface AboutProps {
  hidePortrait?: boolean;
}

const About: React.FC<AboutProps> = ({ hidePortrait = false }) => {
  const { cmsData } = useCMS();
  const { about, hero } = cmsData;
  const { theme } = useContext(ThemeContext);
  const isDark = theme === 'dark';

  return (
    <section id="about" className="text-[var(--text)] py-6 md:py-12 px-4 relative z-10">
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-start">
          {/* Left Editorial Prose */}
          <div className="md:col-span-7 space-y-5">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-display">
              {about.heading}
            </h1>

            <p className="text-[var(--text)] text-base sm:text-lg leading-relaxed max-w-[65ch]">
              {about.bio1}
            </p>

            <p className="text-[var(--text-muted)] text-sm sm:text-base leading-relaxed max-w-[65ch]">
              {about.bio2}
            </p>

            {about.customSections &&
              about.customSections.map((sec) => (
                <div key={sec.id} className="pt-2">
                  <h2 className="text-base sm:text-lg font-bold text-[var(--text)] font-display mb-1.5">
                    {sec.title}
                  </h2>
                  <p className="text-[var(--text-muted)] text-sm leading-relaxed max-w-[65ch]">
                    {sec.description}{' '}
                    {sec.link && (
                      <a
                        href={sec.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="editorial-link inline-flex items-center gap-1 font-medium font-mono text-xs ml-1"
                      >
                        <span>{sec.link.replace(/^https?:\/\//, '')}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </p>
                </div>
              ))}
          </div>

          {/* Right Column: FOSS Club note + Flork & Tux meme (or cutout portrait on /about) */}
          <div className="md:col-span-5 space-y-6">
            {!hidePortrait && (
              <div className="flex justify-center md:justify-start">
                <img
                  src={hero.avatarUrl || portraitCutout}
                  alt={hero.name}
                  width={240}
                  height={479}
                  loading="lazy"
                  decoding="async"
                  className="w-44 sm:w-52 h-auto block"
                />
              </div>
            )}

            {about.fossgceeTitle && (
              <div className="pt-4 border-t border-[var(--border)]">
                <h2 className="text-base sm:text-lg font-bold mb-2 text-[var(--text)] font-display">
                  {about.fossgceeTitle}
                </h2>
                <p className="text-[var(--text-muted)] text-sm leading-relaxed mb-3">
                  {about.fossgceeDescription}
                </p>
                {about.fossgceeLink && (
                  <a
                    href={about.fossgceeLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="editorial-link inline-flex items-center gap-1 font-medium font-mono text-xs"
                  >
                    <span>{about.fossgceeLink.replace(/^https?:\/\//, '')}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            )}

            {/* Single Flork + Tux meme blended cleanly onto canvas (no extra meme section) */}
            <div className="flex justify-center md:justify-end pt-2">
              <img
                src={isDark ? memeTuxDark : memeTuxLight}
                alt="Flork holding Tux the Linux penguin"
                width={1232}
                height={1277}
                decoding="async"
                className="w-32 sm:w-40 h-auto select-none pointer-events-none"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
