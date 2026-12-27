import React, { useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Mail, Search } from 'lucide-react';
import { ThemeToggle } from '../ThemeToggle';
import { useCMS } from '../../cms/CMSContext';
import { normalizeExternalHref } from '../../utils/url';

interface HeaderProps {
  mobileMenuOpen: boolean;
  toggleMobileMenu: () => void;
  closeMobileMenu: () => void;
  navLinks: Array<{ name: string; to: string }>;
  onOpenCommandPalette?: () => void;
}

const GitHubIcon: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
  </svg>
);

const LinkedInIcon: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065Zm1.782 13.019H3.555V9h3.564v11.452ZM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003Z" />
  </svg>
);

const Header: React.FC<HeaderProps> = ({
  mobileMenuOpen,
  toggleMobileMenu,
  closeMobileMenu,
  navLinks,
  onOpenCommandPalette,
}) => {
  const { cmsData } = useCMS();
  const { pathname } = useLocation();

  useEffect(() => {
    closeMobileMenu();
  }, [pathname, closeMobileMenu]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) closeMobileMenu();
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [closeMobileMenu]);

  const getPathForTarget = (to: string) => {
    if (to === 'hero' || to === '' || to === 'home') return '/';
    return `/${to}`;
  };

  const githubUrl =
    cmsData.footer.socialLinks.find((link) => link.label.toLowerCase() === 'github')?.url ||
    'https://github.com/Abez-B';
  const linkedinUrl = cmsData.contact.linkedinUrl || 'https://www.linkedin.com/in/bharath-kumarjp02/';
  const emailHref = cmsData.contact.email ? `mailto:${cmsData.contact.email}` : 'mailto:bharathjp02@gmail.com';
  const resumeUrl = normalizeExternalHref(cmsData.hero.resumeUrl);

  const allNavItems = [
    { name: 'Home', path: '/', end: true },
    ...navLinks.map(({ name, to }) => ({
      name,
      path: getPathForTarget(to),
      end: false,
    })),
  ];

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside
        aria-label="Primary sidebar"
        className="hidden lg:flex fixed inset-y-0 left-0 w-[276px] flex-col justify-between px-5 py-6 border-r border-[var(--border)] bg-[var(--bg)] z-40"
      >
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link
              to="/"
              onClick={closeMobileMenu}
              className="flex flex-col items-start min-w-0 group"
            >
              <span className="font-mono text-[13px] font-semibold leading-tight tracking-tight text-[var(--text)] whitespace-nowrap group-hover:text-[var(--accent)] transition-colors">
                {cmsData.siteShell.brandHandle}
              </span>
              <span className="font-mono text-[11px] text-[var(--text-muted)] tracking-tight mt-0.5 whitespace-nowrap">
                {cmsData.siteShell.brandTagline}
              </span>
            </Link>
            <ThemeToggle />
          </div>

          <p className="mt-4 text-[13px] leading-relaxed text-[var(--text-muted)]">
            {cmsData.siteShell.sidebarBio}
          </p>

          <nav aria-label="Primary" className="mt-7">
            <ul className="flex flex-col space-y-1">
              {allNavItems.map(({ name, path, end }) => (
                <li key={path}>
                  <NavLink
                    to={path}
                    end={end}
                    className={({ isActive }) =>
                      `flex items-center justify-between py-1.5 text-sm transition-colors duration-150 ${
                        isActive
                          ? 'font-semibold text-[var(--text)]'
                          : 'font-normal text-[var(--text-muted)] hover:text-[var(--text)]'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span>{name}</span>
                        {isActive && (
                          <span
                            className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          {onOpenCommandPalette && (
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="mt-5 w-full flex items-center justify-between px-3 py-2 rounded-md border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] hover:border-[var(--border-strong)] text-xs font-mono text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
              title="Search & quick actions (⌘K)"
              aria-label="Open Command Palette"
            >
              <span className="inline-flex items-center gap-2">
                <Search className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{cmsData.siteShell.quickJumpLabel}</span>
              </span>
              <kbd className="text-[11px] opacity-80">⌘K</kbd>
            </button>
          )}
        </div>

        <div className="pt-5 border-t border-[var(--border)] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              title="GitHub"
              className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors"
            >
              <GitHubIcon />
            </a>
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn"
              className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors"
            >
              <LinkedInIcon />
            </a>
            <a
              href={emailHref}
              aria-label="Email"
              title="Email"
              className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          {resumeUrl && (
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-link font-mono text-xs font-medium shrink-0"
            >
              {cmsData.siteShell.resumeLinkLabel}
            </a>
          )}
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden fixed top-0 inset-x-0 z-50 border-b border-[var(--border)] bg-[var(--bg)]">
        <nav aria-label="Primary mobile" className="px-4 h-14 flex items-center justify-between gap-2">
          <Link to="/" onClick={closeMobileMenu} className="flex flex-col items-start min-w-0">
            <span className="font-mono text-[13px] font-semibold leading-tight tracking-tight text-[var(--text)] truncate max-w-full">
              {cmsData.siteShell.brandHandle}
            </span>
            <span className="font-mono text-[10px] leading-tight text-[var(--text-muted)] truncate max-w-full">
              {cmsData.siteShell.brandTagline}
            </span>
          </Link>

          <div className="flex items-center gap-2 shrink-0">
            {onOpenCommandPalette && (
              <button
                type="button"
                onClick={onOpenCommandPalette}
                className="relative inline-flex items-center justify-center h-8 px-2 rounded-md font-mono text-[10px] font-medium text-[var(--text-muted)] hover:text-[var(--text)] border border-[var(--border)] bg-[var(--surface)] transition-colors after:content-[''] after:absolute after:-inset-1"
                aria-label="Open Command Palette"
              >
                ⌘K
              </button>
            )}
            <ThemeToggle compact />
            <button
              type="button"
              onClick={toggleMobileMenu}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-menu"
              className="relative flex items-center justify-center w-8 h-8 rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors after:content-[''] after:absolute after:-inset-1"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              <svg width="15" height="15" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                {mobileMenuOpen ? (
                  <path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                ) : (
                  <path d="M3 5h12M3 9h12M3 13h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                )}
              </svg>
            </button>
          </div>
        </nav>

        {mobileMenuOpen && (
          <div
            id="mobile-nav-menu"
            className="px-4 pb-4 pt-2 border-t border-[var(--border)] bg-[var(--bg)] max-h-[calc(100vh-4rem)] overflow-y-auto"
          >
            <ul className="flex flex-col space-y-0.5">
              {allNavItems.map(({ name, path, end }) => (
                <li key={path}>
                  <NavLink
                    to={path}
                    end={end}
                    onClick={closeMobileMenu}
                    className={({ isActive }) =>
                      `flex items-center justify-between py-3 px-2 rounded-md text-sm transition-colors ${
                        isActive
                          ? 'font-semibold text-[var(--text)] bg-[var(--surface-hover)]'
                          : 'font-normal text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)]/60'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span>{name}</span>
                        {isActive && (
                          <span
                            className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>

            <div className="mt-3 pt-3 border-t border-[var(--border)] flex items-center justify-between">
              <div className="flex items-center gap-1">
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  onClick={closeMobileMenu}
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-md text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors"
                >
                  <GitHubIcon />
                </a>
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  onClick={closeMobileMenu}
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-md text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors"
                >
                  <LinkedInIcon />
                </a>
                <a
                  href={emailHref}
                  aria-label="Email"
                  onClick={closeMobileMenu}
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-md text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors"
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
              {resumeUrl && (
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={closeMobileMenu}
                  className="editorial-link inline-flex items-center min-h-[44px] px-2 font-mono text-xs font-medium"
                >
                  {cmsData.siteShell.resumeLinkLabel || 'Résumé ↗'}
                </a>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
};

export default Header;
