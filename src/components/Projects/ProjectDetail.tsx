import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { ArrowLeft, ArrowUpRight, Download } from 'lucide-react';
import { useCMS } from '../../cms/CMSContext';
import ProjectVisual from './ProjectVisual';

const cleanField = (value?: string): string => {
  if (!value) return '';
  const stripped = value.replace(/\s*\[Add [^\]]*\]/gi, '').trim();
  if (!stripped || /pending\.?$/i.test(stripped)) {
    return '';
  }
  return stripped;
};

const ProjectDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { cmsData } = useCMS();

  const projectIndex = cmsData.projects.findIndex(
    (p) => p.slug === slug || p.id === slug
  );
  const project = projectIndex >= 0 ? cmsData.projects[projectIndex] : null;

  if (!project) {
    return (
      <section className="py-16 px-4 text-[var(--text)]">
        <div className="max-w-3xl mx-auto border border-[var(--border)] bg-[var(--surface)] rounded-xl p-8 text-center">
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display mb-3">
            Project not found
          </h1>
          <p className="text-sm text-[var(--text-muted)] mb-6">
            The requested case study could not be located.
          </p>
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold bg-[var(--text)] text-[var(--bg)]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Projects</span>
          </Link>
        </div>
      </section>
    );
  }

  const nextProject = cmsData.projects[(projectIndex + 1) % cmsData.projects.length];

  const role = cleanField(project.role);
  const timeframe = cleanField(project.timeframe);
  const hasLiveDemo = Boolean(project.liveDemo && project.liveDemo !== '#');
  const isApkDownload = hasLiveDemo && /\.apk(?:$|[?#])/i.test(project.liveDemo);
  const hasGithubRepo = Boolean(project.githubRepo && project.githubRepo !== '#');

  const sections = [
    { heading: 'Context', body: cleanField(project.context) },
    { heading: 'Problem & Constraints', body: cleanField(project.problem) },
    { heading: 'Architecture & Decisions', body: cleanField(project.decisions) },
    { heading: 'Outcome', body: cleanField(project.outcome) },
  ].filter((item) => item.body.length > 0);

  return (
    <article className="text-[var(--text)] py-6 md:py-12 px-4 relative z-10">
      <Helmet>
        <title>{`${project.title} | ${cmsData.hero.name}`}</title>
        <meta name="description" content={project.description} />
      </Helmet>

      <div className="max-w-5xl mx-auto">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 font-mono text-xs text-[var(--text-muted)] hover:text-[var(--text)] mb-4 sm:mb-6 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to projects</span>
        </Link>

        {/* Editorial Title & Lead */}
        <header className="mb-5 sm:mb-8">
          <h1 className="text-3xl sm:text-5xl font-extrabold font-display tracking-tight mb-3 sm:mb-4 text-balance">
            {project.title}
          </h1>
          <p className="text-[var(--text-muted)] text-base sm:text-lg leading-relaxed max-w-3xl text-balance">
            {project.description}
          </p>
        </header>

        {/* Compact Mobile Metadata & Live Action Bar */}
        <div className="lg:hidden mb-6 pb-5 border-b border-[var(--border)] space-y-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
            {role && (
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  Role:
                </span>
                <span className="font-medium text-[var(--text)]">{role}</span>
              </div>
            )}
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                Category:
              </span>
              <span className="font-medium text-[var(--text)]">
                {project.category}
              </span>
            </div>
          </div>

          {(hasLiveDemo || hasGithubRepo) && (
            <div className="flex flex-wrap items-center gap-2">
              {hasLiveDemo && (
                <a
                  href={project.liveDemo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[36px] rounded-lg text-xs font-bold bg-[var(--text)] text-[var(--bg)] hover:opacity-90 transition-opacity"
                >
                  <span>{isApkDownload ? 'Download APK' : 'Live Deployment'}</span>
                  {isApkDownload ? (
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </a>
              )}
              {hasGithubRepo && (
                <a
                  href={project.githubRepo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-btn gap-1.5 px-3.5 py-2 min-h-[36px] rounded-lg text-xs font-semibold"
                >
                  <span>Source Code</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </div>

        {/* Hero Visual Stage (Full-color screenshot or bespoke interactive domain specimen) */}
        <div className="mb-8 sm:mb-10">
          <ProjectVisual project={project} />
        </div>

        {/* Open 2-Column Editorial Case Study + Metadata Rail */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Case Study Narrative */}
          <div className="lg:col-span-8 space-y-8">
            {sections.map((section) => (
              <section
                key={section.heading}
                className="pb-6 border-b border-[var(--border)] last:border-b-0 last:pb-0"
              >
                <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[var(--text)] mb-2.5">
                  {section.heading}
                </h2>
                <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                  {section.body}
                </p>
              </section>
            ))}
          </div>

          {/* Metadata Rail */}
          <aside
            aria-label="Project metadata"
            className="lg:col-span-4 lg:sticky lg:top-24 border-t lg:border-t-0 lg:border-l border-[var(--border)] pt-6 lg:pt-0 lg:pl-8 space-y-6"
          >
            <dl className="space-y-5">
              {role && (
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    Role
                  </dt>
                  <dd className="text-sm font-medium text-[var(--text)]">
                    {role}
                  </dd>
                </div>
              )}

              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] mb-1">
                  Category
                </dt>
                <dd className="text-sm font-medium text-[var(--text)]">
                  {project.category}
                </dd>
              </div>

              {timeframe && (
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    Timeframe
                  </dt>
                  <dd className="text-sm font-medium text-[var(--text)]">
                    {timeframe}
                  </dd>
                </div>
              )}

              {project.technologies && project.technologies.length > 0 && (
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] mb-2">
                    Stack
                  </dt>
                  <dd>
                    <ul className="flex flex-wrap gap-1.5">
                      {project.technologies.map((tech, idx) => (
                        <li
                          key={idx}
                          className="font-mono text-xs px-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
            </dl>

            {(hasLiveDemo || hasGithubRepo) && (
              <div className="pt-4 border-t border-[var(--border)] flex flex-col gap-2.5">
                {hasLiveDemo && (
                  <a
                    href={project.liveDemo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-between px-4 py-2.5 rounded-lg text-xs sm:text-sm font-bold bg-[var(--text)] text-[var(--bg)] hover:opacity-90 transition-opacity"
                  >
                    <span>{isApkDownload ? 'Download APK' : 'Live Deployment'}</span>
                    {isApkDownload ? (
                      <Download className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    )}
                  </a>
                )}
                {hasGithubRepo && (
                  <a
                    href={project.githubRepo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="editorial-btn justify-between px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold"
                  >
                    <span>Source Code</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                )}
              </div>
            )}
          </aside>
        </div>

        {/* Next Case Study Navigation */}
        {nextProject && nextProject.id !== project.id && (
          <div className="mt-12 pt-6 border-t border-[var(--border)] flex justify-between items-center gap-4">
            <span className="font-mono text-xs text-[var(--text-muted)]">
              Next Case Study
            </span>
            <Link
              to={`/projects/${nextProject.slug || nextProject.id}`}
              className="editorial-link font-display text-sm sm:text-base font-bold"
            >
              {nextProject.title}
            </Link>
          </div>
        )}
      </div>
    </article>
  );
};

export default ProjectDetail;
