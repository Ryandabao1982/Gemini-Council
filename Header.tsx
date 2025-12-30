
import React from 'react';
import { ModelRole, CouncilLedger } from './types';

interface HeaderProps {
  view: 'Dashboard' | 'Council';
  setView: (v: 'Dashboard' | 'Council') => void;
  currentNode: ModelRole | null;
  neuralQueue: ModelRole[];
  ledger: CouncilLedger;
  clearSession: () => void;
  isAnyThinking: boolean;
}

export const Header: React.FC<HeaderProps> = ({ view, setView, currentNode, neuralQueue, ledger, clearSession, isAnyThinking }) => {
  return (
    <header className="h-14 md:h-20 flex-shrink-0 bg-slate-900/40 backdrop-blur-2xl border-b border-white/5 px-4 md:px-10 flex justify-between items-center z-50 relative">
      <div className="flex items-center gap-4">
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative w-8 h-8 md:w-12 md:h-12 bg-[#020617] rounded-xl flex items-center justify-center border border-white/10 shadow-2xl rotate-3 group-hover:rotate-0 transition-transform">
            <span className="font-black italic text-blue-500 text-lg md:text-2xl select-none">G</span>
          </div>
        </div>
        
        <div className="hidden xs:block">
          <h1 className="text-[10px] md:text-xs font-black text-white uppercase tracking-[0.3em] leading-tight">Gemini Council</h1>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className={`w-1.5 h-1.5 rounded-full ${isAnyThinking ? 'bg-blue-400 animate-pulse' : 'bg-emerald-400'}`}></span>
            <span className="text-[8px] md:text-[9px] text-slate-500 font-bold uppercase tracking-widest truncate max-w-[100px]">
              {currentNode ? `Neural Stream: ${currentNode}` : 'System Standby'}
            </span>
          </div>
        </div>
      </div>

      {/* Queue Indicator - Fluid hidden on small mobile */}
      <div className="flex-1 px-4 md:px-12 flex items-center justify-center overflow-hidden">
        {neuralQueue.length > 0 && (
          <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-4 duration-700">
             <span className="hidden lg:inline text-[9px] font-black text-slate-700 uppercase tracking-widest mr-2">Queue:</span>
             <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar mask-fade-edges">
                {neuralQueue.map((role, i) => (
                  <div key={i} className="flex items-center flex-shrink-0">
                     <span className="text-[8px] md:text-[10px] font-black px-2.5 py-1 rounded-full bg-blue-500/5 border border-blue-500/20 text-blue-400/70 uppercase">{role}</span>
                     {i < neuralQueue.length - 1 && <span className="text-slate-800 mx-0.5 text-[8px]">/</span>}
                  </div>
                ))}
             </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-3 md:gap-6">
        <button 
          onClick={clearSession} 
          className="p-2 text-slate-600 hover:text-red-400 transition-colors active:scale-90 hidden sm:block"
          title="Reset Neural Session"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>

        <nav className="flex bg-[#020617] p-1 rounded-2xl border border-white/5 shadow-inner">
          <button 
            onClick={() => setView('Council')} 
            className={`px-4 md:px-8 py-2 text-[10px] md:text-xs font-black rounded-xl transition-all duration-300 ${view === 'Council' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-600 hover:text-slate-400'}`}
          >
            CHAMBER
          </button>
          <button 
            onClick={() => setView('Dashboard')} 
            className={`relative px-4 md:px-8 py-2 text-[10px] md:text-xs font-black rounded-xl transition-all duration-300 ${view === 'Dashboard' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-600 hover:text-white'}`}
          >
            {view !== 'Dashboard' && (
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-blue-500 rounded-full animate-ping"></span>
            )}
            LAB
          </button>
        </nav>
      </div>
    </header>
  );
};
