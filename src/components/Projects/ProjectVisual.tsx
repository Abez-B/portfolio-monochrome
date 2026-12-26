import React, { useState } from 'react';
import {
  Check,
  Database,
  FileCode2,
  FileText,
  Layers,
  Monitor,
  RotateCcw,
  ScanLine,
  Smartphone,
  Terminal,
} from 'lucide-react';
import { Project } from '../../cms/types';
import thirukkuralLinuxScreenshot from '../../assets/images/projects/thirukkural-linux.jpg';
import thirukkuralShot1 from '../../assets/images/projects/thirukkural/1-main_widget_view.jpg';
import thirukkuralShot2 from '../../assets/images/projects/thirukkural/2-widget_customization.jpg';
import thirukkuralShot3 from '../../assets/images/projects/thirukkural/3-multiple_widget_sizes.jpg';
import thirukkuralShot4 from '../../assets/images/projects/thirukkural/4-android_usage.jpg';
import thirukkuralShot5Windows from '../../assets/images/projects/thirukkural/5-desktop_windows_usage.jpg';
import bureprintShotHome from '../../assets/images/projects/bureprint/1-home.jpg';
import bureprintShotDocs from '../../assets/images/projects/bureprint/2-documents.jpg';
import bureprintShotPrinters from '../../assets/images/projects/bureprint/3-printers.jpg';
import bureprintShotQueue from '../../assets/images/projects/bureprint/4-queue.jpg';
import bureprintShotSettings from '../../assets/images/projects/bureprint/5-settings.jpg';

interface ProjectVisualProps {
  project: Project;
  compact?: boolean;
}

type KuralSurface = 'screenshots' | 'android' | 'eww' | 'rainmeter';

const KURAL_SURFACES: { id: KuralSurface; label: string; ariaLabel?: string; platformHint: string }[] = [
  { id: 'screenshots', label: 'App Gallery', platformHint: 'Android, Linux & Windows captures' },
  { id: 'android', label: 'Android', ariaLabel: 'Android Widget', platformHint: 'Glance 4×2 · Android' },
  { id: 'eww', label: 'Linux Eww', platformHint: 'eww · Wayland / X11' },
  { id: 'rainmeter', label: 'Rainmeter', platformHint: 'ThirukkuralDaily.ini · Windows' },
];

const THIRUKKURAL_PHONE_SHOTS = [
  { src: thirukkuralShot1, alt: 'Thirukkural Daily Android home screen widget' },
  { src: thirukkuralShot2, alt: 'Thirukkural Daily widget theme and font customization' },
  { src: thirukkuralShot3, alt: 'Browse all 1,330 Kurals offline by Paal and Adhigaram' },
  { src: thirukkuralShot4, alt: 'Reader-first Kural view with multiple commentaries' },
];

const PIPELINE_STAGES = [
  {
    id: 'pymupdf',
    step: '01',
    title: 'PDF (PyMuPDF)',
    detail: 'Page rasterization & checkpoint tracking',
    icon: FileText,
  },
  {
    id: 'rows',
    step: '02',
    title: 'Row Detection',
    detail: 'Multi-column bilingual row segmentation',
    icon: Layers,
  },
  {
    id: 'pytorch',
    step: '03',
    title: 'OCR (PyTorch)',
    detail: 'GPU-accelerated Tamil & English recognition',
    icon: ScanLine,
  },
  {
    id: 'jsonl',
    step: '04',
    title: 'JSONL',
    detail: 'Resumable structured bilingual export',
    icon: Database,
  },
];

const SAMPLE_JSONL_LINES = [
  '{"page": 142, "en": "virtualization", "ta": "மெய்நிகராக்கம்", "domain": "computing", "checkpoint": "dict_04_p0142"}',
  '{"page": 142, "en": "kernel", "ta": "கரு", "domain": "systems", "checkpoint": "dict_04_p0142"}',
  '{"page": 143, "en": "compiler", "ta": "தொகுப்பி", "domain": "computing", "checkpoint": "dict_04_p0143"}',
];

const DEFAULT_TAMIL_SAMPLE = 'எழுத்துருக்கள் — தமிழ் எழுத்து வடிவமைப்பு';

