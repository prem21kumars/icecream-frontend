import React, { createContext, useContext, useState, useEffect } from 'react';
import { CompanySettings } from '../types';
import { settingsService } from '../services/settingsService';
import { INITIAL_COMPANY_SETTINGS } from '../services/mockDataService';

interface BusinessEntity {
  id: string;
  name: string;
  tagline: string;
  location: string;
}

const BUSINESS_ENTITIES: BusinessEntity[] = [
  {
    id: 'ent-1',
    name: 'Mountain enterprises',
    tagline: 'Main Plant & Cold-Chain Processing Hub',
    location: 'Thirumullaivoyal, Chennai',
  },
  {
    id: 'ent-2',
    name: 'Chill Mount Ice Creams & Parlors',
    tagline: 'Specialty Retail & Bulk Supply Hub',
    location: 'Chennai, Tamil Nadu',
  },
];

interface CompanyContextType {
  settings: CompanySettings;
  updateSettings: (newSettings: Partial<CompanySettings>) => Promise<void>;
  currentEntity: BusinessEntity;
  switchEntity: (id: string) => void;
  availableEntities: BusinessEntity[];
  refreshSettings: () => Promise<void>;
}

const CompanyContext = createContext<CompanyContextType | undefined>(undefined);

export const CompanyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<CompanySettings>(INITIAL_COMPANY_SETTINGS);
  const [currentEntity, setCurrentEntity] = useState<BusinessEntity>(BUSINESS_ENTITIES[0]);

  const loadSettings = async () => {
    const s = await settingsService.getSettings();
    setSettings(s);
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const updateSettings = async (newSettings: Partial<CompanySettings>) => {
    const updated = await settingsService.updateSettings(newSettings);
    setSettings(updated);
  };

  const switchEntity = (id: string) => {
    const found = BUSINESS_ENTITIES.find((e) => e.id === id);
    if (found) setCurrentEntity(found);
  };

  return (
    <CompanyContext.Provider
      value={{
        settings,
        updateSettings,
        currentEntity,
        switchEntity,
        availableEntities: BUSINESS_ENTITIES,
        refreshSettings: loadSettings,
      }}
    >
      {children}
    </CompanyContext.Provider>
  );
};

export const useCompany = (): CompanyContextType => {
  const context = useContext(CompanyContext);
  if (!context) {
    throw new Error('useCompany must be used within a CompanyProvider');
  }
  return context;
};

