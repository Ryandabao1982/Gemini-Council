
import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useCouncil } from './useCouncil';
import { ModelRole, CouncilMember } from './types';

const COMPATIBLE_MODELS = [
  { id: 'gemini-3-flash-preview', label: 'Gemini 3 Flash (High-Speed Reasoning)' },
  { id: 'gemini-3-pro-preview', label: 'Gemini 3 Pro (Complex Logic/Coding)' },
  { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (Maps/Search Support)' },
  { id: 'gemini-flash-lite-latest', label: 'Gemini Flash Lite (Distillation)' },
  { id: 'gemini-2.5-flash-image', label: 'Gemini 2.5 Image (Artist/Visuals)' },
  { id: 'gemini-3-pro-image-preview', label: 'Gemini 3 Pro Image (High-Fidelity)' },
  { id: 'gemini-2.5-flash-preview-tts', label: 'Gemini 2.5 TTS (Vocal/Orator)' },
  { id: 'veo-3.1-fast-generate-preview', label: 'Veo 3.1 Fast (Temporal/Director)' },
  { id: 'veo-3.1-generate-preview', label: 'Veo 3.1 High-Res (Director)' },
  { id: 'custom', label: 'Custom Neural Model...' }
];

/**
 * Centered Hub-and-Spoke Topology
 * Architect is the central node, others are equidistant around it.
 */
const NODE_POSITIONS: Record<ModelRole, { x: number, y: number }> = {
  Architect: { x: 50, y: 50 },      // Center Hub
  Scout: { x: 50, y: 15 },          // North
  Artist: { x: 18, y: 25 },         // North-West
  Orator: { x: 82, y: 25 },         // North-East
  Specialist: { x: 15, y: 55 },      // West
  ProjectManager: { x: 85, y: 55 },  // East
  Director: { x: 25, y: 85 },       // South-West
  Chronicler: { x: 75, y: 85 },     // South-East
};

const NeuralForceTopology: React.FC<{ ledger: any, currentNode: ModelRole | null }> = ({ ledger, currentNode }) => {
  const connections = ledger.nodeConnections || [];
  
  return (
    <div className="w-full aspect-square bg-slate-950/60 rounded-[2.5rem] md:rounded-[3rem] border border-white/5 p-6 md:p-8 relative overflow-hidden shadow-3xl flex flex-col group transition-all duration-700 hover:border-blue-500/20 backdrop-blur-3xl">
      <h3 className="text-[9px] md:text-[10px] font-black text-blue-500/60 uppercase tracking-[0.4em] mb-4 text-center">Neural Force Topology</h3>
      <div className="flex-1 relative flex items-center justify-center">
        {/* We use a wider viewBox internally to provide padding for role labels */}
        <svg viewBox="-5 -5 110 110" className="w-full h-full overflow-visible drop-shadow-2xl">
          <defs>
            <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
            </radialGradient>
          </defs>
          
          <circle cx="50" cy="50" r="40" fill="url(#centerGlow)" className="animate-pulse-soft" />

          {/* Connection Weight Paths */}
          {connections.map((c: any, i: number) => {
            const from = NODE_POSITIONS[c.from as ModelRole];
            const to = NODE_POSITIONS[c.to as ModelRole];
            if (!from || !to) return null;
            return (
              <line 
                key={`${c.from}-${c.to}-${i}`} 
                x1={from.x} y1={from.y} x2={to.x} y2={to.y} 
                stroke="#3b82f6" 
                strokeWidth={Math.min(c.weight * 0.4, 2.5)} 
                strokeOpacity={0.15 + (c.weight * 0.1)} 
                strokeDasharray={c.weight > 2 ? "none" : "1 1.5"}
                className="transition-all duration-1000 ease-in-out"
              />
            );
          })}

          {/* Active Logic Nodes */}
          {Object.entries(NODE_POSITIONS).map(([role, pos]) => {
            const isActive = currentNode === role;
            const isArchitect = role === 'Architect';
            
            return (
              <g key={role} className="transition-all duration-500">
                {/* Visual indicator ring for active node */}
                {isActive && (
                  <circle 
                    cx={pos.x} cy={pos.y} 
                    r={7} 
                    fill="transparent" 
                    stroke="#3b82f6" 
                    strokeWidth="0.5" 
                    className="animate-ping"
                  />
                )}
                
                <circle 
                  cx={pos.x} cy={pos.y} 
                  r={isArchitect ? 4.5 : 3.2} 
                  fill={isActive ? '#3b82f6' : isArchitect ? '#1e40af' : '#1e293b'}
                  className={`transition-all duration-700 ease-out cursor-help ${isActive ? 'shadow-[0_0_25px_rgba(59,130,246,0.6)]' : 'hover:fill-slate-600'}`} 
                >
                  <title>{role}</title>
                </circle>

                <text 
                  x={pos.x} y={pos.y + (pos.y > 50 ? 8 : -6)} 
                  textAnchor="middle" 
                  fill={isActive ? '#93c5fd' : '#475569'}
                  style={{ fontSize: '3.2px' }}
                  className="font-black uppercase tracking-[0.2em] pointer-events-none transition-colors duration-500 select-none"
                >
                  {role}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="absolute bottom-4 left-0 right-0 text-center">
         <span className="text-[7px] md:text-[8px] font-black text-slate-800 uppercase tracking-[0.4em]">Synchrony Weight Mapping</span>
      </div>
    </div>
  );
};

const NodeInspector: React.FC<{ member: CouncilMember, onUpdate: (updates: Partial<CouncilMember>) => void }> = ({ member, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [persona, setPersona] = useState(member.persona || '');
  const [modelId, setModelId] = useState(member.modelId || '');
  const [isCustomModel, setIsCustomModel] = useState(!COMPATIBLE_MODELS.some(m => m.id === member.modelId));
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    if (!modelId.trim()) {
      setError("Model ID required.");
      return;
    }
    setError(null);
    onUpdate({ persona, modelId });
    setIsEditing(false);
  };

  return (
    <div className={`p-5 md:p-6 rounded-[1.8rem] md:rounded-[2rem] border transition-all duration-500 ${isEditing ? 'bg-slate-800 border-blue-500 shadow-3xl z-10' : 'bg-slate-900/40 border-white/5 hover:border-white/10'}`}>
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-2.5 h-2.5 rounded-full bg-${member.color}-500 shadow-[0_0_10px_rgba(59,130,246,0.2)]`}></div>
          <div>
            <h4 className={`text-xs md:text-sm font-black uppercase tracking-[0.2em] text-${member.color}-400`}>{member.name}</h4>
            <span className="text-[8px] md:text-[9px] font-mono text-slate-600 uppercase tracking-tighter">{member.modelId}</span>
          </div>
        </div>
        <button 
          onClick={() => isEditing ? handleSave() : setIsEditing(true)} 
          className={`text-[8px] md:text-[9px] font-black uppercase tracking-[0.3em] px-3 md:px-4 py-1.5 rounded-full transition-all active:scale-95 ${isEditing ? 'bg-blue-600 text-white shadow-lg' : 'text-blue-500 bg-blue-500/5 hover:bg-blue-500/10'}`}
        >
          {isEditing ? 'Sync' : 'Tune'}
        </button>
      </div>

      {isEditing ? (
        <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-500">
          <select 
            value={isCustomModel ? 'custom' : modelId}
            onChange={(e) => {
              if (e.target.value === 'custom') setIsCustomModel(true);
              else { setIsCustomModel(false); setModelId(e.target.value); }
            }}
            className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-[10px] md:text-[11px] text-slate-300 outline-none focus:border-blue-500 transition-all cursor-pointer"
          >
            {COMPATIBLE_MODELS.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}
          </select>
          {isCustomModel && (
            <input 
              type="text" value={modelId} onChange={(e) => setModelId(e.target.value)}
              placeholder="Custom Model ID..."
              className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-[10px] md:text-[11px] text-slate-300 font-mono outline-none focus:border-blue-500"
            />
          )}
          <textarea 
            value={persona} onChange={(e) => setPersona(e.target.value)}
            className="w-full h-32 md:h-40 bg-slate-950 border border-white/10 rounded-xl p-4 text-[10px] md:text-[11px] text-slate-300 font-mono resize-none focus:border-blue-500 outline-none custom-scrollbar"
          />
          {error && <div className="text-[8px] text-red-400 font-bold uppercase tracking-widest">{error}</div>}
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-[10px] md:text-[11px] text-slate-500 line-clamp-2 italic leading-relaxed font-medium">
            {member.persona?.split('\n')[0] || member.description}
          </p>
          <div className="flex justify-between items-center text-[8px] md:text-[9px] font-black uppercase tracking-widest text-slate-700">
             <span>{member.description}</span>
             {member.isThinking && <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(59,130,246,0.4)]"></div>}
          </div>
        </div>
      )}
    </div>
  );
};

export const DashboardView: React.FC<{ council: ReturnType<typeof useCouncil> }> = ({ council }) => {
  return (
    <main className="h-full w-full flex overflow-hidden relative flex-col bg-[#020617]">
      <div className="flex-1 overflow-y-auto custom-scrollbar scroll-smooth p-5 sm:p-10 md:p-16 lg:p-24">
        {/* Title Header Section */}
        <div className="mb-10 md:mb-24 animate-in fade-in slide-in-from-top-12 duration-1000">
          <h2 className="text-4xl md:text-9xl font-black text-white tracking-tighter uppercase leading-none mb-4 md:mb-6">Council <span className="text-blue-600">LAB</span></h2>
          <div className="flex items-center gap-4 md:gap-8">
            <div className="h-0.5 w-10 md:w-20 bg-blue-600"></div>
            <p className="text-slate-500 font-black uppercase tracking-[0.4em] md:tracking-[0.6em] text-[8px] md:text-[14px] opacity-60">Neural Tuning & Project Command</p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 md:gap-20 items-start">
           
           {/* Mobile-Specific Ordering: We want Topology closer to the top on mobile for quick status check */}
           <div className="xl:hidden">
              <NeuralForceTopology ledger={council.ledger} currentNode={council.currentNode} />
           </div>

           {/* Primary Insights Column */}
           <div className="xl:col-span-7 space-y-12 md:space-y-24">
              {/* Strategic Ledger */}
              <div className="p-8 md:p-16 bg-slate-900/20 backdrop-blur-3xl border border-white/5 rounded-[3rem] md:rounded-[4rem] shadow-3xl relative overflow-hidden group hover:bg-slate-900/30 transition-all duration-700">
                 <div className="flex justify-between items-center mb-10 relative z-10">
                    <h3 className="text-[10px] md:text-[11px] font-black text-blue-500 uppercase tracking-[0.4em] md:tracking-[0.5em]">Neural Shared Ledger</h3>
                    <button onClick={council.syncArchiveStats} className="p-3 md:p-4 bg-white/5 hover:bg-white/10 rounded-xl md:rounded-2xl border border-white/5 transition-all active:scale-90 shadow-2xl">
                       <svg className="w-4 h-4 md:w-5 md:h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </button>
                 </div>
                 <div className="space-y-10 md:space-y-16 relative z-10">
                    <div className="space-y-4">
                       <label className="text-[9px] md:text-[10px] font-black text-slate-700 uppercase tracking-[0.4em] block">Active Mission Objective</label>
                       <div className="p-6 md:p-10 bg-slate-950/60 rounded-[2rem] md:rounded-[3rem] border border-white/5 shadow-inner">
                          <p className="text-xl md:text-4xl font-black text-slate-100 italic leading-tight tracking-tight">“{council.ledger.coreObjective || 'Standing by for mission directive...' }”</p>
                       </div>
                    </div>
                    <div className="space-y-4">
                       <label className="text-[9px] md:text-[10px] font-black text-slate-700 uppercase tracking-[0.4em] block">Strategic Consensus Blueprint</label>
                       <div className="text-xs md:text-lg text-slate-400 prose prose-invert max-w-none bg-slate-950/40 p-6 md:p-14 rounded-[2.5rem] md:rounded-[3.5rem] border border-white/5 max-h-[500px] md:max-h-[700px] overflow-y-auto custom-scrollbar shadow-3xl font-medium">
                          <ReactMarkdown>{council.ledger.strategicBlueprint || '_Awaiting consensus orchestration to manifest blueprint..._'}</ReactMarkdown>
                       </div>
                    </div>
                 </div>
              </div>

              {/* Asset Bridge Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-12">
                <div className="p-8 md:p-12 bg-slate-950/80 border border-white/5 rounded-[3rem] md:rounded-[4rem] shadow-3xl group hover:border-blue-500/20 transition-all duration-1000">
                   <h3 className="text-[10px] md:text-[11px] font-black text-slate-600 uppercase tracking-[0.5em] mb-8 md:mb-12">Visual Keyframe Bridge</h3>
                   <div className="aspect-square bg-slate-900/50 rounded-[2rem] md:rounded-[3rem] overflow-hidden border border-white/5 relative shadow-inner">
                      {council.ledger.assetBridge.lastImageBase64 ? (
                         <img src={council.ledger.assetBridge.lastImageBase64} className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-[3000ms]" alt="Asset" />
                      ) : (
                         <div className="w-full h-full flex flex-col items-center justify-center text-center p-6 gap-3 opacity-20">
                            <svg className="w-10 h-10 md:w-16 md:h-16 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" strokeWidth={1}/></svg>
                            <span className="text-[8px] md:text-[10px] font-black uppercase text-slate-800 tracking-[0.4em]">No Visual Data</span>
                         </div>
                      )}
                   </div>
                </div>
                <div className="p-8 md:p-12 bg-slate-950/80 border border-white/5 rounded-[3rem] md:rounded-[4rem] shadow-3xl group hover:border-indigo-500/20 transition-all duration-1000">
                   <h3 className="text-[10px] md:text-[11px] font-black text-slate-600 uppercase tracking-[0.5em] mb-8 md:mb-12">Temporal Manifest Bridge</h3>
                   <div className="aspect-square bg-slate-900/50 rounded-[2rem] md:rounded-[3rem] overflow-hidden border border-white/5 relative shadow-inner">
                      {council.ledger.assetBridge.lastVideoUri ? (
                         <video src={council.ledger.assetBridge.lastVideoUri} controls className="w-full h-full object-cover" />
                      ) : (
                         <div className="w-full h-full flex flex-col items-center justify-center text-center p-6 gap-3 opacity-20">
                            <svg className="w-10 h-10 md:w-16 md:h-16 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2-2v8a2 2 0 002 2z" strokeWidth={1}/></svg>
                            <span className="text-[8px] md:text-[10px] font-black uppercase text-slate-800 tracking-[0.4em]">No Motion Data</span>
                         </div>
                      )}
                   </div>
                </div>
              </div>

              {/* Interaction Audit Log */}
              <div className="p-6 md:p-16 bg-slate-900/5 border border-white/5 rounded-[3rem] md:rounded-[4rem] shadow-2xl">
                 <h3 className="text-[10px] md:text-[11px] font-black text-slate-700 uppercase tracking-[0.4em] md:tracking-[0.5em] mb-10 md:mb-12">Neural Interaction Audit</h3>
                 <div className="space-y-6 md:space-y-10 max-h-[600px] md:max-h-[900px] overflow-y-auto custom-scrollbar pr-2 md:pr-6">
                    {council.interactionLogs.length === 0 ? (
                       <div className="py-20 text-center opacity-10">
                          <span className="text-[12px] md:text-[14px] font-black uppercase tracking-[0.8em] md:tracking-[1em]">Audit Nominal</span>
                       </div>
                    ) : (
                      council.interactionLogs.map((log) => (
                        <div key={log.id} className="p-6 md:p-8 bg-slate-950/40 rounded-[2rem] md:rounded-[3rem] border border-white/5 hover:border-blue-500/20 transition-all duration-500 group relative">
                           <div className="flex gap-4 md:gap-8">
                              <div className="flex-shrink-0 flex flex-col items-center">
                                 <div className={`w-3 h-3 md:w-4 md:h-4 rounded-full mb-3 md:mb-4 ${log.status === 'active' ? 'bg-blue-500 animate-pulse' : log.status === 'error' ? 'bg-red-500' : 'bg-emerald-500'}`}></div>
                                 <div className="w-px h-full bg-slate-800"></div>
                              </div>
                              <div className="flex-1 space-y-3 md:space-y-4 overflow-hidden">
                                 <div className="flex justify-between items-center gap-2">
                                    <div className="flex items-center gap-2 md:gap-3 overflow-hidden">
                                       <span className="text-[11px] md:text-sm font-black text-slate-200 uppercase tracking-widest truncate">{log.role}</span>
                                       <span className="text-slate-800 font-bold opacity-30">|</span>
                                       <span className="text-[8px] md:text-[10px] text-blue-500/70 font-black uppercase tracking-widest truncate">Via {log.activatedBy}</span>
                                    </div>
                                    <span className="text-[8px] md:text-[10px] font-mono text-slate-700 whitespace-nowrap">{new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit' })}</span>
                                 </div>
                                 <p className="text-[11px] md:text-sm text-slate-500 font-medium leading-relaxed bg-black/20 p-4 md:p-6 rounded-[1.5rem] md:rounded-3xl italic border border-white/5">“{log.outputSnippet}”</p>
                                 {log.activations.length > 0 && (
                                   <div className="flex flex-wrap gap-1.5 md:gap-2">
                                      {log.activations.map(act => (
                                        <span key={act} className="text-[7px] md:text-[8px] bg-blue-500/5 text-blue-500/60 px-3 md:px-4 py-1 rounded-full border border-blue-500/10 font-black uppercase tracking-widest">{act}</span>
                                      ))}
                                   </div>
                                 )}
                              </div>
                           </div>
                        </div>
                      ))
                    )}
                 </div>
              </div>
           </div>

           {/* Sticky Configuration Column (Desktop) / Normal Flow (Mobile) */}
           <div className="xl:col-span-5 space-y-12 md:space-y-16">
              <div className="xl:sticky xl:top-24 space-y-10 md:space-y-12">
                {/* Graph only shown here on desktop to maintain ordering */}
                <div className="hidden xl:block">
                  <NeuralForceTopology ledger={council.ledger} currentNode={council.currentNode} />
                </div>
                
                <div className="p-8 md:p-10 bg-slate-900/40 border border-white/10 rounded-[2.5rem] md:rounded-[3.5rem] shadow-3xl backdrop-blur-3xl relative overflow-hidden">
                   <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 animate-pulse"></div>
                   <h3 className="text-[10px] md:text-[11px] font-black text-blue-500 uppercase tracking-[0.4em] md:tracking-[0.5em] mb-10 md:mb-12">Registry Node Tuning</h3>
                   <div className="space-y-6 md:space-y-8 max-h-[500px] md:max-h-[700px] overflow-y-auto custom-scrollbar pr-2 md:pr-4">
                      {council.members.map(member => (
                         <NodeInspector 
                          key={member.role} 
                          member={member} 
                          onUpdate={(updates) => council.updateMember(member.role, updates)} 
                         />
                      ))}
                   </div>
                </div>

                {/* Cognitive State */}
                <div className="p-8 md:p-12 bg-gradient-to-br from-blue-600/5 to-purple-600/5 border border-white/10 rounded-[2.5rem] md:rounded-[3.5rem] backdrop-blur-3xl shadow-3xl">
                  <span className="text-[9px] md:text-[10px] font-black text-blue-400 uppercase tracking-[0.5em] md:tracking-[0.6em] block mb-8 md:mb-10">Neural Stability Monitor</span>
                  <div className="space-y-8 md:space-y-10">
                     <div className="space-y-3 md:space-y-4">
                        <div className="flex justify-between items-center px-1">
                           <span className="text-[10px] md:text-[11px] font-black text-slate-500 uppercase tracking-widest">Topology Balance</span>
                           <span className="text-[10px] md:text-[11px] font-black text-emerald-400 uppercase">Synchronized</span>
                        </div>
                        <div className="h-1.5 md:h-2 bg-slate-950 rounded-full overflow-hidden border border-white/5">
                           <div className="h-full bg-blue-600 w-full shadow-[0_0_25px_rgba(59,130,246,0.6)] animate-pulse opacity-80"></div>
                        </div>
                     </div>
                     <div className="space-y-3 md:space-y-4">
                        <div className="flex justify-between items-center px-1">
                           <span className="text-[10px] md:text-[11px] font-black text-slate-500 uppercase tracking-widest">Coherence index</span>
                           <span className="text-[10px] md:text-[11px] font-black text-white uppercase">99.9% Coherent</span>
                        </div>
                        <div className="h-1.5 md:h-2 bg-slate-950 rounded-full overflow-hidden border border-white/5">
                           <div className="h-full bg-indigo-500 w-[99.9%] shadow-[0_0_20px_rgba(99,102,241,0.5)]"></div>
                        </div>
                     </div>
                  </div>
                </div>
              </div>
           </div>
        </div>
      </div>
    </main>
  );
};
