import React from 'react';
import { Link } from 'react-router-dom';
import { useCMS } from '../../cms/CMSContext';

const Footer: React.FC = () => {
  const { cmsData } = useCMS();
  const { footer } = cmsData;

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--bg)] text-[var(--text)] pt-7 pb-8 lg:pb-10 px-4 sm:px-6 relative z-10">
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <p className="text-xs sm:text-sm text-[var(--text-muted)]">
          &copy; {new Date().getFullYear()} {footer.ownerName}
        </p>

        <nav aria-label="Footer links" className="flex flex-wrap justify-center sm:justify-end items-center gap-x-5 gap-y-2 text-xs sm:text-sm">
          {footer.socialLinks.map((link, index) => (
            <a
              key={index}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--text-muted)] hover:text-[var(--text)] transition-colors duration-150 hover:underline decoration-[var(--accent)] underline-offset-4"
            >
              {link.label}
            </a>
          ))}
          <Link
            to="/projects"
            className="text-[var(--text-muted)] hover:text-[var(--text)] transition-colors duration-150 hover:underline decoration-[var(--accent)] underline-offset-4"
          >
            Projects
          </Link>
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
