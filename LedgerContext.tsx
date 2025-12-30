
import React, { createContext, useContext, useState, useEffect } from 'react';
import { CouncilLedger } from './types';
import { MemoryService } from './MemoryService';

const STORAGE_KEY = 'gemini_council_ledger';

interface LedgerContextType {
  ledger: CouncilLedger;
  updateLedger: (updates: Partial<CouncilLedger>) => void;
  resetLedger: () => void;
  syncArchiveStats: () => void;
}

const INITIAL_LEDGER: CouncilLedger = {
  coreObjective: '',
  strategicBlueprint: '',
  milestones: [],
  risks: [],
  nodeConnections: [],
  assetBridge: {},
  archiveStats: {
    entryCount: 0
  },
  lastUpdate: Date.now()
};

const LedgerContext = createContext<LedgerContextType | undefined>(undefined);

export const LedgerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ledger, setLedger] = useState<CouncilLedger>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const data = saved ? JSON.parse(saved) : INITIAL_LEDGER;
      // Ensure stats object and connections exist
      if (!data.archiveStats) data.archiveStats = { entryCount: 0 };
      if (!data.nodeConnections) data.nodeConnections = [];
      return data;
    } catch {
      return INITIAL_LEDGER;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ledger));
  }, [ledger]);

  const updateLedger = (updates: Partial<CouncilLedger>) => {
    setLedger(prev => ({
      ...prev,
      ...updates,
      assetBridge: updates.assetBridge ? { ...prev.assetBridge, ...updates.assetBridge } : prev.assetBridge,
      archiveStats: updates.archiveStats ? { ...prev.archiveStats, ...updates.archiveStats } : prev.archiveStats,
      lastUpdate: Date.now()
    }));
  };

  const syncArchiveStats = () => {
    const archive = MemoryService.getArchive();
    updateLedger({
      archiveStats: {
        entryCount: archive.length,
        lastArchivedAt: archive[0]?.timestamp
      }
    });
  };

  const resetLedger = () => {
    setLedger(INITIAL_LEDGER);
    MemoryService.clear();
  };

  return (
    <LedgerContext.Provider value={{ ledger, updateLedger, resetLedger, syncArchiveStats }}>
      {children}
    </LedgerContext.Provider>
  );
};

export const useLedger = () => {
  const context = useContext(LedgerContext);
  if (!context) throw new Error('useLedger must be used within a LedgerProvider');
  return context;
};
