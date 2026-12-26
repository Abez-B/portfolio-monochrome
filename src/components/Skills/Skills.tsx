import React from 'react';
import { useCMS } from '../../cms/CMSContext';

const Skills: React.FC = () => {
  const { cmsData } = useCMS();

  return (
    <section id="skills" className="text-[var(--text)] py-6 md:py-12 px-4 relative z-10">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8 sm:mb-10">
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight mb-2 font-display text-[var(--text)]">
            Technical Toolkit
          </h1>
          <p className="text-[var(--text-muted)] text-sm sm:text-base max-w-2xl text-balance">
            Core capabilities spanning Linux systems administration, virtualization, DevOps pipelines, and full-stack software engineering.
          </p>
        </div>

        <div className="border-t border-[var(--border)]">
          {cmsData.skillCategories.map((category) => (
            <div
              key={category.id}
              className="py-5 sm:py-6 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-8 items-baseline border-b border-[var(--border)]"
            >
              <h2 className="md:col-span-4 text-base sm:text-lg font-bold tracking-tight font-display text-[var(--text)]">
                {category.title}
              </h2>

              <p className="md:col-span-8 text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                {category.skills.map((skill) => skill.name).join(', ')}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Skills;
