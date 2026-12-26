import React from 'react';
import { Link } from 'react-router-dom';
import ProjectCard from './ProjectCard';
import { useCMS } from '../../cms/CMSContext';

interface ProjectsProps {
  featuredOnly?: boolean;
}

const Projects: React.FC<ProjectsProps> = ({ featuredOnly = false }) => {
  const { cmsData } = useCMS();
  const projects = cmsData.projects;
  const displayedProjects = featuredOnly ? projects.slice(0, 4) : projects;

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
                {cmsData.pages.projectsHeading}
              </h2>
            ) : (
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-display">
                {cmsData.pages.projectsHeading}
              </h1>
            )}
            <p className="text-[var(--text-muted)] text-sm sm:text-base mt-2 max-w-2xl leading-relaxed text-balance">
              {cmsData.pages.projectsSubheading}
            </p>
          </div>

          {featuredOnly && (
            <Link
              to="/projects"
              className="editorial-link text-xs sm:text-sm font-mono font-semibold shrink-0 self-start sm:self-auto"
            >
              {cmsData.pages.projectsViewAllLabel}
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displayedProjects.map((project, index) => (
            <ProjectCard key={project.id || index} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Projects;
