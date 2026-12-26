import React, { createContext, useContext, useState, useEffect } from 'react';
import { CMSData } from './types';
import { defaultCMSData } from './defaultData';

interface CMSContextType {
  cmsData: CMSData;
  updateCMS: (patch: Partial<CMSData>) => void;
  resetCMS: () => void;
}

const DATA_VERSION = 'v18_emailjs_sunflower_dual_templates';

const mergeCMSData = (base: CMSData, patch: Partial<CMSData>): CMSData => ({
  ...base,
  ...patch,
  siteShell: { ...base.siteShell, ...(patch.siteShell || {}) },
  hero: { ...base.hero, ...(patch.hero || {}) },
  about: { ...base.about, ...(patch.about || {}) },
  pages: { ...base.pages, ...(patch.pages || {}) },
  widgets: { ...base.widgets, ...(patch.widgets || {}) },
  contact: { ...base.contact, ...(patch.contact || {}) },
  footer: { ...base.footer, ...(patch.footer || {}) },
  meta: { ...base.meta, ...(patch.meta || {}) },
});

const CMSContext = createContext<CMSContextType | undefined>(undefined);

export const CMSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cmsData, setCmsData] = useState<CMSData>(() => {
    try {
      const currentVer = localStorage.getItem('portfolio-cms-version');
      if (currentVer !== DATA_VERSION) {
        localStorage.setItem('portfolio-cms-version', DATA_VERSION);
        localStorage.setItem('portfolio-cms-data', JSON.stringify(defaultCMSData));
        return defaultCMSData;
      }
      const stored = localStorage.getItem('portfolio-cms-data');
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<CMSData>;
        return mergeCMSData(defaultCMSData, parsed);
      }
    } catch (e) {
      console.error('Error loading CMS data from localStorage:', e);
    }
    return defaultCMSData;
  });

  useEffect(() => {
    try {
      localStorage.setItem('portfolio-cms-version', DATA_VERSION);
      localStorage.setItem('portfolio-cms-data', JSON.stringify(cmsData));
    } catch (e) {
      console.error('Error saving CMS data to localStorage:', e);
    }
  }, [cmsData]);

  const updateCMS = (patch: Partial<CMSData>) => {
    setCmsData((prev) => mergeCMSData(prev, patch));
  };

  const resetCMS = () => {
    setCmsData(defaultCMSData);
    try {
      localStorage.setItem('portfolio-cms-version', DATA_VERSION);
      localStorage.setItem('portfolio-cms-data', JSON.stringify(defaultCMSData));
    } catch (e) {
      console.error('Error resetting CMS data in localStorage:', e);
    }
  };

  return (
    <CMSContext.Provider value={{ cmsData, updateCMS, resetCMS }}>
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