const BUREPRINT_SCREENS = [
  { id: 'home', label: 'Home', src: bureprintShotHome, caption: 'Local printing dashboard' },
  { id: 'documents', label: 'Documents', src: bureprintShotDocs, caption: 'Offline photo & PDF import' },
  { id: 'printers', label: 'Printers', src: bureprintShotPrinters, caption: 'mDNS Wi-Fi & USB OTG discovery' },
  { id: 'queue', label: 'Queue', src: bureprintShotQueue, caption: 'Local print queue monitor' },
  { id: 'settings', label: 'Settings', src: bureprintShotSettings, caption: 'Zero telemetry & IPPS TLS' },
];

const BurePrintSpecimen: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.changedTouches[0]?.clientX ?? null);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX;
    const delta = endX - touchStartX;
    if (Math.abs(delta) > 36) {
      setActiveIdx((prev) =>
        delta < 0
          ? (prev + 1) % BUREPRINT_SCREENS.length
          : (prev - 1 + BUREPRINT_SCREENS.length) % BUREPRINT_SCREENS.length
      );
    }
    setTouchStartX(null);
  };

  const activeScreen = BUREPRINT_SCREENS[activeIdx];

  return (
    <div
      className="rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border)] bg-[var(--surface-hover)]">
        <span className="font-mono text-[11px] font-semibold text-[var(--text-muted)]">
          Mobile App Screens
        </span>
        <div
          role="tablist"
          aria-label="BurePrint app screens"
          className="inline-flex flex-nowrap max-w-full overflow-x-auto gap-1 rounded-lg p-1 bg-[var(--bg)] border border-[var(--border)]"
        >
          {BUREPRINT_SCREENS.map((item, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveIdx(idx)}
                className={`whitespace-nowrap shrink-0 px-2.5 py-1 rounded-md font-mono text-[11px] transition-colors ${
                  active
                    ? 'bg-[var(--text)] text-[var(--bg)] font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className={compact ? 'p-3.5 bg-[var(--bg)]' : 'p-4 sm:p-6 bg-[var(--bg)]'}>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {BUREPRINT_SCREENS.map((screen, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={screen.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`group text-left overflow-hidden rounded-xl border transition-all duration-200 bg-[#0B0B0D] ${
                  active
                    ? 'border-[var(--accent)] ring-1 ring-[var(--accent)] -translate-y-0.5'
                    : 'border-[var(--border)] hover:border-[var(--border-strong)] opacity-90 hover:opacity-100'
                }`}
              >
                <img
                  src={screen.src}
                  alt={`BurePrint ${screen.label} screen — ${screen.caption}`}
                  className="w-full h-auto block"
                  loading="lazy"
                />
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-4 py-2.5 border-t border-[var(--border)] bg-[var(--surface-hover)] flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-[var(--text-muted)]">
          {activeScreen.label} — {activeScreen.caption}
        </span>
        <span className="font-mono text-[11px] text-[var(--text-muted)]">
          Flutter · Kotlin USB Host · IPP/IPPS
        </span>
      </div>
    </div>
  );
};

const ThirukkuralSpecimen: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [surface, setSurface] = useState<KuralSurface>('screenshots');

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSurface(KURAL_SURFACES[(idx + 1) % KURAL_SURFACES.length].id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSurface(KURAL_SURFACES[(idx - 1 + KURAL_SURFACES.length) % KURAL_SURFACES.length].id);
    }
  };

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
      {/* Header & Surface Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border)] bg-[var(--surface-hover)]">
        <span className="font-mono text-[11px] font-semibold text-[var(--text-muted)]">
          Interactive Widget Surface
        </span>
        <div
          role="tablist"
          aria-label="Thirukkural widget surfaces"
          className="inline-flex flex-nowrap max-w-full overflow-x-auto gap-1 rounded-lg p-1 bg-[var(--bg)] border border-[var(--border)]"
        >
          {KURAL_SURFACES.map((item, idx) => {
            const active = surface === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`kural-tab-${item.id}`}
                aria-selected={active}
                aria-controls={`kural-panel-${item.id}`}
                aria-label={item.ariaLabel}
                tabIndex={active ? 0 : -1}
                onClick={() => setSurface(item.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`whitespace-nowrap shrink-0 px-2.5 py-1 rounded-md font-mono text-[11px] transition-colors ${
                  active
                    ? 'bg-[var(--text)] text-[var(--bg)] font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Surface Preview Canvas */}
      <div
        id={`kural-panel-${surface}`}
        role="tabpanel"
        aria-labelledby={`kural-tab-${surface}`}
        className={`${compact ? 'p-4 sm:p-5' : 'p-6 sm:p-8'} flex items-center justify-center bg-[var(--bg)]`}
      >
        {surface === 'android' && (
          <div className="w-full max-w-lg rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono text-[var(--text-muted)]">
                <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Kural #1 · கடவுள் வாழ்த்து</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                Offline
              </span>
            </div>
            <p className="text-base sm:text-lg font-bold leading-relaxed text-[var(--text)] mb-2" lang="ta">
              அகர முதல எழுத்தெல்லாம் ஆதி
              <br />
              பகவன் முதற்றே உலகு
            </p>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
              &ldquo;As the letter &lsquo;A&rsquo; leads all letters, so the Primal Lord leads all the world.&rdquo;
            </p>
          </div>
        )}

        {surface === 'eww' && (
          <div className="w-full max-w-lg rounded-lg border border-[var(--border-strong)] bg-[#141417] text-[#F4F4F5] overflow-hidden">
            <div className="flex items-center justify-between px-3.5 py-2 border-b border-white/10 bg-white/[0.04] font-mono text-[11px] text-gray-400">
              <span className="inline-flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-[#E07A5F]" aria-hidden="true" />
                <span>eww open kural-widget</span>
              </span>
              <span>Wayland / X11</span>
            </div>
            <div className="p-4 sm:p-5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-gray-400 mb-2">
                [01 / 1330] · arathuppal
              </div>
              <p className="text-base sm:text-lg font-semibold leading-relaxed text-white mb-2.5" lang="ta">
                அகர முதல எழுத்தெல்லாம் ஆதி
                <br />
                பகவன் முதற்றே உலகு
              </p>
              <p className="font-mono text-xs text-gray-300 leading-relaxed border-l-2 border-[#E07A5F]/70 pl-3">
                As &lsquo;A&rsquo; is the beginning of all letters, the Primal Creator is first in the universe.
              </p>
            </div>
          </div>
        )}

        {surface === 'rainmeter' && (
          <div className="w-full max-w-lg rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-5">
            <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-[var(--border)]">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-muted)]">
                <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Rainmeter · ThirukkuralDaily.ini</span>
              </span>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                Kural 0001
              </span>
            </div>
            <p className="text-base sm:text-lg font-semibold leading-relaxed text-[var(--text)] mb-2" lang="ta">
              அகர முதல எழுத்தெல்லாம் ஆதி
              <br />
              பகவன் முதற்றே உலகு
            </p>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
              &ldquo;A&rdquo; leads all letters; the Primal Lord leads all the world.
            </p>
          </div>
        )}

        {surface === 'screenshots' && (
          <div className="w-full space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {THIRUKKURAL_PHONE_SHOTS.map((shot) => (
                <figure
                  key={shot.alt}
                  className="overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)]"
                >
                  <img
                    src={shot.src}
                    alt={shot.alt}
                    className="w-full h-auto block"
                    loading="lazy"
                  />
                </figure>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <figure className="overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)]">
                <img
                  src={thirukkuralLinuxScreenshot}
                  alt="Thirukkural Daily Widget running on Arch Linux desktop with Eww"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </figure>
              <figure className="overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)]">
                <img
                  src={thirukkuralShot5Windows}
                  alt="Thirukkural Daily Widget running on Windows desktop with Rainmeter"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </figure>
            </div>
          </div>
        )}
      </div>

      {/* Offline Specs Bar */}
      <div className="px-4 py-2.5 border-t border-[var(--border)] bg-[var(--surface-hover)] flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-[var(--text-muted)]">
          1,330 Kurals · Zero cloud calls · com.abezb.thirukuraldaily
        </span>
        <span className="font-mono text-[11px] text-[var(--text-muted)]">
          {KURAL_SURFACES.find((s) => s.id === surface)?.platformHint}
        </span>
      </div>
    </div>
  );
};

const OcrPipelineSpecimen: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [activeStage, setActiveStage] = useState<string>('pymupdf');
  const [showJsonl, setShowJsonl] = useState<boolean>(false);
  const [copiedJsonl, setCopiedJsonl] = useState<boolean>(false);

  const selectedStage =
    PIPELINE_STAGES.find((stage) => stage.id === activeStage) || PIPELINE_STAGES[0];

  const handleCopyJsonl = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(SAMPLE_JSONL_LINES.join('\n'));
      setCopiedJsonl(true);
      window.setTimeout(() => setCopiedJsonl(false), 1800);
    }
  };

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border)] bg-[var(--surface-hover)]">
        <span className="font-mono text-[11px] font-semibold text-[var(--text-muted)]">
          Resumable Extraction Pipeline
        </span>
        <button
          type="button"
          aria-expanded={showJsonl}
          onClick={() => setShowJsonl((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md font-mono text-[11px] border transition-colors ${
            showJsonl
              ? 'bg-[var(--text)] text-[var(--bg)] border-transparent font-semibold'
              : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--border-strong)]'
          }`}
        >
          <FileCode2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{showJsonl ? 'Hide Sample JSONL' : 'View Sample JSONL'}</span>
        </button>
      </div>

      <div className={compact ? 'p-4' : 'p-5 sm:p-6'}>
        {/* 4-Stage Pipeline Schematic */}
        <div
          className="grid grid-cols-2 lg:grid-cols-4 gap-2"
          role="group"
          aria-label="OCR pipeline stages"
        >
          {PIPELINE_STAGES.map((stage) => {
            const Icon = stage.icon;
            const isSelected = activeStage === stage.id;
            return (
              <button
                key={stage.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setActiveStage(stage.id)}
                className={`text-left p-3 sm:p-3.5 rounded-lg border transition-colors ${
                  isSelected
                    ? 'border-[var(--accent)] bg-[var(--surface-hover)]'
                    : 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[10px] text-[var(--text-muted)]">
                    Stage {stage.step}
                  </span>
                  <Icon
                    className={`w-4 h-4 ${
                      isSelected ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                    }`}
                    aria-hidden="true"
                  />
                </div>
                <div className="font-mono text-xs font-bold text-[var(--text)] mb-1">
                  {stage.title}
                </div>
                <p className="text-[11px] text-[var(--text-muted)] leading-snug">
                  {stage.detail}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Stage Summary */}
        <div className="mt-3 px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs text-[var(--text)] font-semibold">
            {selectedStage.title}
          </span>
          <span className="text-xs text-[var(--text-muted)]">
            {selectedStage.detail}
          </span>
        </div>

        {/* Toggleable Sample JSONL Bilingual Output */}
        {showJsonl && (
          <div className="mt-3 rounded-lg border border-[var(--border-strong)] bg-[#141417] text-[#F4F4F5] overflow-hidden">
            <div className="flex items-center justify-between px-3.5 py-2 border-b border-white/10 bg-white/[0.04]">
              <span className="font-mono text-[11px] text-gray-300">
                Sample bilingual output schema (JSONL)
              </span>
              <button
                type="button"
                onClick={handleCopyJsonl}
                className="inline-flex items-center gap-1 font-mono text-[11px] text-gray-300 hover:text-white transition-colors"
                aria-label="Copy sample JSONL"
              >
                {copiedJsonl ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <span>Copy</span>
                )}
              </button>
            </div>
            <pre className="p-3.5 text-[11px] leading-relaxed font-mono overflow-x-auto text-gray-200">
              <code>{SAMPLE_JSONL_LINES.join('\n')}</code>
            </pre>
          </div>
        )}
      </div>

      <div className="px-4 py-2.5 border-t border-[var(--border)] bg-[var(--surface-hover)] flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-[var(--text-muted)]">
          14 dictionaries · ~5,600 pages
        </span>
        <span className="font-mono text-[11px] text-[var(--text-muted)]">
          Resumable bilingual JSONL corpus
        </span>
      </div>
    </div>
  );
};

