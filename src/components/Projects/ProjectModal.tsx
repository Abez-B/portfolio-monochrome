import React, { useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { Project } from '../../cms/types';
import ProjectVisual from './ProjectVisual';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

const cleanTimeframe = (value?: string): string => {
  if (!value) return '';
  const trimmed = value.trim();
  if (!trimmed || /pending\.?$/i.test(trimmed)) return '';
  return trimmed;
};

const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose }) => {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (project) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      document.body.style.overflow = 'hidden';
      const timer = window.setTimeout(() => closeButtonRef.current?.focus(), 20);

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose();
        }
      };
      window.addEventListener('keydown', handleKeyDown);

      return () => {
        window.clearTimeout(timer);
        document.body.style.overflow = '';
        window.removeEventListener('keydown', handleKeyDown);
        previousFocusRef.current?.focus();
      };
    } else {
      document.body.style.overflow = '';
    }
  }, [project, onClose]);

  if (typeof document === 'undefined') return null;

  const timeframe = project ? cleanTimeframe(project.timeframe) : '';

  return ReactDOM.createPortal(
    <AnimatePresence>
      {project && (
        <motion.div
          className="fixed inset-0 z-[99999] flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md cursor-pointer overflow-y-auto"
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <motion.div
            className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto cursor-default p-6 sm:p-8 rounded-2xl shadow-2xl border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)]"
            initial={shouldReduceMotion ? false : { scale: 0.96, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { scale: 0.96, opacity: 0, y: 10 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
          >
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              className="editorial-btn absolute top-4 right-4 w-9 h-9 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] z-20"
              aria-label="Close project modal"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--text-muted)] mb-2 pr-10">
              <span>{project.category}</span>
              {timeframe && <span>· {timeframe}</span>}
              {project.role && <span>· {project.role}</span>}
            </div>

            <h2
              id="project-modal-title"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-5 pr-10 break-words font-display"
            >
              {project.title}
            </h2>

            <div className="mb-5">
              <ProjectVisual project={project} compact />
            </div>

            <p className="text-sm sm:text-base leading-relaxed text-[var(--text-muted)] mb-5 text-balance">
              {project.description}
            </p>

            {project.technologies && project.technologies.length > 0 && (
              <div className="mb-6">
                <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-[var(--text-muted)] mb-2">
                  Stack
                </h3>
                <ul className="flex flex-wrap gap-1.5">
                  {project.technologies.map((tech, index) => (
                    <li
                      key={index}
                      className="text-xs font-mono px-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--surface-hover)] text-[var(--text)]"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-4 border-t border-[var(--border)]">
              <Link
                to={`/projects/${project.slug || project.id}`}
                onClick={onClose}
                className="flex-1 text-center py-2.5 px-4 rounded-lg text-sm font-bold bg-[var(--text)] text-[var(--bg)] hover:opacity-90 transition-opacity"
              >
                Full Case Study
              </Link>
              {project.liveDemo && project.liveDemo !== '#' && (
                <a
                  href={project.liveDemo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-btn gap-1.5 flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold"
                >
                  <span>Live Deployment</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              )}
              {project.githubRepo && project.githubRepo !== '#' && (
                <a
                  href={project.githubRepo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-btn gap-1.5 flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold"
                >
                  <span>Source Code</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default ProjectModal;
