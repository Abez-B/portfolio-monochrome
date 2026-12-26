import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  FileJson,
  GitBranch,
  Globe,
  MessageSquare,
  Printer,
  Terminal,
  Type,
} from 'lucide-react';
import { Project } from '../../cms/types';

interface ProjectCardProps {
  project: Project;
}

const ProjectEmblem: React.FC<{ project: Project }> = ({ project }) => {
  const id = project.id;
  const slug = project.slug || '';

  if (id === 'proj-1' || slug === 'thirukkural-daily-widget') {
    return <BookOpen className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />;
  }
  if (id === 'proj-2' || slug === 'tamil-technical-lexicon-ocr') {
    return <FileJson className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />;
  }
  if (id === 'proj-3' || slug === 'ezhuthurukal-font-platform') {
    return <Type className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />;
  }
  if (id === 'proj-4' || slug === 'smart-linux-system-health-monitor') {
    return <Activity className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />;
  }
  if (id === 'proj-5' || slug === 'foss-gcee-website') {
    return <GitBranch className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />;
  }
  if (id === 'proj-6' || slug === 'sixhuma-realtime-event-chat') {
    return <MessageSquare className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />;
  }
  if (id === 'proj-7' || slug === 'bureprint-local-printing-app') {
    return <Printer className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />;
  }
  if (id === 'proj-8' || slug === 'gcee-college-website') {
    return <Globe className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />;
  }

  switch (project.category) {
    case 'Open Source':
      return <BookOpen className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />;
    case 'AI/ML':
      return <FileJson className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />;
    case 'Web':
      return <Type className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />;
    case 'Systems':
      return <Terminal className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />;
    case 'Community':
      return <GitBranch className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />;
    default:
      return <Terminal className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />;
  }
};

const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const [logoFailed, setLogoFailed] = useState(false);
  const caseStudyPath = `/projects/${project.slug || project.id}`;
  const techCue = (project.technologies || []).slice(0, 3).join(', ');
  const hasLogo = Boolean(project.logo) && !logoFailed;

  const badgeSurfaceClass =
    hasLogo && project.logoSurface === 'light'
      ? 'border border-[var(--border)] bg-[#F8F7F4] p-1.5'
      : hasLogo && project.logoSurface === 'dark'
        ? 'border border-[var(--border)] bg-[#111111] p-0 overflow-hidden'
        : hasLogo && project.logoSurface === 'flush'
          ? 'border border-transparent bg-transparent p-0 overflow-hidden'
          : hasLogo
            ? 'border border-[var(--border)] bg-[var(--surface-hover)] p-1.5 overflow-hidden'
            : 'border border-[var(--border)] bg-[var(--surface-hover)] text-[var(--text)] group-hover:text-[var(--accent)]';

  return (
    <Link
      to={caseStudyPath}
      className="group editorial-tile perspective-card flex items-start gap-3.5 sm:gap-4 p-4 sm:p-5 rounded-xl border border-[var(--border)] hover:border-[var(--border-strong)] hover:-translate-y-0.5"
    >
      <div
        className={`w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-lg flex items-center justify-center group-hover:border-[var(--accent)] transition-colors duration-200 ${badgeSurfaceClass}`}
        aria-hidden="true"
      >
        {hasLogo ? (
          <img
            src={project.logo}
            alt=""
            loading="lazy"
            decoding="async"
            onError={() => setLogoFailed(true)}
            className={
              project.logoSurface === 'dark' || project.logoSurface === 'flush'
                ? 'w-full h-full object-cover'
                : 'w-full h-full object-contain'
            }
          />
        ) : (
          <ProjectEmblem project={project} />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="font-display text-base sm:text-lg font-bold leading-snug tracking-tight text-[var(--text)]">
          {project.title}
        </h3>
        <p className="text-xs sm:text-sm text-[var(--text-muted)] line-clamp-2 leading-relaxed mt-1">
          {project.description}
        </p>
        {techCue && (
          <p className="font-mono text-[11px] text-[var(--text-muted)] mt-2 truncate">
            {techCue}
          </p>
        )}
      </div>
    </Link>
  );
};

export default ProjectCard;
