import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ThemeToggle } from "./ThemeToggle";
import { useCMS } from "../cms/CMSContext";
import { normalizeExternalHref } from "../utils/url";

export function FloatingActionIsland() {
  const [mounted, setMounted] = useState(false);
  const { cmsData } = useCMS();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  const resumeUrl =
    normalizeExternalHref(cmsData.hero.resumeUrl) ||
    "https://drive.google.com/file/d/1MwlG95bm4T963YPAS6rVrX8gYdeTDHah/view?usp=sharing";

  return (
    <div className="fixed bottom-4 inset-x-0 z-40 flex lg:hidden justify-center pointer-events-none px-4 pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-[var(--surface)]/95 backdrop-blur-md border border-[var(--border-strong)] shadow-sm pointer-events-auto">
        <div className="flex items-center justify-center min-w-[44px] min-h-[44px]">
          <ThemeToggle />
        </div>
        <Link
          to="/projects"
          className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-full font-mono text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors whitespace-nowrap"
        >
          Projects
        </Link>
        <a
          href={resumeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-full font-mono text-xs font-semibold bg-[var(--text)] text-[var(--bg)] hover:opacity-90 transition-opacity whitespace-nowrap"
        >
          Résumé ↗
        </a>
      </div>
    </div>
  );
}
