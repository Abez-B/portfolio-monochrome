import React from 'react';
import { useCMS } from '../../cms/CMSContext';

const formatDateRange = (date: string): string => date.replace(/\s-\s/g, ' – ');

const Experience: React.FC = () => {
  const { cmsData } = useCMS();
  const experienceData = cmsData.experience;
  const educationData = cmsData.education;

  return (
    <section id="experience" className="text-[var(--text)] py-6 md:py-12 px-4 relative z-10">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8 sm:mb-10">
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight mb-2 font-display text-[var(--text)]">
            Experience &amp; Education
          </h1>
          <p className="text-[var(--text-muted)] text-sm sm:text-base max-w-2xl text-balance">
            Engineering leadership, open-source community building, and undergraduate computer science foundations.
          </p>
        </div>

        <div className="space-y-10 sm:space-y-12 max-w-4xl">
          {experienceData.length > 0 && (
            <div>
              <h2 className="text-lg sm:text-xl font-bold mb-4 font-display tracking-tight text-[var(--text)]">
                Experience &amp; Leadership
              </h2>
              <div className="border-t border-[var(--border)]">
                {experienceData.map((item, index) => (
                  <article
                    key={item.id || index}
                    className="py-5 sm:py-6 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-8 items-baseline border-b border-[var(--border)]"
                  >
                    <div className="sm:col-span-3">
                      <span className="font-mono text-xs sm:text-sm tabular-nums text-[var(--text-muted)]">
                        {formatDateRange(item.date)}
                      </span>
                    </div>

                    <div className="sm:col-span-9">
                      <h3 className="text-base sm:text-lg font-bold text-[var(--text)] font-display tracking-tight">
                        {item.title}
                      </h3>
                      <p className="text-sm font-medium text-[var(--accent)] mt-0.5 mb-2">
                        {item.company}
                      </p>
                      <p className="text-sm text-[var(--text-muted)] leading-relaxed text-balance">
                        {item.description}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {educationData.length > 0 && (
            <div>
              <h2 className="text-lg sm:text-xl font-bold mb-4 font-display tracking-tight text-[var(--text)]">
                Education
              </h2>
              <div className="border-t border-[var(--border)]">
                {educationData.map((item, index) => (
                  <article
                    key={item.id || index}
                    className="py-5 sm:py-6 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-8 items-baseline border-b border-[var(--border)]"
                  >
                    <div className="sm:col-span-3">
                      <span className="font-mono text-xs sm:text-sm tabular-nums text-[var(--text-muted)]">
                        {formatDateRange(item.date)}
                      </span>
                    </div>

                    <div className="sm:col-span-9">
                      <h3 className="text-base sm:text-lg font-bold text-[var(--text)] font-display tracking-tight">
                        {item.title}
                      </h3>
                      <p className="text-sm font-medium text-[var(--accent)] mt-0.5 mb-2">
                        {item.institution}
                      </p>
                      <p className="text-sm text-[var(--text-muted)] leading-relaxed text-balance">
                        {item.description}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Experience;
