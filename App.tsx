
import React, { useState, useEffect } from 'react';
import { LedgerProvider } from './LedgerContext';
import { useCouncil } from './useCouncil';
import { Header } from './Header';
import { CouncilView } from './CouncilView';
import { DashboardView } from './DashboardView';

const AppContent: React.FC = () => {
  const [view, setView] = useState<'Dashboard' | 'Council'>('Council');
  const council = useCouncil();

  // Fix for mobile viewport height issues
  useEffect(() => {
    const setHeight = () => {
      document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
    };
    setHeight();
    window.addEventListener('resize', setHeight);
    return () => window.removeEventListener('resize', setHeight);
  }, []);

  return (
    <div 
      className="flex flex-col bg-[#020617] text-slate-100 overflow-hidden font-sans selection:bg-blue-500/30"
      style={{ height: 'calc(var(--vh, 1vh) * 100)' }}
    >
      <style>{`
        :root { --vh: 1vh; }
        .custom-scrollbar { -webkit-overflow-scrolling: touch; }
        .custom-scrollbar::-webkit-scrollbar { width: 5px; height: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #334155; }
        
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        
        .prose p { margin-bottom: 1rem; line-height: 1.6; }
        .prose strong { color: #f8fafc; font-weight: 700; }
        
        @keyframes pulse-soft { 0%, 100% { opacity: 0.4; transform: scale(1); } 50% { opacity: 0.8; transform: scale(1.05); } }
        .animate-pulse-soft { animation: pulse-soft 4s ease-in-out infinite; }

        @keyframes scanline { 
          0% { transform: translateY(-100%); } 
          100% { transform: translateY(100%); } 
        }
        .animate-scanline { animation: scanline 8s linear infinite; }

        .perspective-view {
          transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.5s ease-out;
        }
        
        /* Ensure absolute views fill the parent correctly */
        .view-wrapper {
          width: 100%;
          height: 100%;
        }
      `}</style>

      {/* Global Background Scanline Effect */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-20">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-500/5 to-transparent h-20 animate-scanline"></div>
      </div>

      <Header 
        view={view} 
        setView={setView} 
        currentNode={council.currentNode} 
        neuralQueue={council.neuralQueue} 
        ledger={council.ledger}
        clearSession={council.clearSession}
        isAnyThinking={council.members.some(m => m.isThinking)}
      />

      <div className="flex-1 overflow-hidden relative z-10">
        <div className={`absolute inset-0 flex perspective-view ${view === 'Council' ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0 pointer-events-none'}`}>
          <CouncilView council={council} onNavigateToLab={() => setView('Dashboard')} />
        </div>
        <div className={`absolute inset-0 flex perspective-view ${view === 'Dashboard' ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0 pointer-events-none'}`}>
          <DashboardView council={council} />
        </div>
      </div>

      <footer className="h-10 bg-slate-950/80 backdrop-blur-md border-t border-white/5 px-4 md:px-10 flex justify-between items-center text-[8px] md:text-[10px] text-slate-600 font-black uppercase tracking-[0.4em] flex-shrink-0 z-50">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Link: Nominal</span>
          </div>
          <span className="hidden sm:inline opacity-30">|</span>
          <span className="hidden sm:inline">Sync Coherence: 99.9%</span>
        </div>
        <div className="flex items-center gap-2">
          <span>v4.1.0-LAB-EDITION</span>
        </div>
      </footer>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <LedgerProvider>
      <AppContent />
    </LedgerProvider>
  );
};

export default App;