const FontSpecimenTester: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [sampleText, setSampleText] = useState<string>(DEFAULT_TAMIL_SAMPLE);
  const [fontSize, setFontSize] = useState<number>(26);
  const [highContrastDark, setHighContrastDark] = useState<boolean>(false);

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
      {/* Controls Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border)] bg-[var(--surface-hover)]">
        <span className="font-mono text-[11px] font-semibold text-[var(--text-muted)]">
          Live Tamil Font Specimen
        </span>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 font-mono text-[11px] text-[var(--text-muted)]">
            <span>Size</span>
            <input
              type="range"
              min={18}
              max={36}
              step={2}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              aria-label="Preview font size"
              className="w-24 accent-[var(--accent)] cursor-pointer"
            />
            <span className="w-9 text-right tabular-nums text-[var(--text)] font-semibold">
              {fontSize}px
            </span>
          </label>

          <button
            type="button"
            aria-pressed={highContrastDark}
            onClick={() => setHighContrastDark((prev) => !prev)}
            className="px-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--surface)] font-mono text-[11px] text-[var(--text)] hover:border-[var(--border-strong)] transition-colors"
          >
            {highContrastDark ? 'Ink on Paper' : 'Paper on Ink'}
          </button>
        </div>
      </div>

      {/* Interactive Specimen Stage */}
      <div className={compact ? 'p-4 space-y-3' : 'p-5 sm:p-6 space-y-4'}>
        <div
          className={`rounded-lg border px-4 py-5 sm:px-6 sm:py-7 transition-colors ${
            highContrastDark
              ? 'bg-[#18181B] text-[#F4F4F5] border-white/15'
              : 'bg-[#F8F7F4] text-[#18181B] border-black/10'
          }`}
        >
          <p
            style={{ fontSize: `${fontSize}px`, lineHeight: 1.45 }}
            className="font-medium break-words min-h-[3.2rem]"
            lang="ta"
          >
            {sampleText.trim() ? sampleText : DEFAULT_TAMIL_SAMPLE}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <label htmlFor="ezhuthurukal-specimen-input" className="sr-only">
            Type Tamil or custom preview text
          </label>
          <input
            id="ezhuthurukal-specimen-input"
            type="text"
            value={sampleText}
            onChange={(e) => setSampleText(e.target.value)}
            placeholder={DEFAULT_TAMIL_SAMPLE}
            className="flex-1 bg-[var(--bg)] border border-[var(--border)] rounded-lg px-3 py-2 text-xs sm:text-sm text-[var(--text)] focus:outline-none focus:border-[var(--border-strong)]"
          />
          {sampleText !== DEFAULT_TAMIL_SAMPLE && (
            <button
              type="button"
              onClick={() => setSampleText(DEFAULT_TAMIL_SAMPLE)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] font-mono text-xs text-[var(--text)] hover:border-[var(--border-strong)] transition-colors shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      <div className="px-4 py-2.5 border-t border-[var(--border)] bg-[var(--surface-hover)] flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-[var(--text-muted)]">
          Interactive Tamil typography tester · ezhuthurukal.pages.dev
        </span>
        <span className="font-mono text-[11px] text-[var(--text-muted)]">
          {highContrastDark ? 'Dark ink canvas' : 'Light paper canvas'}
        </span>
      </div>
    </div>
  );
};

