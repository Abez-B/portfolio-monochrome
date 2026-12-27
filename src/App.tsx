import React, { useEffect, Suspense, lazy } from 'react';
import { Helmet } from 'react-helmet';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import Header from './components/Header/Header';
import Footer from './components/Footer/Footer';
import { CommandPalette } from './components/CommandPalette';
import { MemePopup } from './components/MemePopup';
import { WindSunflower } from './components/WindSunflower';
import { ThemeContext } from './context/ThemeContext';
import { useCMS } from './cms/CMSContext';

import Hero from './components/Hero/Hero';
import Projects from './components/Projects/Projects';
import memeTuxLight from './assets/images/meme-tux-light.png';
import memeTuxDark from './assets/images/meme-tux-dark.png';

const About = lazy(() => import('./components/About/About'));
const Contact = lazy(() => import('./components/Contact/Contact'));
const Skills = lazy(() => import('./components/Skills/Skills'));
const Experience = lazy(() => import('./components/Experience/Experience'));
const ProjectDetail = lazy(() => import('./components/Projects/ProjectDetail'));
const AdminPanel = lazy(() => import('./cms/AdminPanel'));
const AbiSecret = lazy(() => import('./components/Abi/AbiSecret'));

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const HomePage: React.FC = () => {
  const { theme } = React.useContext(ThemeContext);
  const { cmsData } = useCMS();
  const isDark = theme === 'dark';

  return (
    <>
      <Hero />
      <div className="border-t border-[var(--border)]">
        <Projects featuredOnly />
      </div>
      <section className="py-8 md:py-10 px-4 border-t border-[var(--border)]">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <img
              src={isDark ? memeTuxDark : memeTuxLight}
              alt="Flork holding Tux the Linux penguin"
              width={1232}
              height={1277}
              decoding="async"
              className="w-24 sm:w-28 h-auto shrink-0 select-none pointer-events-none"
            />
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold font-display tracking-tight text-[var(--text)]">
                {cmsData.hero.homeCtaHeading}
              </h2>
              <p className="text-sm text-[var(--text-muted)] mt-1">
                {cmsData.hero.homeCtaSubtitle}
              </p>
            </div>
          </div>

          <Link
            to="/contact"
            className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[var(--text)] text-[var(--bg)] hover:opacity-90 transition-opacity shrink-0"
          >
            {cmsData.hero.homeCtaButtonText}
          </Link>
        </div>
      </section>
    </>
  );
};

const NotFound: React.FC = () => {
  return (
    <section className="py-16 px-4 text-[var(--text)]">
      <div className="max-w-2xl mx-auto editorial-tile rounded-xl p-8 sm:p-10 text-center">
        <span className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)] block mb-2">
          404 · Page Not Found
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold font-display mb-3">
          This route does not exist
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-muted)] mb-6">
          The page you requested may have moved or been renamed.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="px-5 py-2.5 rounded-lg text-xs sm:text-sm font-bold bg-[var(--text)] text-[var(--bg)] hover:opacity-90 transition-opacity"
          >
            Back to Home
          </Link>
          <Link
            to="/projects"
            className="editorial-btn px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold"
          >
            View Projects
          </Link>
        </div>
      </div>
    </section>
  );
};

const MainPortfolio: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState<boolean>(false);
  const [paletteOpen, setPaletteOpen] = React.useState<boolean>(false);
  const { theme } = React.useContext(ThemeContext);
  const { cmsData } = useCMS();
  const navigate = useNavigate();

  const toggleMobileMenu = React.useCallback(() => setMobileMenuOpen((prev) => !prev), []);
  const closeMobileMenu = React.useCallback(() => setMobileMenuOpen(false), []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        navigate('/admin');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);

  return (
    <div className="studio-canvas text-[var(--text)] font-sans transition-colors duration-200 min-h-screen relative z-0 flex flex-col justify-between lg:pl-[276px]">
      <ScrollToTop />

      <Helmet>
        <title>{cmsData.meta.siteTitle}</title>
        <meta name="description" content={cmsData.meta.metaDescription} />
        <meta name="keywords" content={cmsData.meta.keywords} />
        <meta name="theme-color" content={theme === 'dark' ? '#18181B' : '#F8F7F4'} />

        <meta property="og:title" content={cmsData.meta.siteTitle} />
        <meta property="og:description" content={cmsData.meta.metaDescription} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={cmsData.meta.siteUrl || 'https://bharath.is-cool.dev'} />
        <meta property="og:site_name" content={cmsData.meta.siteName || `${cmsData.hero.name} Portfolio`} />
        <meta property="og:image" content="https://bharath.is-cool.dev/og-image.png" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={cmsData.meta.siteTitle} />
        <meta name="twitter:description" content={cmsData.meta.metaDescription} />
        <meta name="twitter:image" content="https://bharath.is-cool.dev/og-image.png" />
      </Helmet>

      <Header
        mobileMenuOpen={mobileMenuOpen}
        toggleMobileMenu={toggleMobileMenu}
        closeMobileMenu={closeMobileMenu}
        navLinks={cmsData.navLinks}
        onOpenCommandPalette={() => setPaletteOpen(true)}
      />

      <main className="pt-[72px] lg:pt-8 pb-10 relative z-10 flex-1 min-w-0 space-y-2 md:space-y-4">
        <Suspense
          fallback={
            <div className="flex justify-center items-center h-64">
              <div className="w-6 h-6 border-2 border-[var(--border-strong)] border-t-[var(--text)] rounded-full animate-spin" />
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<About />} />
            <Route path="/skills" element={<Skills />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:slug" element={<ProjectDetail />} />
            <Route path="/experience" element={<Experience />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>

      <Footer />
      {cmsData.widgets.enableSunflower && <WindSunflower />}
      <CommandPalette isOpen={paletteOpen} onClose={() => setPaletteOpen(false)} />
      {cmsData.widgets.enableMemePopups && <MemePopup />}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center items-center h-screen bg-[#18181B]">
          <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
        </div>
      }
    >
      <Routes>
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="/abi" element={<AbiSecret />} />
        <Route path="/*" element={<MainPortfolio />} />
      </Routes>
    </Suspense>
  );
};

export default App;
