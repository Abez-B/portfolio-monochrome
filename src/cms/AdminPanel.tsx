import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCMS } from './CMSContext';
import { serializeCMSForPublish } from './defaultData';
import { CMSData } from './types';

interface PublishPipelineStatus {
  checked: boolean;
  mode: 'local' | 'vercel' | 'browser';
  configured: boolean;
  hasGitHubToken?: boolean;
  repo?: string;
  branch?: string;
}

const convertDriveLink = (url: string) => {
  if (!url) return url;
  const match = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (match && match[1]) {
    return `https://lh3.googleusercontent.com/d/${match[1]}`;
  }
  return url;
};

type Tab =
  | 'hero'
  | 'shell'
  | 'about'
  | 'skills'
  | 'projects'
  | 'experience'
  | 'contact'
  | 'footer'
  | 'seo';

const TAB_META: { id: Tab; label: string }[] = [
  { id: 'hero',       label: 'Hero & Timeline' },
  { id: 'shell',      label: 'Sidebar & Widgets' },
  { id: 'about',      label: 'About' },
  { id: 'skills',     label: 'Skills' },
  { id: 'projects',   label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact',    label: 'Contact' },
  { id: 'footer',     label: 'Footer & Nav' },
  { id: 'seo',        label: 'SEO / Meta' },
];

/* ─── Shared matte editorial styles ────────────────────────── */
const cardCls = 'bg-[#202024] border border-white/10 rounded-xl';
const nestedCardCls = 'p-4 border border-white/10 rounded-lg bg-[#18181B]/70 space-y-2';

const inputCls =
  'w-full min-w-0 rounded-lg px-3.5 py-2.5 text-sm outline-none transition-colors duration-150 ' +
  'bg-[#18181B] border border-white/10 ' +
  'text-[#F4F4F5] placeholder-white/30 ' +
  'focus:border-[#E07A5F] focus:ring-1 focus:ring-[#E07A5F]/40';

const labelCls = 'block text-[11px] font-mono font-medium uppercase tracking-wider mb-1.5 text-[#A1A1AA]';

const Field: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  textarea?: boolean;
  rows?: number;
  placeholder?: string;
}> = ({ label, value, onChange, textarea = false, rows = 3, placeholder }) => (
  <div className="mb-4 last:mb-0 min-w-0">
    <label className={labelCls}>{label}</label>
    {textarea ? (
      <textarea
        value={value}
        rows={rows}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={inputCls + ' resize-y leading-relaxed'}
      />
    ) : (
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={inputCls}
      />
    )}
  </div>
);

const SectionHeading: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h3 className="text-[11px] font-mono font-semibold uppercase tracking-widest text-[#A1A1AA] mb-4 mt-7 first:mt-0 pb-2 border-b border-white/10">
    {children}
  </h3>
);

const Pill: React.FC<{
  children: React.ReactNode;
  onClick: () => void;
  variant?: 'danger' | 'subtle' | 'primary';
  ariaLabel?: string;
}> = ({ children, onClick, variant = 'subtle', ariaLabel }) => {
  const base =
    'inline-flex items-center justify-center text-xs font-medium px-3 py-1.5 min-h-[34px] rounded-lg transition-colors duration-150 cursor-pointer border shrink-0 ';
  const variants = {
    danger:  base + 'border-red-400/30 text-red-400 hover:bg-red-400/10',
    subtle:  base + 'border-white/10 text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#27272C]',
    primary: base + 'border-[#E07A5F]/40 bg-[#E07A5F]/15 text-[#E07A5F] hover:bg-[#E07A5F]/25',
  };
  return (
    <button type="button" aria-label={ariaLabel} onClick={onClick} className={variants[variant]}>
      {children}
    </button>
  );
};

/* ─── Login Screen (Matte Editorial Dark) ────────────────────── */
const LoginScreen: React.FC<{ onLogin: () => void }> = ({ onLogin }) => {
  const [pw, setPw] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const cmsPassword = process.env.REACT_APP_CMS_PASSWORD;
  const isConfigured = Boolean(cmsPassword);

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const attempt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cmsPassword) {
      setError('REACT_APP_CMS_PASSWORD is not configured in .env');
      triggerShake();
      return;
    }
    if (pw === cmsPassword) {
      setError(null);
      sessionStorage.setItem('cms-authed', 'true');
      sessionStorage.setItem('cms-session-secret', pw);
      onLogin();
    } else {
      setError('Incorrect password. Please try again.');
      triggerShake();
      setPw('');
    }
  };

  return (
    <div className="dark min-h-screen flex items-center justify-center bg-[#18181B] text-[#F4F4F5] px-4 py-8">
      <div className="w-full max-w-sm">
        <form
          onSubmit={attempt}
          className={`${cardCls} p-6 sm:p-8 shadow-2xl transition-transform ${shake ? 'animate-bounce' : ''}`}
        >
          <div className="mb-6">
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#E07A5F] mb-2">
              Portfolio Studio
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#F4F4F5]">
              Portfolio CMS
            </h1>
            <p className="text-sm text-[#A1A1AA] mt-1">
              Enter your password to continue
            </p>
          </div>

          {!isConfigured && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-[#E07A5F]/40 bg-[#E07A5F]/10 px-3.5 py-2.5 text-xs text-[#F4F4F5] leading-relaxed"
            >
              <code className="font-mono text-[#E07A5F]">REACT_APP_CMS_PASSWORD</code> is not configured in{' '}
              <code className="font-mono">.env</code>
            </div>
          )}

          {error && isConfigured && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-red-400/30 bg-red-400/10 px-3.5 py-2.5 text-xs text-red-300"
            >
              {error}
            </div>
          )}

          <div className="mb-4">
            <label htmlFor="cms-password-input" className={labelCls}>
              Password
            </label>
            <input
              id="cms-password-input"
              type="password"
              value={pw}
              autoFocus
              placeholder="Enter password"
              onChange={(e) => {
                setPw(e.target.value);
                if (error) setError(null);
              }}
              className={inputCls}
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[44px] py-2.5 px-4 rounded-lg font-semibold text-sm tracking-wide transition-colors duration-150 bg-[#E07A5F] text-[#18181B] hover:bg-[#eb8b71] cursor-pointer"
          >
            Sign in
          </button>
        </form>
      </div>
    </div>
  );
};

