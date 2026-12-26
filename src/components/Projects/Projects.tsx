import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import ProjectCard from './ProjectCard';
import { useCMS } from '../../cms/CMSContext';

interface ProjectsProps {
  featuredOnly?: boolean;
}

const DEFAULT_CATEGORY_ORDER = ['All', 'Open Source', 'AI/ML', 'Web', 'Systems', 'Community'];

const Projects: React.FC<ProjectsProps> = ({ featuredOnly = false }) => {
  const { cmsData } = useCMS();
  const [filter, setFilter] = useState<string>('All');

  const projects = cmsData.projects;

  const categories = useMemo(() => {
    const dynamicCategories = projects.map((p) => p.category).filter(Boolean);
    const extras = dynamicCategories.filter((cat) => !DEFAULT_CATEGORY_ORDER.includes(cat));
    return [...DEFAULT_CATEGORY_ORDER, ...Array.from(new Set(extras))];
  }, [projects]);

  const displayedProjects = featuredOnly
    ? projects.slice(0, 4)
    : projects.filter((project) => (filter === 'All' ? true : project.category === filter));

  return (
    <section
      id={featuredOnly ? 'featured-work' : 'projects'}
      className="text-[var(--text)] py-6 md:py-12 px-4 relative z-10"
    >
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-6 sm:mb-8">
          <div>
            {featuredOnly ? (
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-display">
                Projects
              </h2>
            ) : (
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-display">
                Projects
              </h1>
            )}
            <p className="text-[var(--text-muted)] text-sm sm:text-base mt-2 max-w-2xl leading-relaxed text-balance">
              Open-source utilities, Linux tooling, OCR data pipelines, and web software I&apos;ve built.
              Select any project to inspect its architecture and implementation notes.
            </p>
          </div>

          {featuredOnly && (
            <Link
              to="/projects"
              className="editorial-link text-xs sm:text-sm font-mono font-semibold shrink-0 self-start sm:self-auto"
            >
              View all
            </Link>
          )}
        </div>

        {!featuredOnly && (
          <div
            className="flex flex-wrap gap-2 mb-8"
            role="group"
            aria-label="Filter projects by category"
          >
            {categories.map((cat) => {
              const active = filter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  aria-pressed={active}
                  className={`px-3.5 py-1.5 rounded-lg font-mono text-xs transition-colors duration-150 border ${
                    active
                      ? 'bg-[var(--text)] text-[var(--bg)] border-transparent font-semibold'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        {displayedProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {displayedProjects.map((project, index) => (
              <ProjectCard key={project.id || index} project={project} />
            ))}
          </div>
        ) : (
          <div className="py-10 px-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-center">
            <p className="text-sm text-[var(--text-muted)] mb-3">
              No projects match the &ldquo;{filter}&rdquo; category yet.
            </p>
            <button
              type="button"
              onClick={() => setFilter('All')}
              className="px-4 py-2 rounded-lg font-mono text-xs font-semibold bg-[var(--text)] text-[var(--bg)]"
            >
              Show all projects
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default Projects;
