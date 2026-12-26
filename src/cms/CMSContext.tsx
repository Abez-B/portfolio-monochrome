import React, { createContext, useContext, useState, useEffect } from 'react';
import { CMSData } from './types';
import { defaultCMSData } from './defaultData';

interface CMSContextType {
  cmsData: CMSData;
  updateCMS: (patch: Partial<CMSData>) => void;
  resetCMS: () => void;
}

const DATA_VERSION = 'v13_thirukkural_fastlane';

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
        return {
          ...defaultCMSData,
          ...parsed,
          hero: { ...defaultCMSData.hero, ...(parsed.hero || {}) },
          about: { ...defaultCMSData.about, ...(parsed.about || {}) },
          contact: { ...defaultCMSData.contact, ...(parsed.contact || {}) },
          footer: { ...defaultCMSData.footer, ...(parsed.footer || {}) },
          meta: { ...defaultCMSData.meta, ...(parsed.meta || {}) },
        };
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
    setCmsData((prev) => ({
      ...prev,
      ...patch,
      hero: patch.hero ? { ...prev.hero, ...patch.hero } : prev.hero,
      about: patch.about ? { ...prev.about, ...patch.about } : prev.about,
      contact: patch.contact ? { ...prev.contact, ...patch.contact } : prev.contact,
      footer: patch.footer ? { ...prev.footer, ...patch.footer } : prev.footer,
      meta: patch.meta ? { ...prev.meta, ...patch.meta } : prev.meta,
    }));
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