/* ─── Main Admin Panel (Matte Editorial Dark) ────────────────── */
export const AdminPanel: React.FC = () => {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem('cms-authed') === 'true');
  const { cmsData, updateCMS, markPublished, resetCMS } = useCMS();
  const [local, setLocal] = useState<CMSData>(cmsData);
  const [tab, setTab] = useState<Tab>('hero');
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'info' } | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [autoPublish, setAutoPublish] = useState(true);
  const [isPublishing, setIsPublishing] = useState(false);
  const [lastCommitUrl, setLastCommitUrl] = useState<string | null>(null);
  const [pipelineStatus, setPipelineStatus] = useState<PublishPipelineStatus>({
    checked: false,
    mode: 'browser',
    configured: false,
  });
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setLocal(cmsData);
  }, [cmsData]);

  useEffect(() => {
    if (!authed || typeof window.fetch !== 'function') return;
    let active = true;
    fetch('/api/cms-publish', { method: 'GET' })
      .then(async (res) => {
        const ct = res.headers?.get?.('content-type') || '';
        if (!res.ok || !ct.includes('application/json')) return null;
        return res.json();
      })
      .then((info) => {
        if (!active) return;
        if (info && info.ok && (info.mode === 'local' || info.mode === 'vercel')) {
          setPipelineStatus({
            checked: true,
            mode: info.mode,
            configured: Boolean(info.configured),
            hasGitHubToken: Boolean(info.hasGitHubToken),
            repo: info.repo,
            branch: info.branch,
          });
        } else {
          setPipelineStatus({ checked: true, mode: 'browser', configured: false });
        }
      })
      .catch(() => {
        if (active) setPipelineStatus({ checked: true, mode: 'browser', configured: false });
      });
    return () => {
      active = false;
    };
  }, [authed]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (msg: string, type: 'success' | 'info' = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ msg, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 4200);
  };

  const save = async () => {
    updateCMS(local);

    if (
      !autoPublish ||
      !pipelineStatus.checked ||
      pipelineStatus.mode === 'browser' ||
      typeof window.fetch !== 'function'
    ) {
      showToast('Changes saved in browser!');
      return;
    }

    const sessionSecret = sessionStorage.getItem('cms-session-secret') || '';
    if (!sessionSecret) {
      showToast('Saved locally · Sign out and back in to push via CI/CD', 'info');
      return;
    }

    setIsPublishing(true);
    try {
      const res = await fetch('/api/cms-publish', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-cms-password': sessionSecret,
        },
        body: JSON.stringify({
          cmsData: serializeCMSForPublish(local),
          pushToRemote: true,
        }),
      });
      const ct = res.headers?.get?.('content-type') || '';
      const result = ct.includes('application/json') ? await res.json() : null;

      if (res.ok && result?.ok) {
        if (typeof result.publishedAt === 'number') {
          markPublished(result.publishedAt);
        }
        if (result.commitUrl) {
          setLastCommitUrl(result.commitUrl);
        }
        if (result.pushed) {
          showToast('Saved & pushed to GitHub! CI/CD is deploying everywhere.');
        } else if (result.savedFile) {
          showToast(
            result.pushError
              ? `Saved to repo file locally (git push skipped: ${result.pushError})`
              : 'Saved to local repo file & committed!',
            'info'
          );
        } else {
          showToast('Changes saved!');
        }
      } else if (res.status === 401) {
        showToast('Saved in browser · Re-login required for remote CI/CD publish', 'info');
      } else if (result?.needsToken) {
        showToast(
          'Saved in browser · Set GITHUB_TOKEN in Vercel env to deploy everywhere',
          'info'
        );
      } else {
        showToast(
          `Saved in browser (${result?.error || 'CI/CD publish endpoint unreachable'})`,
          'info'
        );
      }
    } catch {
      showToast('Saved in browser (CI/CD publish unavailable offline)', 'info');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleReset = () => {
    if (window.confirm('Reset all CMS data to default values? Any unsaved edits will be overwritten.')) {
      resetCMS();
      showToast('Reset to default values', 'info');
    }
  };

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(local, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolio-cms.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Exported portfolio-cms.json', 'info');
  };

  const importJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (!data || typeof data !== 'object' || Array.isArray(data)) {
          showToast('Invalid JSON structure', 'info');
          return;
        }
        setLocal((prev) => ({
          ...prev,
          ...data,
          siteShell: data.siteShell ? { ...prev.siteShell, ...data.siteShell } : prev.siteShell,
          hero: data.hero ? { ...prev.hero, ...data.hero } : prev.hero,
          about: data.about ? { ...prev.about, ...data.about } : prev.about,
          pages: data.pages ? { ...prev.pages, ...data.pages } : prev.pages,
          widgets: data.widgets ? { ...prev.widgets, ...data.widgets } : prev.widgets,
          contact: data.contact ? { ...prev.contact, ...data.contact } : prev.contact,
          footer: data.footer ? { ...prev.footer, ...data.footer } : prev.footer,
          meta: data.meta ? { ...prev.meta, ...data.meta } : prev.meta,
        }));
        showToast('Imported! Click Save to apply.', 'info');
      } catch {
        showToast('Invalid JSON file', 'info');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  /* helpers */
  const upSection = <K extends keyof CMSData>(section: K, fieldKey: keyof CMSData[K], val: CMSData[K][keyof CMSData[K]]) =>
    setLocal((p) => ({ ...p, [section]: { ...(p[section] as object), [fieldKey]: val } }));

  const field = (section: keyof CMSData, key: string, label: string, textarea = false, rows = 3) => (
    <Field
      key={key}
      label={label}
      value={(local[section] as unknown as Record<string, string>)[key] ?? ''}
      onChange={(v) => upSection(section as keyof CMSData, key as never, v as never)}
      textarea={textarea}
      rows={rows}
    />
  );

  if (!authed) return <LoginScreen onLogin={() => setAuthed(true)} />;

  const currentTab = TAB_META.find((t) => t.id === tab)!;

  return (
    <div className="dark min-h-screen bg-[#18181B] text-[#F4F4F5]">
      {/* Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed top-4 left-1/2 -translate-x-1/2 z-[100] max-w-[calc(100vw-2rem)] px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold shadow-xl border bg-[#202024] text-center transition-all duration-200 ${
            toast.type === 'success'
              ? 'border-[#E07A5F]/50 text-[#E07A5F]'
              : 'border-white/15 text-[#F4F4F5]'
          }`}
        >
          {toast.type === 'success' ? '✓ ' : 'ℹ '}
          {toast.msg}
        </div>
      )}

      {/* Layout */}
      <div className="flex h-screen overflow-hidden">
        {/* Mobile sidebar backdrop */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/60 md:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Sidebar */}
        <aside
          aria-label="CMS Navigation"
          className={`
            fixed md:relative top-0 left-0 h-full z-40 md:z-auto
            w-72 max-w-[85vw] sm:w-64 shrink-0 flex flex-col py-5 px-3
            bg-[#202024] border-r border-white/10
            transition-transform duration-200
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          `}
        >
          {/* Logo & mobile close */}
          <div className="px-3 mb-6 flex items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#E07A5F] mb-0.5">
                Portfolio
              </p>
              <h1 className="font-display text-lg font-bold tracking-tight text-[#F4F4F5]">
                CMS Studio
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation menu"
              className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg border border-white/10 text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#27272C] transition-colors"
            >
              ✕
            </button>
          </div>

          {/* Nav */}
          <nav className="flex-1 flex flex-col gap-1 overflow-y-auto">
            {TAB_META.map(({ id, label }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setTab(id);
                    setSidebarOpen(false);
                  }}
                  className={`flex items-center justify-between px-3.5 min-h-[44px] md:min-h-[40px] rounded-lg text-sm font-medium transition-colors duration-150 text-left cursor-pointer ${
                    active
                      ? 'bg-[#27272C] text-[#F4F4F5] border border-white/10'
                      : 'text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-white/[0.04] border border-transparent'
                  }`}
                >
                  <span>{label}</span>
                  {active && <span className="w-1.5 h-4 rounded-full bg-[#E07A5F]" />}
                </button>
              );
            })}
          </nav>

          {/* Sidebar footer */}
          <div className="pt-4 border-t border-white/10 px-2 flex flex-col gap-1">
            <button
              type="button"
              onClick={exportJSON}
              className="text-xs text-[#A1A1AA] hover:text-[#F4F4F5] flex items-center gap-2 transition-colors px-2 py-2 rounded-lg hover:bg-white/[0.04] text-left cursor-pointer"
            >
              <span className="font-mono text-[#E07A5F]">↓</span> Export JSON
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="text-xs text-[#A1A1AA] hover:text-[#F4F4F5] flex items-center gap-2 transition-colors px-2 py-2 rounded-lg hover:bg-white/[0.04] text-left cursor-pointer"
            >
              <span className="font-mono text-[#E07A5F]">↑</span> Import JSON
            </button>
            <input type="file" accept=".json" ref={fileInputRef} className="hidden" onChange={importJSON} />
            <button
              type="button"
              onClick={handleReset}
              className="text-xs text-red-400/90 hover:text-red-300 flex items-center gap-2 transition-colors px-2 py-2 rounded-lg hover:bg-red-400/10 text-left cursor-pointer"
            >
              <span className="font-mono">↺</span> Reset to Defaults
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="text-xs text-[#A1A1AA] hover:text-[#F4F4F5] flex items-center gap-2 transition-colors px-2 py-2 rounded-lg hover:bg-white/[0.04] text-left cursor-pointer"
            >
              <span className="font-mono">←</span> Back to site
            </button>
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 min-w-0 flex flex-col h-full overflow-hidden bg-[#18181B]">
          {/* Top bar */}
          <header className="shrink-0 h-16 flex items-center justify-between gap-3 px-3 sm:px-6 bg-[#202024] border-b border-white/10">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                aria-label="Open navigation menu"
                className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg border border-white/10 bg-[#18181B] text-[#F4F4F5] hover:bg-[#27272C] transition-colors shrink-0 cursor-pointer"
                onClick={() => setSidebarOpen(true)}
              >
                <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75">
                  <path strokeLinecap="round" d="M3 5h14M3 10h14M3 15h14" />
                </svg>
              </button>
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#A1A1AA] hidden sm:block">
                  Editing Section
                </p>
                <h2 className="font-display text-base font-semibold text-[#F4F4F5] truncate">
                  {currentTab.label}
                </h2>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {pipelineStatus.mode !== 'browser' && (
                <label
                  title={
                    pipelineStatus.mode === 'local'
                      ? 'Saves src/cms/cmsOverrides.json and pushes to GitHub CI/CD'
                      : 'Commits to GitHub to trigger Vercel deployment'
                  }
                  className="hidden sm:inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-white/10 bg-[#18181B] text-[11px] font-mono text-[#A1A1AA] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={autoPublish}
                    onChange={(e) => setAutoPublish(e.target.checked)}
                    className="rounded border-white/20 bg-[#18181B]"
                  />
                  <span>
                    {pipelineStatus.mode === 'local' ? 'Git + CI/CD' : 'Auto-Deploy'}
                  </span>
                </label>
              )}
              {lastCommitUrl && (
                <a
                  href={lastCommitUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden md:inline-flex items-center px-2.5 py-1.5 rounded-lg border border-white/10 text-[11px] font-mono text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-[#E07A5F]/40 transition-colors"
                >
                  Commit ↗
                </a>
              )}
              <button
                type="button"
                onClick={save}
                disabled={isPublishing}
                className="shrink-0 inline-flex items-center gap-2 px-4 sm:px-5 min-h-[40px] rounded-lg text-sm font-semibold bg-[#E07A5F] text-[#18181B] hover:bg-[#eb8b71] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <span>
                  {isPublishing
                    ? 'Publishing...'
                    : autoPublish && pipelineStatus.mode !== 'browser'
                    ? 'Save & Publish'
                    : 'Save'}
                </span>
              </button>
            </div>
          </header>

          {/* Scrollable content */}
          <div className="flex-1 overflow-y-auto p-3.5 sm:p-6 md:p-8">
            <div className="max-w-2xl mx-auto">
              {pipelineStatus.mode === 'vercel' && !pipelineStatus.hasGitHubToken && (
                <div className="mb-5 rounded-xl border border-[#E07A5F]/35 bg-[#E07A5F]/10 p-3.5 text-xs text-[#F4F4F5] leading-relaxed">
                  <strong className="font-mono text-[#E07A5F] uppercase tracking-wider mr-1.5">
                    CI/CD Setup:
                  </strong>
                  Add <code className="px-1 py-0.5 rounded bg-black/30">GITHUB_TOKEN</code> (repo Contents read/write) &amp;{' '}
                  <code className="px-1 py-0.5 rounded bg-black/30">CMS_PASSWORD</code> in Vercel Environment Variables so hitting{' '}
                  <strong>Save &amp; Publish</strong> commits directly to <code className="px-1 py-0.5 rounded bg-black/30">main</code> and updates all devices automatically.
                </div>
              )}

              {/* ── HERO & TIMELINE ── */}
              {tab === 'hero' && (
                <div className="space-y-5">
                  <div className={`${cardCls} p-4 sm:p-6`}>
                    <SectionHeading>Main Intro</SectionHeading>
                    {field('hero', 'greetingHeading', 'Greeting Heading (e.g. Hey, I\'m Bharath!)')}
                    {field('hero', 'tagline', 'Primary Tagline (e.g. I love Linux and AI.)')}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                      {field('hero', 'introBeforeLink', 'Intro Text (Before Highlight Link)')}
                      {field('hero', 'introAfterLink', 'Intro Text (After Highlight Link)')}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                      {field('hero', 'introLinkLabel', 'Highlight Link Label (e.g. Finequs)')}
                      {field('hero', 'introLinkUrl', 'Highlight Link URL')}
                    </div>

                    <SectionHeading>Buttons &amp; Identity</SectionHeading>
                    {field('hero', 'name', 'Full Name (Metadata / Alt Text)')}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                      {field('hero', 'ctaText', 'Primary CTA Label')}
                      {field('hero', 'resumeLabel', 'Résumé Button Label')}
                      {field('hero', 'secondaryCtaLabel', 'Secondary Link Label')}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                      {field('hero', 'ctaTarget', 'Primary CTA Scroll Target ID')}
                      {field('hero', 'resumeUrl', 'Resume URL (Optional)')}
                    </div>
                    {field('hero', 'title', 'Role Summary Title (Optional Meta)')}
                    {field('hero', 'subtitle', 'Extended Role Summary (Optional Meta)', true, 2)}
                    {field('hero', 'statusBadge', 'Status Badge (Optional)')}
                    <div>
                      <Field
                        label="Profile Avatar URL (Optional)"
                        value={local.hero.avatarUrl || ''}
                        placeholder="Leave blank for default transparent portrait cutout"
                        onChange={(v) => upSection('hero', 'avatarUrl', convertDriveLink(v))}
                      />
                      {local.hero.avatarUrl && (
                        <div className="mt-2 flex items-center gap-3">
                          <img
                            src={local.hero.avatarUrl}
                            alt="Avatar preview"
                            className="w-16 h-16 rounded-full object-cover border border-white/10"
                          />
                          <span className="text-xs text-[#A1A1AA]">Avatar preview</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Brief Timeline Editor */}
                  <div className={`${cardCls} p-4 sm:p-6`}>
                    <SectionHeading>Home Brief Timeline</SectionHeading>
                    {field('hero', 'timelineHeading', 'Timeline Section Heading')}
                    <div className="space-y-3 my-4">
                      {(local.hero.timelineItems || []).map((item, i) => (
                        <div key={item.id} className={nestedCardCls}>
                          <div className="flex justify-between items-center gap-2">
                            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#A1A1AA]">
                              Timeline Row {i + 1}
                            </span>
                            <Pill
                              variant="danger"
                              onClick={() =>
                                setLocal((p) => ({
                                  ...p,
                                  hero: {
                                    ...p.hero,
                                    timelineItems: p.hero.timelineItems.filter((_, idx) => idx !== i),
                                  },
                                }))
                              }
                            >
                              ✕ Remove
                            </Pill>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <Field
                              label="Date / Period"
                              value={item.period}
                              onChange={(v) => {
                                const arr = local.hero.timelineItems.map((row, idx) =>
                                  idx === i ? { ...row, period: v } : row
                                );
                                upSection('hero', 'timelineItems', arr);
                              }}
                            />
                            <Field
                              label="Role / Prefix (Bold)"
                              value={item.titlePrefix}
                              onChange={(v) => {
                                const arr = local.hero.timelineItems.map((row, idx) =>
                                  idx === i ? { ...row, titlePrefix: v } : row
                                );
                                upSection('hero', 'timelineItems', arr);
                              }}
                            />
                          </div>
                          <Field
                            label="Details (use {link} where the inline link goes)"
                            value={item.details}
                            onChange={(v) => {
                              const arr = local.hero.timelineItems.map((row, idx) =>
                                idx === i ? { ...row, details: v } : row
                              );
                              upSection('hero', 'timelineItems', arr);
                            }}
                          />
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                            <Field
                              label="Inline Link Label (Optional)"
                              value={item.linkLabel || ''}
                              onChange={(v) => {
                                const arr = local.hero.timelineItems.map((row, idx) =>
                                  idx === i ? { ...row, linkLabel: v } : row
                                );
                                upSection('hero', 'timelineItems', arr);
                              }}
                            />
                            <Field
                              label="Inline Link URL"
                              value={item.linkUrl || ''}
                              onChange={(v) => {
                                const arr = local.hero.timelineItems.map((row, idx) =>
                                  idx === i ? { ...row, linkUrl: v } : row
                                );
                                upSection('hero', 'timelineItems', arr);
                              }}
                            />
                            <label className="flex items-center gap-2 text-xs text-[#A1A1AA] pb-2.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={Boolean(item.linkInternal)}
                                onChange={(e) => {
                                  const arr = local.hero.timelineItems.map((row, idx) =>
                                    idx === i ? { ...row, linkInternal: e.target.checked } : row
                                  );
                                  upSection('hero', 'timelineItems', arr);
                                }}
                                className="rounded border-white/20 bg-[#18181B]"
                              />
                              <span>Internal route (/page)</span>
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        upSection('hero', 'timelineItems', [
                          ...(local.hero.timelineItems || []),
                          {
                            id: `tl-${Date.now()}`,
                            period: '2026',
                            titlePrefix: 'Role',
                            details: 'at Organization.',
                          },
                        ])
                      }
                      className="w-full py-3 rounded-lg border border-dashed border-white/15 text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-[#E07A5F]/50 transition-colors cursor-pointer"
                    >
                      + Add Timeline Row
                    </button>
                  </div>

                  {/* Bottom Chat CTA Strip */}
                  <div className={`${cardCls} p-4 sm:p-6`}>
                    <SectionHeading>Bottom Home CTA Strip</SectionHeading>
                    {field('hero', 'homeCtaHeading', 'Heading')}
                    {field('hero', 'homeCtaSubtitle', 'Subtitle')}
                    {field('hero', 'homeCtaButtonText', 'Button Text')}
                  </div>
                </div>
              )}

              {/* ── SIDEBAR & INTERACTIVE WIDGETS ── */}
              {tab === 'shell' && (
                <div className="space-y-5">
                  <div className={`${cardCls} p-4 sm:p-6`}>
                    <SectionHeading>Sidebar &amp; Mobile Header</SectionHeading>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                      {field('siteShell', 'brandHandle', 'Domain / Handle')}
                      {field('siteShell', 'brandTagline', 'Tagline Below Domain')}
                    </div>
                    {field('siteShell', 'sidebarBio', 'Sidebar Intro Bio', true, 3)}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                      {field('siteShell', 'quickJumpLabel', 'Command Palette Button Label')}
                      {field('siteShell', 'resumeLinkLabel', 'Sidebar Résumé Link Text')}
                    </div>
                    <Field
                      label="Resume URL (Hero, Sidebar, Mobile Menu & Quick Jump)"
                      value={local.hero.resumeUrl || ''}
                      placeholder="https://drive.google.com/... or /Resume2.1.1.pdf"
                      onChange={(v) => upSection('hero', 'resumeUrl', v)}
                    />
                  </div>

                  <div className={`${cardCls} p-4 sm:p-6`}>
                    <SectionHeading>Interactive Sunflower, Tux &amp; Memes</SectionHeading>
                    <div className="flex flex-wrap gap-5 mb-5">
                      <label className="flex items-center gap-2 text-xs text-[#F4F4F5] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={local.widgets.enableTux}
                          onChange={(e) => upSection('widgets', 'enableTux', e.target.checked)}
                          className="rounded border-white/20 bg-[#18181B]"
                        />
                        <span>Show Shoulder Tux Peek</span>
                      </label>
                      <label className="flex items-center gap-2 text-xs text-[#F4F4F5] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={local.widgets.enableSunflower}
                          onChange={(e) => upSection('widgets', 'enableSunflower', e.target.checked)}
                          className="rounded border-white/20 bg-[#18181B]"
                        />
                        <span>Show Wind Sunflower</span>
                      </label>
                      <label className="flex items-center gap-2 text-xs text-[#F4F4F5] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={local.widgets.enableMemePopups}
                          onChange={(e) => upSection('widgets', 'enableMemePopups', e.target.checked)}
                          className="rounded border-white/20 bg-[#18181B]"
                        />
                        <span>Show Random Linux Memes</span>
                      </label>
                    </div>

                    <Field
                      label="Sunflower Final Stage Water Guide (Stage 4)"
                      value={local.widgets.sunflowerStage4Prompt}
                      placeholder="feeling thirsty — tap droplet for rain"
                      onChange={(v) => upSection('widgets', 'sunflowerStage4Prompt', v)}
                    />
                    <Field
                      label="Tux Multi-Language Greetings (one greeting per line)"
                      value={(local.widgets.tuxGreetings || []).join('\n')}
                      textarea
                      rows={7}
                      onChange={(v) =>
                        upSection(
                          'widgets',
                          'tuxGreetings',
                          v
                            .split('\n')
                            .map((s) => s.trim())
                            .filter(Boolean)
                        )
                      }
                    />
                  </div>
                </div>
              )}

              {/* ── ABOUT ── */}
              {tab === 'about' && (
                <div className="space-y-5">
                  <div className={`${cardCls} p-4 sm:p-6`}>
                    {field('about', 'heading', 'Page Heading')}
                    {field('about', 'bio1', 'Bio Paragraph 1', true, 4)}
                    {field('about', 'bio2', 'Bio Paragraph 2', true, 3)}
                    <SectionHeading>FOSSGCEE Card</SectionHeading>
                    {field('about', 'fossgceeTitle', 'Title')}
                    {field('about', 'fossgceeDescription', 'Description', true, 4)}
                    {field('about', 'fossgceeLink', 'Link URL')}
                    <SectionHeading>Systems Focus Card</SectionHeading>
                    {field('about', 'systemsFocusTitle', 'Title')}
                    {field('about', 'systemsFocusDescription', 'Description', true, 3)}
                    <SectionHeading>Goal Statement</SectionHeading>
                    {field('about', 'goal', 'Goal', true, 2)}
                  </div>

                  {/* Dynamic Custom Sections in About */}
                  <div className={`${cardCls} p-4 sm:p-6`}>
                    <SectionHeading>Custom About Sections</SectionHeading>
                    <div className="space-y-4 mb-4">
                      {(local.about.customSections || []).map((sec, i) => (
                        <div key={sec.id} className={nestedCardCls}>
                          <div className="flex justify-between items-center mb-2 gap-2">
                            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#A1A1AA]">
                              Custom Section {i + 1}
                            </span>
                            <Pill
                              variant="danger"
                              onClick={() => {
                                const newSecs = (local.about.customSections || []).filter((_, idx) => idx !== i);
                                setLocal((p) => ({ ...p, about: { ...p.about, customSections: newSecs } }));
                              }}
                            >
                              ✕ Remove
                            </Pill>
                          </div>
                          <Field
                            label="Section Title"
                            value={sec.title}
                            onChange={(v) => {
                              const newSecs = (local.about.customSections || []).map((s, idx) => idx === i ? { ...s, title: v } : s);
                              setLocal((p) => ({ ...p, about: { ...p.about, customSections: newSecs } }));
                            }}
                          />
                          <Field
                            label="Description"
                            value={sec.description}
                            textarea
                            rows={3}
                            onChange={(v) => {
                              const newSecs = (local.about.customSections || []).map((s, idx) => idx === i ? { ...s, description: v } : s);
                              setLocal((p) => ({ ...p, about: { ...p.about, customSections: newSecs } }));
                            }}
                          />
                          <Field
                            label="Link URL (Optional)"
                            value={sec.link || ''}
                            placeholder="https://..."
                            onChange={(v) => {
                              const newSecs = (local.about.customSections || []).map((s, idx) => idx === i ? { ...s, link: v } : s);
                              setLocal((p) => ({ ...p, about: { ...p.about, customSections: newSecs } }));
                            }}
                          />
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const newSecs = [...(local.about.customSections || []), { id: `sec-${Date.now()}`, title: 'New Section', description: '', link: '' }];
                        setLocal((p) => ({ ...p, about: { ...p.about, customSections: newSecs } }));
                      }}
                      className="w-full py-3 rounded-lg border border-dashed border-white/15 text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-[#E07A5F]/50 transition-colors cursor-pointer"
                    >
                      + Add Custom Section to About
                    </button>
                  </div>
                </div>
              )}

              {/* ── CONTACT ── */}
              {tab === 'contact' && (
                <div className="space-y-5">
                  <div className={`${cardCls} p-4 sm:p-6`}>
                    <SectionHeading>Contact Page Headings &amp; Form Copy</SectionHeading>
                    {field('pages', 'contactHeading', 'Page Heading')}
                    {field('pages', 'contactSubheading', 'Page Subheading', true, 2)}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                      {field('pages', 'contactChannelsHeading', 'Channels Section Title')}
                      {field('pages', 'contactFormHeading', 'Direct Message Form Title')}
                    </div>
                    {field('pages', 'contactFormSubheading', 'Form Subtitle')}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {field('pages', 'contactSubmitLabel', 'Submit Button Label')}
                      {field('pages', 'contactPrivacyNote', 'Privacy Note Below Form')}
                    </div>
                  </div>

                  <div className={`${cardCls} p-4 sm:p-6`}>
                    <SectionHeading>Email Delivery Settings (EmailJS &amp; FormSubmit)</SectionHeading>
                    <p className="text-[11px] text-[#A1A1AA] mb-4 leading-relaxed">
                      Tries EmailJS up to the configured timeout, then falls back to FormSubmit automatically.
                    </p>
                    <div className="flex flex-wrap gap-4 mb-4">
                      <label className="flex items-center gap-2 text-xs text-[#F4F4F5] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={local.contact.enableEmailJs !== false}
                          onChange={(e) => upSection('contact', 'enableEmailJs', e.target.checked)}
                          className="rounded border-white/20 bg-[#18181B]"
                        />
                        <span>Try EmailJS Primary First</span>
                      </label>
                      <label className="flex items-center gap-2 text-xs text-[#F4F4F5] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={local.contact.formsubmitAutoresponse !== false}
                          onChange={(e) => upSection('contact', 'formsubmitAutoresponse', e.target.checked)}
                          className="rounded border-white/20 bg-[#18181B]"
                        />
                        <span>Send Visitor Auto-Reply Email</span>
                      </label>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                      <Field
                        label="EmailJS Service ID"
                        value={local.contact.emailjsServiceId || ''}
                        placeholder="service_579q0ra"
                        onChange={(v) => upSection('contact', 'emailjsServiceId', v)}
                      />
                      <Field
                        label="EmailJS Notification Template ID"
                        value={local.contact.emailjsTemplateId || ''}
                        placeholder="template_d730aiw"
                        onChange={(v) => upSection('contact', 'emailjsTemplateId', v)}
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <Field
                        label="EmailJS Auto-Reply Template ID (Optional)"
                        value={local.contact.emailjsAutoReplyTemplateId || ''}
                        placeholder="template_9g4ta1a"
                        onChange={(v) => upSection('contact', 'emailjsAutoReplyTemplateId', v)}
                      />
                      <Field
                        label="EmailJS Public Key"
                        value={local.contact.emailjsPublicKey || ''}
                        placeholder="WMOKkeQhT9qJCrKNy"
                        onChange={(v) => upSection('contact', 'emailjsPublicKey', v)}
                      />
                      <Field
                        label="EmailJS Failover Timeout (ms)"
                        value={String(local.contact.emailjsTimeoutMs ?? 3000)}
                        placeholder="3000"
                        onChange={(v) => {
                          const parsed = Number.parseInt(v, 10);
                          upSection(
                            'contact',
                            'emailjsTimeoutMs',
                            Number.isFinite(parsed) && parsed > 0 ? parsed : 3000
                          );
                        }}
                      />
                    </div>
                  </div>

                  <div className={`${cardCls} p-4 sm:p-6`}>
                    <SectionHeading>Primary Channels &amp; QR Codes</SectionHeading>
                    {field('contact', 'email', 'Email Address')}
                    <Field
                      label="Email QR Code Image/Data URL (Optional)"
                      value={local.contact.emailQrCode || ''}
                      placeholder="Leave blank to auto-generate QR code"
                      onChange={(v) => upSection('contact', 'emailQrCode', convertDriveLink(v))}
                    />

                    <SectionHeading>Discord</SectionHeading>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                      {field('contact', 'discordHandle', 'Handle (e.g. .abhrams)')}
                      {field('contact', 'discordUrl', 'Profile URL')}
                    </div>
                    <Field
                      label="Discord QR Code Image/Data URL (Optional)"
                      value={local.contact.discordQrCode || ''}
                      placeholder="Leave blank to auto-generate QR code"
                      onChange={(v) => upSection('contact', 'discordQrCode', convertDriveLink(v))}
                    />

                    <SectionHeading>WhatsApp</SectionHeading>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                      {field('contact', 'whatsappNumber', 'Number (no +, e.g. 916379478168)')}
                      {field('contact', 'whatsappDisplay', 'Display Text (e.g. +91 63794 78168)')}
                    </div>
                    <Field
                      label="WhatsApp QR Code Image/Data URL (Optional)"
                      value={local.contact.whatsappQrCode || ''}
                      placeholder="Leave blank to auto-generate QR code"
                      onChange={(v) => upSection('contact', 'whatsappQrCode', convertDriveLink(v))}
                    />

                    <SectionHeading>LinkedIn</SectionHeading>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                      {field('contact', 'linkedinHandle', 'Handle')}
                      {field('contact', 'linkedinUrl', 'Profile URL')}
                    </div>
                    <Field
                      label="LinkedIn QR Code Image/Data URL (Optional)"
                      value={local.contact.linkedinQrCode || ''}
                      placeholder="Leave blank to auto-generate QR code"
                      onChange={(v) => upSection('contact', 'linkedinQrCode', convertDriveLink(v))}
                    />
                  </div>

                  {/* Dynamic Custom Contact Items */}
                  <div className={`${cardCls} p-4 sm:p-6`}>
                    <SectionHeading>Custom Contact Methods & QR Codes</SectionHeading>
                    <div className="space-y-4 mb-4">
                      {(local.contact.customContacts || []).map((c, i) => (
                        <div key={c.id} className={nestedCardCls}>
                          <div className="flex justify-between items-center mb-2 gap-2">
                            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#A1A1AA]">
                              Contact Item {i + 1}
                            </span>
                            <Pill
                              variant="danger"
                              onClick={() => {
                                const newContacts = (local.contact.customContacts || []).filter((_, idx) => idx !== i);
                                setLocal((p) => ({ ...p, contact: { ...p.contact, customContacts: newContacts } }));
                              }}
                            >
                              ✕ Remove
                            </Pill>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <Field
                              label="Title (e.g. Telegram, Matrix)"
                              value={c.title}
                              onChange={(v) => {
                                const newC = (local.contact.customContacts || []).map((item, idx) => idx === i ? { ...item, title: v } : item);
                                setLocal((p) => ({ ...p, contact: { ...p.contact, customContacts: newC } }));
                              }}
                            />
                            <Field
                              label="Display Value / Username"
                              value={c.value}
                              onChange={(v) => {
                                const newC = (local.contact.customContacts || []).map((item, idx) => idx === i ? { ...item, value: v } : item);
                                setLocal((p) => ({ ...p, contact: { ...p.contact, customContacts: newC } }));
                              }}
                            />
                          </div>
                          <Field
                            label="Target URL (Optional)"
                            value={c.url || ''}
                            placeholder="https://..."
                            onChange={(v) => {
                              const newC = (local.contact.customContacts || []).map((item, idx) => idx === i ? { ...item, url: v } : item);
                              setLocal((p) => ({ ...p, contact: { ...p.contact, customContacts: newC } }));
                            }}
                          />
                          <Field
                            label="Custom QR Code Image URL (Optional)"
                            value={c.qrCodeUrl || ''}
                            placeholder="Leave blank to auto-generate QR code from URL"
                            onChange={(v) => {
                              const newC = (local.contact.customContacts || []).map((item, idx) => idx === i ? { ...item, qrCodeUrl: v } : item);
                              setLocal((p) => ({ ...p, contact: { ...p.contact, customContacts: newC } }));
                            }}
                          />
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const newC = [...(local.contact.customContacts || []), { id: `contact-${Date.now()}`, title: 'Telegram', value: '@username', url: '' }];
                        setLocal((p) => ({ ...p, contact: { ...p.contact, customContacts: newC } }));
                      }}
                      className="w-full py-3 rounded-lg border border-dashed border-white/15 text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-[#E07A5F]/50 transition-colors cursor-pointer"
                    >
                      + Add Custom Contact Method
                    </button>
                  </div>
                </div>
              )}

              {/* ── SEO / META ── */}
              {tab === 'seo' && (
                <div className={`${cardCls} p-4 sm:p-6`}>
                  {field('meta', 'siteTitle', 'Browser Tab Title')}
                  {field('meta', 'metaDescription', 'Meta Description', true, 3)}
                  {field('meta', 'keywords', 'Keywords (comma separated)', true, 2)}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                    {field('meta', 'siteUrl', 'Canonical Site URL')}
                    {field('meta', 'siteName', 'OG Site Name')}
                  </div>
                </div>
              )}

              {/* ── FOOTER & NAV ── */}
              {tab === 'footer' && (
                <div className="space-y-5">
                  <div className={`${cardCls} p-4 sm:p-6`}>
                    <SectionHeading>Footer Settings & Social Links</SectionHeading>
                    {field('footer', 'ownerName', 'Owner Name')}

                    <label className={labelCls + ' mt-4 block'}>Social Links</label>
                    <div className="space-y-3 mb-4">
                      {local.footer.socialLinks.map((link, i) => (
                        <div key={i} className={nestedCardCls}>
                          <div className="flex justify-between items-center gap-2">
                            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#A1A1AA]">
                              Social Link {i + 1}
                            </span>
                            <Pill variant="danger" onClick={() => upSection('footer', 'socialLinks', local.footer.socialLinks.filter((_, idx) => idx !== i))}>
                              ✕ Remove
                            </Pill>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            <input
                              value={link.label}
                              placeholder="Label (e.g. GitHub)"
                              onChange={(e) => {
                                const arr = local.footer.socialLinks.map((l, idx) => idx === i ? { ...l, label: e.target.value } : l);
                                upSection('footer', 'socialLinks', arr);
                              }}
                              className={inputCls + ' sm:col-span-1'}
                            />
                            <input
                              value={link.url}
                              placeholder="URL (https://...)"
                              onChange={(e) => {
                                const arr = local.footer.socialLinks.map((l, idx) => idx === i ? { ...l, url: convertDriveLink(e.target.value) } : l);
                                upSection('footer', 'socialLinks', arr);
                              }}
                              className={inputCls + ' sm:col-span-2'}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => upSection('footer', 'socialLinks', [...local.footer.socialLinks, { label: '', url: '' }])}
                      className="w-full py-3 rounded-lg border border-dashed border-white/15 text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-[#E07A5F]/50 transition-colors cursor-pointer"
                    >
                      + Add Social Link
                    </button>
                  </div>

                  <div className={`${cardCls} p-4 sm:p-6`}>
                    <SectionHeading>Navigation Links</SectionHeading>
                    <div className="space-y-3 mb-4">
                      {local.navLinks.map((link, i) => (
                        <div key={i} className={nestedCardCls}>
                          <div className="flex justify-between items-center gap-2">
                            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#A1A1AA]">
                              Nav Item {i + 1}
                            </span>
                            <Pill variant="danger" onClick={() => setLocal((p) => ({ ...p, navLinks: p.navLinks.filter((_, idx) => idx !== i) }))}>
                              ✕ Remove
                            </Pill>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            <input
                              value={link.name}
                              placeholder="Label (e.g. Projects)"
                              onChange={(e) => {
                                const arr = local.navLinks.map((l, idx) => idx === i ? { ...l, name: e.target.value } : l);
                                setLocal((p) => ({ ...p, navLinks: arr }));
                              }}
                              className={inputCls + ' sm:col-span-1'}
                            />
                            <input
                              value={link.to}
                              placeholder="Target Section ID (e.g. projects)"
                              onChange={(e) => {
                                const arr = local.navLinks.map((l, idx) => idx === i ? { ...l, to: e.target.value } : l);
                                setLocal((p) => ({ ...p, navLinks: arr }));
                              }}
                              className={inputCls + ' sm:col-span-2'}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setLocal((p) => ({ ...p, navLinks: [...p.navLinks, { name: '', to: '' }] }))}
                      className="w-full py-3 rounded-lg border border-dashed border-white/15 text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-[#E07A5F]/50 transition-colors cursor-pointer"
                    >
                      + Add Navigation Link
                    </button>
                  </div>
                </div>
              )}

              {/* ── SKILLS ── */}
              {tab === 'skills' && (
                <div className="space-y-4">
                  <div className={`${cardCls} p-4 sm:p-5`}>
                    <SectionHeading>Skills Page Header</SectionHeading>
                    {field('pages', 'skillsHeading', 'Heading')}
                    {field('pages', 'skillsSubheading', 'Subheading', true, 2)}
                  </div>
                  {local.skillCategories.map((cat, ci) => (
                    <div key={cat.id} className={`${cardCls} p-4 sm:p-5`}>
                      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 mb-4">
                        <input
                          value={cat.title}
                          onChange={(e) => {
                            const arr = local.skillCategories.map((c, idx) => idx === ci ? { ...c, title: e.target.value } : c);
                            setLocal((p) => ({ ...p, skillCategories: arr }));
                          }}
                          className={inputCls + ' text-sm font-semibold flex-1 min-w-[10rem]'}
                          placeholder="Category name"
                        />
                        <div className="flex items-center gap-1.5 shrink-0">
                          <Pill
                            variant="subtle"
                            ariaLabel="Move category up"
                            onClick={() => {
                              if (ci > 0) {
                                const arr = [...local.skillCategories];
                                [arr[ci - 1], arr[ci]] = [arr[ci], arr[ci - 1]];
                                setLocal((p) => ({ ...p, skillCategories: arr }));
                              }
                            }}
                          >
                            ↑
                          </Pill>
                          <Pill
                            variant="subtle"
                            ariaLabel="Move category down"
                            onClick={() => {
                              if (ci < local.skillCategories.length - 1) {
                                const arr = [...local.skillCategories];
                                [arr[ci + 1], arr[ci]] = [arr[ci], arr[ci + 1]];
                                setLocal((p) => ({ ...p, skillCategories: arr }));
                              }
                            }}
                          >
                            ↓
                          </Pill>
                          <Pill
                            variant="danger"
                            ariaLabel={`Remove category ${cat.title}`}
                            onClick={() => setLocal((p) => ({ ...p, skillCategories: p.skillCategories.filter((_, i) => i !== ci) }))}
                          >
                            ✕
                          </Pill>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {cat.skills.map((sk, si) => (
                          <div
                            key={si}
                            className="flex items-center gap-1.5 bg-[#18181B] border border-white/10 px-3 py-1.5 rounded-full max-w-full"
                          >
                            <input
                              value={sk.name}
                              size={Math.max(sk.name.length + 1, 10)}
                              onChange={(e) => {
                                const arr = local.skillCategories.map((c, idx) =>
                                  idx === ci ? { ...c, skills: c.skills.map((s, sidx) => sidx === si ? { name: e.target.value } : s) } : c
                                );
                                setLocal((p) => ({ ...p, skillCategories: arr }));
                              }}
                              className="bg-transparent outline-none text-xs w-auto min-w-[7rem] max-w-[14rem] text-[#F4F4F5]"
                            />
                            <button
                              type="button"
                              aria-label={`Remove skill ${sk.name}`}
                              onClick={() => {
                                const arr = local.skillCategories.map((c, idx) =>
                                  idx === ci ? { ...c, skills: c.skills.filter((_, sidx) => sidx !== si) } : c
                                );
                                setLocal((p) => ({ ...p, skillCategories: arr }));
                              }}
                              className="text-red-400 hover:text-red-300 ml-0.5 text-xs leading-none p-1 cursor-pointer"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => {
                            const arr = local.skillCategories.map((c, idx) =>
                              idx === ci ? { ...c, skills: [...c.skills, { name: 'New Skill' }] } : c
                            );
                            setLocal((p) => ({ ...p, skillCategories: arr }));
                          }}
                          className="text-xs text-[#A1A1AA] hover:text-[#F4F4F5] px-3 py-1.5 border border-dashed border-white/15 hover:border-[#E07A5F]/50 rounded-full transition-colors cursor-pointer"
                        >
                          + skill
                        </button>
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setLocal((p) => ({ ...p, skillCategories: [...p.skillCategories, { id: `cat-${Date.now()}`, title: 'New Category', skills: [] }] }))}
                    className={`${cardCls} w-full p-4 text-sm font-medium text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-[#E07A5F]/50 text-center transition-colors border-dashed cursor-pointer`}
                  >
                    + Add Category
                  </button>
                </div>
              )}

              {/* ── EXPERIENCE ── */}
              {tab === 'experience' && (
                <div className="space-y-4">
                  <div className={`${cardCls} p-4 sm:p-5`}>
                    <SectionHeading>Experience Page Header &amp; Titles</SectionHeading>
                    {field('pages', 'experienceHeading', 'Page Heading')}
                    {field('pages', 'experienceSubheading', 'Page Subheading', true, 2)}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {field('pages', 'experienceSectionTitle', 'Experience Section Title')}
                      {field('pages', 'educationSectionTitle', 'Education Section Title')}
                    </div>
                  </div>
                  <SectionHeading>Experience Entries</SectionHeading>
                  {local.experience.map((exp, i) => (
                    <div key={exp.id} className={`${cardCls} p-4 sm:p-5`}>
                      <div className="flex justify-between items-center mb-4 gap-2">
                        <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-[#A1A1AA]">
                          Entry {i + 1}
                        </span>
                        <Pill variant="danger" onClick={() => setLocal((p) => ({ ...p, experience: p.experience.filter((_, idx) => idx !== i) }))}>
                          ✕ Remove
                        </Pill>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                        <Field label="Date" value={exp.date} onChange={(v) => setLocal((p) => ({ ...p, experience: p.experience.map((e, idx) => idx === i ? { ...e, date: v } : e) }))} />
                        <Field label="Job Title" value={exp.title} onChange={(v) => setLocal((p) => ({ ...p, experience: p.experience.map((e, idx) => idx === i ? { ...e, title: v } : e) }))} />
                      </div>
                      <Field label="Company" value={exp.company} onChange={(v) => setLocal((p) => ({ ...p, experience: p.experience.map((e, idx) => idx === i ? { ...e, company: v } : e) }))} />
                      <Field label="Description" value={exp.description} textarea rows={3} onChange={(v) => setLocal((p) => ({ ...p, experience: p.experience.map((e, idx) => idx === i ? { ...e, description: v } : e) }))} />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setLocal((p) => ({ ...p, experience: [...p.experience, { id: `exp-${Date.now()}`, date: '', title: '', company: '', description: '' }] }))}
                    className={`${cardCls} w-full p-4 text-sm font-medium text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-[#E07A5F]/50 text-center transition-colors border-dashed cursor-pointer`}
                  >
                    + Add Experience
                  </button>

                  <SectionHeading>Education</SectionHeading>
                  {local.education.map((edu, i) => (
                    <div key={edu.id} className={`${cardCls} p-4 sm:p-5`}>
                      <div className="flex justify-between items-center mb-4 gap-2">
                        <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-[#A1A1AA]">
                          Entry {i + 1}
                        </span>
                        <Pill variant="danger" onClick={() => setLocal((p) => ({ ...p, education: p.education.filter((_, idx) => idx !== i) }))}>
                          ✕ Remove
                        </Pill>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                        <Field label="Date" value={edu.date} onChange={(v) => setLocal((p) => ({ ...p, education: p.education.map((e, idx) => idx === i ? { ...e, date: v } : e) }))} />
                        <Field label="Degree Title" value={edu.title} onChange={(v) => setLocal((p) => ({ ...p, education: p.education.map((e, idx) => idx === i ? { ...e, title: v } : e) }))} />
                      </div>
                      <Field label="Institution" value={edu.institution} onChange={(v) => setLocal((p) => ({ ...p, education: p.education.map((e, idx) => idx === i ? { ...e, institution: v } : e) }))} />
                      <Field label="Description" value={edu.description} textarea rows={3} onChange={(v) => setLocal((p) => ({ ...p, education: p.education.map((e, idx) => idx === i ? { ...e, description: v } : e) }))} />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setLocal((p) => ({ ...p, education: [...p.education, { id: `edu-${Date.now()}`, date: '', title: '', institution: '', description: '' }] }))}
                    className={`${cardCls} w-full p-4 text-sm font-medium text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-[#E07A5F]/50 text-center transition-colors border-dashed cursor-pointer`}
                  >
                    + Add Education
                  </button>
                </div>
              )}

              {/* ── PROJECTS ── */}
              {tab === 'projects' && (
                <div className="space-y-4">
                  <div className={`${cardCls} p-4 sm:p-5`}>
                    <SectionHeading>Projects Section Copy</SectionHeading>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                      {field('pages', 'projectsHeading', 'Heading')}
                      {field('pages', 'projectsViewAllLabel', 'Home "View all" Link Label')}
                    </div>
                    {field('pages', 'projectsSubheading', 'Subheading', true, 2)}
                  </div>
                  {local.projects.map((proj, i) => (
                    <details key={proj.id} className={`${cardCls} group`}>
                      <summary className="flex items-center justify-between gap-3 p-4 sm:p-5 cursor-pointer list-none">
                        <div className="flex items-center gap-3 min-w-0">
                          {proj.thumbnail && (proj.thumbnail.startsWith('http') || proj.thumbnail.startsWith('data:') || proj.thumbnail.startsWith('/')) && (
                            <img src={proj.thumbnail} alt="" className="w-10 h-10 rounded-md object-cover shrink-0 border border-white/10" />
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#F4F4F5] truncate">
                              {proj.title || 'Untitled Project'}
                            </p>
                            <p className="text-xs font-mono text-[#A1A1AA] truncate">
                              {proj.category || 'Uncategorized'}
                              {proj.timeframe ? ` · ${proj.timeframe}` : ''}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            aria-label={`Delete ${proj.title || 'project'}`}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setLocal((p) => ({ ...p, projects: p.projects.filter((_, idx) => idx !== i) }));
                            }}
                            className="text-xs font-semibold px-3 py-1.5 min-h-[34px] rounded-lg border border-red-400/30 text-red-400 hover:bg-red-400/10 transition-colors cursor-pointer"
                          >
                            ✕
                          </button>
                          <span className="text-[#A1A1AA] text-sm group-open:rotate-180 transition-transform select-none">▾</span>
                        </div>
                      </summary>
                      <div className="px-4 sm:px-5 pb-5 border-t border-white/10 pt-4 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <Field
                            label="Title"
                            value={proj.title}
                            onChange={(v) => setLocal((p) => ({ ...p, projects: p.projects.map((pr, idx) => idx === i ? { ...pr, title: v } : pr) }))}
                          />
                          <Field
                            label="Slug (URL ID)"
                            value={proj.slug || ''}
                            placeholder="e.g. linux-health-monitor"
                            onChange={(v) => setLocal((p) => ({ ...p, projects: p.projects.map((pr, idx) => idx === i ? { ...pr, slug: v } : pr) }))}
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <Field
                            label="Category"
                            value={proj.category}
                            onChange={(v) => setLocal((p) => ({ ...p, projects: p.projects.map((pr, idx) => idx === i ? { ...pr, category: v } : pr) }))}
                          />
                          <Field
                            label="Role"
                            value={proj.role || ''}
                            placeholder="e.g. Creator & Maintainer"
                            onChange={(v) => setLocal((p) => ({ ...p, projects: p.projects.map((pr, idx) => idx === i ? { ...pr, role: v } : pr) }))}
                          />
                          <Field
                            label="Timeframe"
                            value={proj.timeframe || ''}
                            placeholder="e.g. 2024 – Present"
                            onChange={(v) => setLocal((p) => ({ ...p, projects: p.projects.map((pr, idx) => idx === i ? { ...pr, timeframe: v } : pr) }))}
                          />
                        </div>

                        <Field
                          label="Description"
                          value={proj.description}
                          textarea
                          rows={3}
                          onChange={(v) => setLocal((p) => ({ ...p, projects: p.projects.map((pr, idx) => idx === i ? { ...pr, description: v } : pr) }))}
                        />
                        <Field
                          label="Technologies (comma separated)"
                          value={proj.technologies.join(', ')}
                          onChange={(v) => setLocal((p) => ({ ...p, projects: p.projects.map((pr, idx) => idx === i ? { ...pr, technologies: v.split(',').map((s) => s.trim()).filter(Boolean) } : pr) }))}
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <Field
                            label="Live Demo / APK Release URL"
                            value={proj.liveDemo}
                            onChange={(v) => setLocal((p) => ({ ...p, projects: p.projects.map((pr, idx) => idx === i ? { ...pr, liveDemo: v } : pr) }))}
                          />
                          <Field
                            label="GitHub / Source URL"
                            value={proj.githubRepo}
                            onChange={(v) => setLocal((p) => ({ ...p, projects: p.projects.map((pr, idx) => idx === i ? { ...pr, githubRepo: v } : pr) }))}
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <Field
                            label="Project Logo URL (Optional)"
                            value={proj.logo || ''}
                            placeholder="https://... or imported asset"
                            onChange={(v) => setLocal((p) => ({ ...p, projects: p.projects.map((pr, idx) => idx === i ? { ...pr, logo: convertDriveLink(v) } : pr) }))}
                          />
                          <div className="mb-4 last:mb-0 min-w-0">
                            <label className={labelCls}>Logo Surface Style</label>
                            <select
                              value={proj.logoSurface || 'light'}
                              onChange={(e) =>
                                setLocal((p) => ({
                                  ...p,
                                  projects: p.projects.map((pr, idx) =>
                                    idx === i
                                      ? {
                                          ...pr,
                                          logoSurface: e.target.value as 'light' | 'dark' | 'flush',
                                        }
                                      : pr
                                  ),
                                }))
                              }
                              className={inputCls}
                            >
                              <option value="light">Light Matte Tile</option>
                              <option value="dark">Dark Matte Tile</option>
                              <option value="flush">Flush Borderless</option>
                            </select>
                          </div>
                        </div>
                        <Field
                          label="Thumbnail URL"
                          value={proj.thumbnail}
                          placeholder="Leave blank for no thumbnail, or enter https://..."
                          onChange={(v) => setLocal((p) => ({ ...p, projects: p.projects.map((pr, idx) => idx === i ? { ...pr, thumbnail: convertDriveLink(v) } : pr) }))}
                        />
                        {proj.thumbnail && (proj.thumbnail.startsWith('http') || proj.thumbnail.startsWith('data:') || proj.thumbnail.startsWith('/')) && (
                          <img src={proj.thumbnail} alt="Thumbnail preview" className="h-20 rounded-lg object-cover border border-white/10" />
                        )}

                        <SectionHeading>Case Study</SectionHeading>
                        <Field
                          label="Context"
                          value={proj.context || ''}
                          textarea
                          rows={2}
                          placeholder="Background or environment for this project..."
                          onChange={(v) => setLocal((p) => ({ ...p, projects: p.projects.map((pr, idx) => idx === i ? { ...pr, context: v } : pr) }))}
                        />
                        <Field
                          label="Problem"
                          value={proj.problem || ''}
                          textarea
                          rows={2}
                          placeholder="What problem did this project solve?"
                          onChange={(v) => setLocal((p) => ({ ...p, projects: p.projects.map((pr, idx) => idx === i ? { ...pr, problem: v } : pr) }))}
                        />
                        <Field
                          label="Decisions"
                          value={proj.decisions || ''}
                          textarea
                          rows={3}
                          placeholder="Key architectural or engineering trade-offs..."
                          onChange={(v) => setLocal((p) => ({ ...p, projects: p.projects.map((pr, idx) => idx === i ? { ...pr, decisions: v } : pr) }))}
                        />
                        <Field
                          label="Outcome"
                          value={proj.outcome || ''}
                          textarea
                          rows={2}
                          placeholder="Measurable result, deployment, or adoption..."
                          onChange={(v) => setLocal((p) => ({ ...p, projects: p.projects.map((pr, idx) => idx === i ? { ...pr, outcome: v } : pr) }))}
                        />
                      </div>
                    </details>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      const ts = Date.now();
                      setLocal((p) => ({
                        ...p,
                        projects: [
                          ...p.projects,
                          {
                            id: `proj-${ts}`,
                            slug: `new-project-${ts}`,
                            title: 'New Project',
                            description: '',
                            category: 'General',
                            technologies: [],
                            thumbnail: '',
                            liveDemo: '#',
                            githubRepo: '#',
                            role: '',
                            timeframe: '',
                            context: '',
                            problem: '',
                            decisions: '',
                            outcome: '',
                          },
                        ],
                      }));
                    }}
                    className={`${cardCls} w-full p-4 text-sm font-medium text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-[#E07A5F]/50 text-center transition-colors border-dashed cursor-pointer`}
                  >
                    + Add Project
                  </button>
                </div>
              )}

            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminPanel;
