import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { CMSData } from './types';
import {
  BUNDLED_PUBLISHED_AT,
  defaultCMSData,
  mergeCMSData,
  resolveBundledProjectAssets,
} from './defaultData';

interface CMSContextType {
  cmsData: CMSData;
  updateCMS: (patch: Partial<CMSData>) => void;
  markPublished: (publishedAt: number) => void;
  resetCMS: () => void;
}

const DATA_VERSION = 'v19_chill_lowercase_about_bio';

const CMSContext = createContext<CMSContextType | undefined>(undefined);

export const CMSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cmsData, setCmsData] = useState<CMSData>(() => {
    try {
      const currentVer = localStorage.getItem('portfolio-cms-version');
      const storedPublishedAt = Number(localStorage.getItem('portfolio-cms-published-at') || '0') || 0;
      const stored = localStorage.getItem('portfolio-cms-data');
      const parsed = stored ? (JSON.parse(stored) as Partial<CMSData>) : null;

      // When CI/CD deploys a newer repo commit (cmsOverrides.json), refresh stale browser caches everywhere
      if (BUNDLED_PUBLISHED_AT > storedPublishedAt) {
        localStorage.setItem('portfolio-cms-version', DATA_VERSION);
        localStorage.setItem('portfolio-cms-published-at', String(BUNDLED_PUBLISHED_AT));
        localStorage.setItem('portfolio-cms-data', JSON.stringify(defaultCMSData));
        return defaultCMSData;
      }

      if (currentVer !== DATA_VERSION) {
        const preservedResumeUrl = parsed?.hero?.resumeUrl;
        const upgraded =
          preservedResumeUrl !== undefined && preservedResumeUrl !== defaultCMSData.hero.resumeUrl
            ? {
                ...defaultCMSData,
                hero: { ...defaultCMSData.hero, resumeUrl: preservedResumeUrl },
              }
            : defaultCMSData;
        localStorage.setItem('portfolio-cms-version', DATA_VERSION);
        localStorage.setItem(
          'portfolio-cms-published-at',
          String(Math.max(storedPublishedAt, BUNDLED_PUBLISHED_AT))
        );
        localStorage.setItem('portfolio-cms-data', JSON.stringify(upgraded));
        return upgraded;
      }
      if (parsed) {
        return resolveBundledProjectAssets(mergeCMSData(defaultCMSData, parsed));
      }
    } catch (e) {
      console.error('Error loading CMS data from localStorage:', e);
    }
    return defaultCMSData;
  });

  useEffect(() => {
    try {
      localStorage.setItem('portfolio-cms-version', DATA_VERSION);
      if (!localStorage.getItem('portfolio-cms-published-at')) {
        localStorage.setItem('portfolio-cms-published-at', String(BUNDLED_PUBLISHED_AT));
      }
      localStorage.setItem('portfolio-cms-data', JSON.stringify(cmsData));
    } catch (e) {
      console.error('Error saving CMS data to localStorage:', e);
    }
  }, [cmsData]);

  // Keep multiple open tabs (e.g. /admin + /) synchronized immediately when CMS saves
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key !== 'portfolio-cms-data' || !e.newValue) return;
      try {
        const parsed = JSON.parse(e.newValue) as Partial<CMSData>;
        setCmsData(resolveBundledProjectAssets(mergeCMSData(defaultCMSData, parsed)));
      } catch {
        // Ignore malformed cross-tab payload
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const updateCMS = useCallback((patch: Partial<CMSData>) => {
    setCmsData((prev) => resolveBundledProjectAssets(mergeCMSData(prev, patch)));
  }, []);

  const markPublished = useCallback((publishedAt: number) => {
    try {
      localStorage.setItem('portfolio-cms-published-at', String(publishedAt));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const resetCMS = useCallback(() => {
    setCmsData(defaultCMSData);
    try {
      localStorage.setItem('portfolio-cms-version', DATA_VERSION);
      localStorage.setItem('portfolio-cms-published-at', String(BUNDLED_PUBLISHED_AT));
      localStorage.setItem('portfolio-cms-data', JSON.stringify(defaultCMSData));
    } catch (e) {
      console.error('Error resetting CMS data in localStorage:', e);
    }
  }, []);

  return (
    <CMSContext.Provider value={{ cmsData, updateCMS, markPublished, resetCMS }}>
      {children}
    </CMSContext.Provider>
  );
};

export const useCMS = () => {
  const context = useContext(CMSContext);
  if (!context) {
    throw new Error('useCMS must be used within a CMSProvider');
  }
  return context;
};