const ProjectVisual: React.FC<ProjectVisualProps> = ({ project, compact = false }) => {
  const [imgError, setImgError] = useState(false);

  const trimmedThumb = project.thumbnail?.trim() || '';
  const hasRealThumbnail =
    Boolean(trimmedThumb) &&
    !trimmedThumb.startsWith('data:image/svg+xml') &&
    !imgError;

  if (hasRealThumbnail) {
    return (
      <div className="space-y-6">
        <figure className="space-y-2">
          <div className="w-full overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
            <img
              src={trimmedThumb}
              alt={`${project.title} screenshot`}
              onError={() => setImgError(true)}
              className="w-full h-auto block"
            />
          </div>
          <figcaption className="font-mono text-[11px] text-[var(--text-muted)]">
            {project.title} — {project.role || project.category}
          </figcaption>
        </figure>
        {(project.id === 'proj-1' || project.slug === 'thirukkural-daily-widget') && (
          <ThirukkuralSpecimen compact={compact} />
        )}
        {(project.id === 'proj-3' || project.slug === 'ezhuthurukal-font-platform') && (
          <FontSpecimenTester compact={compact} />
        )}
      </div>
    );
  }

  if (project.id === 'proj-1' || project.slug === 'thirukkural-daily-widget') {
    return <ThirukkuralSpecimen compact={compact} />;
  }

  if (project.id === 'proj-2' || project.slug === 'tamil-technical-lexicon-ocr') {
    return <OcrPipelineSpecimen compact={compact} />;
  }

  if (project.id === 'proj-3' || project.slug === 'ezhuthurukal-font-platform') {
    return <FontSpecimenTester compact={compact} />;
  }

  if (project.id === 'proj-7' || project.slug === 'bureprint-local-printing-app') {
    return <BurePrintSpecimen compact={compact} />;
  }

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <div className="font-mono text-xs text-[var(--text-muted)] mb-2">
        {project.category}
      </div>
      <div className="font-display text-lg font-bold text-[var(--text)] mb-3">
        {project.title}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {project.technologies.map((tech, idx) => (
          <span
            key={idx}
            className="font-mono text-[11px] px-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--surface-hover)] text-[var(--text)]"
          >
            {tech}
          </span>
        ))}
      </div>
    </div>
  );
};

export default ProjectVisual;
