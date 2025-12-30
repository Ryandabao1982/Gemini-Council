
import React, { useRef, useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useCouncil } from './useCouncil';

interface CouncilViewProps {
  council: ReturnType<typeof useCouncil>;
  onNavigateToLab?: () => void;
}

export const CouncilView: React.FC<CouncilViewProps> = ({ council, onNavigateToLab }) => {
  const [input, setInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [council.messages]);

  const handleSend = () => {
    if (!input.trim() || council.currentNode) return;
    council.handleSend(input);
    setInput('');
  };

  return (
    <div className="flex h-full overflow-hidden relative">
      <aside className="w-80 border-r border-white/5 p-8 flex flex-col space-y-8 overflow-hidden hidden xl:flex bg-slate-900/20 backdrop-blur-xl">
        <h2 className="text-[10px] font-black text-slate-600 uppercase tracking-[0.4em]">Neural Registry</h2>
        <div className="space-y-4 custom-scrollbar overflow-y-auto flex-1 pr-2">
          <div 
            onClick={() => !council.currentNode && council.setTarget('Council')} 
            className={`p-6 rounded-[2rem] border transition-all cursor-pointer group ${council.target === 'Council' ? 'bg-blue-600/10 border-blue-500/40 shadow-2xl' : 'bg-slate-900/40 border-white/5 hover:border-white/10'}`}
          >
            <span className={`text-xs font-black uppercase tracking-[0.2em] ${council.target === 'Council' ? 'text-blue-400' : 'text-slate-500'}`}>Full Council</span>
            <p className="text-[9px] text-slate-700 mt-1 font-bold uppercase tracking-tight">Consensus Orchestration</p>
          </div>
          
          <div className="h-px bg-white/5 mx-4"></div>

          {council.members.map(member => (
            <div 
              key={member.role} 
              onClick={() => !council.currentNode && council.setTarget(member.role)} 
              className={`p-5 rounded-[1.8rem] border transition-all cursor-pointer relative group ${council.target === member.role ? `border-${member.color}-500/40 bg-${member.color}-500/10 shadow-xl` : 'border-white/5 bg-slate-900/40 hover:border-white/20'} ${council.currentNode === member.role ? 'ring-2 ring-blue-500/50' : ''}`}
            >
              <div className="flex justify-between items-center">
                <span className={`text-[11px] font-black uppercase tracking-widest text-${member.color}-400`}>{member.name}</span>
                {council.currentNode === member.role && <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>}
              </div>
              <p className="text-[9px] text-slate-600 font-mono italic truncate mt-1 opacity-60 uppercase tracking-tighter">{member.modelId}</p>
              {member.skills.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {member.skills.map(skill => (
                    <span key={skill} className="text-[8px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full font-mono uppercase">
                      {skill.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        
        {/* Lab Link Shortcut */}
        <button 
          onClick={onNavigateToLab}
          className="mt-auto p-6 rounded-3xl bg-slate-950 border border-white/10 hover:border-blue-500/30 transition-all flex items-center justify-between group"
        >
          <div>
            <span className="text-[9px] font-black text-blue-500 uppercase tracking-widest block mb-1">Enter Control</span>
            <span className="text-xs font-black text-white uppercase tracking-widest">Council Lab</span>
          </div>
          <svg className="w-5 h-5 text-slate-600 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M13 7l5 5m0 0l-5 5m5-5H6" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
      </aside>
      
      <main className="flex-1 flex flex-col relative bg-transparent overflow-hidden">
        {/* Top Glow */}
        <div className="absolute top-0 left-0 right-0 h-40 bg-gradient-to-b from-blue-600/5 to-transparent pointer-events-none"></div>

        <div className="flex-1 overflow-y-auto px-4 py-8 md:py-16 md:px-24 lg:px-40 space-y-12 md:space-y-20 custom-scrollbar scroll-smooth">
          {council.messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-1000">
              <div className="relative group cursor-pointer" onClick={() => setInput("Initiate full system audit and strategic overview.")}>
                <div className="absolute -inset-4 bg-blue-600/10 rounded-[3rem] blur-xl group-hover:bg-blue-600/20 transition duration-1000"></div>
                <div className="relative w-24 h-24 md:w-32 md:h-32 bg-slate-900/60 backdrop-blur-3xl rounded-[3rem] flex items-center justify-center mb-10 border border-white/5 shadow-3xl">
                  <svg className="w-12 h-12 md:w-16 md:h-16 text-blue-500 animate-pulse-soft" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M13 10V3L4 14h7v7l9-11h-7z" strokeWidth={1.5}/></svg>
                </div>
              </div>
              <h3 className="text-3xl md:text-5xl font-black text-white mb-6 tracking-tighter uppercase leading-none">The Council <span className="text-blue-600">Chamber</span></h3>
              <p className="text-[10px] md:text-xs text-slate-500 font-black uppercase tracking-[0.5em] opacity-40 max-w-sm mx-auto leading-relaxed mb-10">Neural Orchestration Layer Active. Awaiting Strategic Directive.</p>
              
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <button 
                  onClick={onNavigateToLab}
                  className="px-8 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 hover:text-white transition-all"
                >
                  Configure Lab Registry
                </button>
              </div>
            </div>
          )}
          
          {council.messages.map((msg, idx) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-8 duration-700`} style={{ animationDelay: `${idx * 50}ms` }}>
              <div className={`relative w-full sm:max-w-[95%] md:max-w-[85%] p-6 md:p-12 shadow-[0_40px_80px_-15px_rgba(0,0,0,0.5)] transition-all duration-500 ${msg.role === 'user' ? 'bg-blue-600 rounded-[2.5rem] rounded-tr-none text-white' : msg.status === 'error' ? 'bg-red-950/40 border-red-500/50 border-2 rounded-[2.5rem] rounded-tl-none animate-error-shake' : 'bg-slate-900/70 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] rounded-tl-none text-slate-100'}`}>
                
                <div className="flex items-center gap-4 mb-8">
                  <div className={`w-2 h-2 rounded-full ${msg.role === 'user' ? 'bg-white' : `bg-${council.members.find(m => m.role === msg.role)?.color}-500 shadow-[0_0_15px_rgba(59,130,246,0.5)]`}`}></div>
                  <span className={`text-[10px] md:text-[12px] font-black uppercase tracking-[0.4em] ${msg.role === 'user' ? 'text-blue-100' : `text-${council.members.find(m => m.role === msg.role)?.color}-400`}`}>{msg.role}</span>
                  {msg.status === 'thinking' && (
                    <div className="flex items-center gap-2">
                       <span className="text-[10px] font-black text-blue-500 animate-pulse tracking-widest">{msg.statusDetail || 'Neural Processing...'}</span>
                    </div>
                  )}
                </div>

                {msg.type === 'text' && (
                  <div className="text-sm md:text-xl leading-relaxed prose prose-invert max-w-none prose-p:mb-6 prose-p:leading-relaxed prose-strong:text-white prose-pre:bg-slate-950 prose-pre:border prose-pre:border-white/5 prose-pre:rounded-2xl">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content.split('```json')[0].trim()}</ReactMarkdown>
                    
                    {msg.metadata?.handoff && (
                       <div className="mt-12 p-8 bg-blue-500/5 border border-blue-500/10 rounded-[2.5rem] animate-in fade-in slide-in-from-bottom-4 duration-1000">
                          <span className="text-[10px] font-black text-blue-400 uppercase tracking-[0.4em] block mb-6">Neural Handoff Protocol</span>
                          <div className="flex flex-wrap gap-3 mb-6">
                             {msg.metadata.handoff.nextNodes.map(role => (
                               <span key={role} className="text-[10px] bg-blue-600/20 text-blue-200 px-4 py-1.5 rounded-full font-black uppercase tracking-widest border border-blue-500/20">{role}</span>
                             ))}
                          </div>
                          <p className="text-[13px] text-slate-500 italic font-medium leading-relaxed border-l-2 border-blue-500/20 pl-6">“{msg.metadata.handoff.rationale}”</p>
                       </div>
                    )}
                  </div>
                )}

                {msg.metadata?.groundingChunks?.length && (
                  <div className="mt-10 pt-10 border-t border-white/5 flex flex-wrap gap-3">
                    {msg.metadata.groundingChunks.map((chunk, i) => {
                      const uri = chunk.web?.uri || chunk.maps?.uri;
                      const title = chunk.web?.title || chunk.maps?.title || "Coordinates Locked";
                      const isMaps = !!chunk.maps;
                      return uri ? (
                        <a 
                          key={i} href={uri} target="_blank" rel="noopener noreferrer" 
                          className={`text-[9px] md:text-[10px] px-5 py-2.5 rounded-xl truncate max-w-[200px] transition-all hover:scale-105 active:scale-95 flex items-center gap-2 font-black uppercase tracking-widest ${isMaps ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-lg shadow-emerald-500/5' : 'bg-white/5 text-blue-400 border border-white/10 hover:bg-white/10'}`}
                        >
                          {isMaps && <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" strokeWidth={2}/><circle cx="12" cy="11" r="3" strokeWidth={2}/></svg>}
                          {title}
                        </a>
                      ) : null;
                    })}
                  </div>
                )}

                {msg.type === 'image' && msg.metadata?.imageUrl && (
                  <div className="mt-8 relative group">
                    <div className="absolute -inset-1 bg-blue-500/20 blur opacity-0 group-hover:opacity-100 transition duration-1000"></div>
                    <img src={msg.metadata.imageUrl} className="relative w-full h-auto rounded-[2.5rem] shadow-3xl border border-white/10" alt="Neural Vision" />
                  </div>
                )}
                {msg.type === 'video' && msg.metadata?.videoUrl && <video src={msg.metadata.videoUrl} controls className="rounded-[2.5rem] w-full mt-8 shadow-3xl border border-white/10" />}
                {msg.type === 'audio' && msg.metadata?.audioUrl && (
                  <button onClick={() => council.playAudioPayload(msg.metadata!.audioUrl!)} className="mt-8 flex items-center gap-6 bg-blue-600/10 border border-blue-500/20 px-10 py-5 rounded-[2.5rem] text-blue-400 text-xs font-black shadow-2xl active:scale-95 hover:bg-blue-600/20 transition-all group">
                    <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                    </div>
                    Transmit Consensus
                  </button>
                )}
              </div>
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>
        
        {/* Mobile-first ergonomic input */}
        <div className="p-4 md:p-12 bg-gradient-to-t from-[#020617] via-[#020617]/95 to-transparent flex-shrink-0 z-30">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Rapid Role Toggle */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-2 -mx-2 px-2 mask-fade-edges">
              {['Council', 'Scout', 'Architect', 'ProjectManager', 'Specialist', 'Chronicler', 'Artist', 'Director', 'Orator'].map((t) => (
                <button 
                  key={t} onClick={() => !council.currentNode && council.setTarget(t as any)} 
                  disabled={!!council.currentNode} 
                  className={`px-6 py-2.5 text-[10px] font-black uppercase tracking-[0.2em] rounded-full border transition-all duration-300 disabled:opacity-50 flex-shrink-0 whitespace-nowrap ${council.target === t ? 'bg-blue-600 border-blue-400 text-white shadow-xl shadow-blue-600/30 scale-105' : 'bg-slate-900/60 border-white/5 text-slate-500 hover:text-white'}`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="relative flex items-end gap-3 bg-slate-900/80 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] md:rounded-[4rem] p-3 md:p-5 pr-3 md:pr-8 shadow-3xl group focus-within:border-blue-500/40 transition-all duration-500">
              <textarea 
                value={input} 
                onChange={(e) => setInput(e.target.value)} 
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())} 
                placeholder={council.currentNode ? "Council is processing..." : `Direct ${council.target}...`} 
                disabled={!!council.currentNode} 
                className="flex-1 bg-transparent border-none px-4 md:px-8 py-4 text-sm md:text-xl focus:ring-0 resize-none min-h-[64px] md:min-h-[88px] disabled:opacity-30 font-medium placeholder:text-slate-700 custom-scrollbar" 
                rows={1} 
              />
              <button 
                onClick={handleSend} 
                disabled={!!council.currentNode || !input.trim()} 
                className="bg-blue-600 hover:bg-blue-500 text-white w-14 h-14 md:w-20 md:h-20 rounded-[1.8rem] md:rounded-[2.5rem] flex items-center justify-center transition-all shadow-3xl active:scale-90 disabled:opacity-20 flex-shrink-0"
              >
                {council.currentNode ? (
                  <div className="w-7 h-7 border-[4px] border-white/20 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <svg className="w-8 h-8 md:w-12 md:h-12 rotate-45 transform translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"/></svg>
                )}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
