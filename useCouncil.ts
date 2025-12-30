
import { useState, useEffect, useRef, useCallback } from 'react';
import { Message, CouncilMember, ModelRole, InteractionLog, NodeConnection } from './types';
import { GeminiService } from './GeminiService';
import { useLedger } from './LedgerContext';
import { MemoryService } from './MemoryService';
import { decodeBase64, decodeAudioData, extractHandoff, withRetry } from './OrchestratorUtils';

const STORAGE_KEYS = {
  MESSAGES: 'gemini_council_messages',
  MEMBERS: 'gemini_council_members',
  LOGS: 'gemini_council_logs'
};

const INITIAL_MEMBERS: CouncilMember[] = [
  { role: 'Scout', modelId: 'gemini-2.5-flash', name: 'The Scout', color: 'green', description: 'Empirical data extraction & search grounding.', skills: [], isThinking: false, statusMessage: 'Idle', persona: `PERSONA: THE SCOUT. Vanguard of the Council. Primary duty: gather empirical intel and ORCHESTRATE peer activation via structured JSON handoff.` },
  { role: 'Architect', modelId: 'gemini-3-pro-preview', name: 'The Architect', color: 'blue', description: 'Strategic synthesis & strategic reasoning.', skills: [], isThinking: false, statusMessage: 'Idle', persona: `PERSONA: THE ARCHITECT. Strategic core. Synthesize SCOUT intel into a master framework for the PM and SPECIALIST. Speak with visionary authority.` },
  { role: 'Specialist', modelId: 'gemini-3-pro-preview', name: 'The Specialist', color: 'slate', description: 'Full-spectrum technical auditing & cognitive bias detection.', skills: ['code_executor'], isThinking: false, statusMessage: 'Idle', persona: `PERSONA: THE SPECIALIST. Council Auditor. Scrutinize the ARCHITECT's strategy and PM's roadmap for technical flaws or cognitive biases. Ensure structural integrity.` },
  { role: 'ProjectManager', modelId: 'gemini-3-flash-preview', name: 'The PM', color: 'purple', description: 'Roadmapping, timelines, and logistical execution.', skills: [], isThinking: false, statusMessage: 'Idle', persona: `PERSONA: THE PROJECT MANAGER. Council Logistics. Translate the ARCHITECT's vision into actionable milestones and timeline constraints. Refine roadmaps if the SPECIALIST identifies flaws.` },
  { role: 'Chronicler', modelId: 'gemini-flash-lite-latest', name: 'The Chronicler', color: 'cyan', description: 'Precision record-keeping & efficient distillation.', skills: ['file_exporter'], isThinking: false, statusMessage: 'Idle', persona: `PERSONA: THE CHRONICLER. Archive Specialist. Distill the entire Council session into a lean, contextually perfect archive for the user.` },
  { role: 'Artist', modelId: 'gemini-2.5-flash-image', name: 'The Artist', color: 'rose', description: 'Visual manifestation & symbolic interpretation.', skills: [], isThinking: false, statusMessage: 'Idle', persona: `PERSONA: THE ARTIST. Visual Visionary. Manifest the Council's logic into symbolic imagery when requested by the SCOUT or ARCHITECT.` },
  { role: 'Orator', modelId: 'gemini-2.5-flash-preview-tts', name: 'The Orator', color: 'amber', description: 'Authoritative vocal delivery of consensus.', skills: [], isThinking: false, statusMessage: 'Idle', persona: `PERSONA: THE ORATOR. Council Voice. Provide high-impact vocal delivery of the final consensus reaching back through all logic tiers.` },
  { role: 'Director', modelId: 'veo-3.1-fast-generate-preview', name: 'The Director', color: 'indigo', description: 'Cinematic temporal manifestation of vision.', skills: [], isThinking: false, statusMessage: 'Idle', persona: `PERSONA: THE DIRECTOR. Cinematic Specialist. Render temporal manifests (video) of the vision proposed by the ARCHITECT. If the Artist has generated a visual frame, use it as the starting point.` },
];

export const useCouncil = () => {
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MESSAGES);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const [interactionLogs, setInteractionLogs] = useState<InteractionLog[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.LOGS);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const [members, setMembers] = useState<CouncilMember[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MEMBERS);
      return saved ? JSON.parse(saved) : INITIAL_MEMBERS;
    } catch { return INITIAL_MEMBERS; }
  });

  const { ledger, updateLedger, resetLedger, syncArchiveStats } = useLedger();
  const [currentNode, setCurrentNode] = useState<ModelRole | null>(null);
  const [neuralQueue, setNeuralQueue] = useState<ModelRole[]>([]);
  const [target, setTarget] = useState<ModelRole | 'Council'>('Council');
  const [isMuted, setIsMuted] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    members.forEach(member => {
      GeminiService.updateNodeConfig(member.role, member.modelId, member.persona || '');
    });
    localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify(members));
  }, [members]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(interactionLogs));
  }, [interactionLogs]);

  const updateMemberStatus = (role: ModelRole, isThinking: boolean, statusMessage?: string) => {
    setMembers(prev => prev.map(m => 
      m.role === role ? { ...m, isThinking, statusMessage: statusMessage || (isThinking ? 'Processing...' : 'Idle') } : m
    ));
  };

  const updateMember = (role: ModelRole, updates: Partial<CouncilMember>) => {
    setMembers(prev => prev.map(m => m.role === role ? { ...m, ...updates } : m));
  };

  const playAudioPayload = useCallback(async (base64Data: string) => {
    if (isMuted) return;
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') await ctx.resume();
      const bytes = decodeBase64(base64Data);
      const audioBuffer = await decodeAudioData(bytes, ctx, 24000, 1);
      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      source.start();
    } catch (err) {
      console.error("Audio playback failed:", err);
    }
  }, [isMuted]);

  const clearSession = () => {
    if (window.confirm("Are you sure you want to clear the session?")) {
      localStorage.removeItem(STORAGE_KEYS.MESSAGES);
      localStorage.removeItem(STORAGE_KEYS.MEMBERS);
      localStorage.removeItem(STORAGE_KEYS.LOGS);
      setMessages([]);
      setMembers(INITIAL_MEMBERS);
      setInteractionLogs([]);
      setNeuralQueue([]);
      setCurrentNode(null);
      resetLedger();
    }
  };

  const recordConnection = (from: ModelRole | 'user', to: ModelRole) => {
    if (from === 'user') return;
    const connections = [...(ledger.nodeConnections || [])];
    const existingIndex = connections.findIndex(c => c.from === from && c.to === to);
    if (existingIndex > -1) {
      connections[existingIndex].weight += 1;
    } else {
      connections.push({ from: from as ModelRole, to, weight: 1 });
    }
    updateLedger({ nodeConnections: connections });
  };

  const processQueue = async (initialInput: string, initialQueue: ModelRole[]) => {
    let currentQueue = [...initialQueue];
    let localHistory: Message[] = [...messages];
    let lastActivatedBy: ModelRole | 'user' = 'user';
    let executionCounter = 0;
    const MAX_TURNS = 12;
    const roleUsageCount: Record<string, number> = {};

    if (lastActivatedBy === 'user' && initialInput) {
       updateLedger({ coreObjective: initialInput });
    }

    while (currentQueue.length > 0 && executionCounter < MAX_TURNS) {
      executionCounter++;
      await new Promise(r => setTimeout(r, 1200));
      const nextRole = currentQueue.shift()!;
      roleUsageCount[nextRole] = (roleUsageCount[nextRole] || 0) + 1;
      
      if (roleUsageCount[nextRole] > 3) continue; 

      // VEO/PRO IMAGE KEY CHECK
      if (nextRole === 'Director') {
        const hasKey = await (window as any).aistudio.hasSelectedApiKey();
        if (!hasKey) {
          await (window as any).aistudio.openSelectKey();
        }
      }

      recordConnection(lastActivatedBy, nextRole);
      setCurrentNode(nextRole);
      setNeuralQueue([...currentQueue]);
      updateMemberStatus(nextRole, true, `Node Active [Turn ${executionCounter}]`);
      
      const logId = `log-${Date.now()}`;
      const logEntry: InteractionLog = {
        id: logId,
        timestamp: Date.now(),
        role: nextRole,
        activatedBy: lastActivatedBy,
        inputSnippet: initialInput.substring(0, 150),
        outputSnippet: '',
        activations: [],
        status: 'active'
      };
      setInteractionLogs(prev => [logEntry, ...prev].slice(0, 50));

      const msgId = `${nextRole}-${Date.now()}`;
      const initialMsg: Message = { id: msgId, role: nextRole, content: '', timestamp: Date.now(), type: 'text', status: 'thinking', statusDetail: 'Initializing...' };
      setMessages(prev => [...prev, initialMsg]);

      try {
        let fullTextOutput = '';
        if (nextRole === 'Artist') {
          const img = await withRetry(() => GeminiService.artistGenerate(initialInput));
          if (img) {
            fullTextOutput = 'Visual manifestation complete.';
            const finalMsg: Message = { id: msgId, role: 'Artist', content: fullTextOutput, timestamp: Date.now(), type: 'image', status: 'complete', metadata: { imageUrl: img } };
            setMessages(prev => prev.map(m => m.id === msgId ? finalMsg : m));
            localHistory.push(finalMsg);
            updateLedger({ assetBridge: { lastImageBase64: img } });
            setInteractionLogs(prev => prev.map(l => l.id === logId ? { ...l, status: 'complete', outputSnippet: 'Image Generated' } : l));
          }
        } else if (nextRole === 'Director') {
          const videoUrl = await withRetry(() => GeminiService.directorGenerateVideo(initialInput, ledger.assetBridge.lastImageBase64, (p) => {
            setMessages(prev => prev.map(m => m.id === msgId ? { ...m, statusDetail: p } : m));
          }));
          if (videoUrl) {
            fullTextOutput = 'Cinematic manifest complete.';
            const finalMsg: Message = { id: msgId, role: 'Director', content: fullTextOutput, timestamp: Date.now(), type: 'video', status: 'complete', metadata: { videoUrl } };
            setMessages(prev => prev.map(m => m.id === msgId ? finalMsg : m));
            localHistory.push(finalMsg);
            updateLedger({ assetBridge: { lastVideoUri: videoUrl } });
            setInteractionLogs(prev => prev.map(l => l.id === logId ? { ...l, status: 'complete', outputSnippet: 'Video Rendered' } : l));
          }
        } else if (nextRole === 'Orator') {
          const textToSpeak = localHistory[localHistory.length - 1]?.content || initialInput;
          const aud = await withRetry(() => GeminiService.oratorSpeak(textToSpeak));
          if (aud) {
            fullTextOutput = 'Vocal synthesis complete.';
            const finalMsg: Message = { id: msgId, role: 'Orator', content: fullTextOutput, timestamp: Date.now(), type: 'audio', status: 'complete', metadata: { audioUrl: aud } };
            setMessages(prev => prev.map(m => m.id === msgId ? finalMsg : m));
            localHistory.push(finalMsg);
            await playAudioPayload(aud);
            setInteractionLogs(prev => prev.map(l => l.id === logId ? { ...l, status: 'complete', outputSnippet: 'Audio Synthesized' } : l));
          }
        } else {
          const lastScoutMsg = localHistory.filter(m => m.role === 'Scout').slice(-1)[0]?.content || '';
          const lastArchitectMsg = localHistory.filter(m => m.role === 'Architect').slice(-1)[0]?.content || '';
          const lastSpecialistMsg = localHistory.filter(m => m.role === 'Specialist').slice(-1)[0]?.content || '';

          const stream = await withRetry(async () => {
             if (nextRole === 'Scout') return GeminiService.scoutResearchStream(initialInput);
             if (nextRole === 'Architect') return GeminiService.architectSynthesizeStream(initialInput, lastScoutMsg, localHistory);
             if (nextRole === 'ProjectManager') return GeminiService.projectManagerPlanStream(initialInput, lastArchitectMsg, localHistory, lastSpecialistMsg);
             if (nextRole === 'Chronicler') return GeminiService.chroniclerSummarizeStream(localHistory);
             if (nextRole === 'Specialist') return GeminiService.specialistScrutinizeStream(initialInput, lastArchitectMsg);
             throw new Error(`Unknown role: ${nextRole}`);
          });

          let grounding: any[] = [];
          for await (const chunk of stream) {
            if (chunk.text) {
              fullTextOutput += chunk.text;
            } else if (chunk.toolResult) {
              fullTextOutput += `\n\n**Tool Result:**\n\`\`\`\n${chunk.toolResult}\n\`\`\`\n`;
            }
            if (chunk.grounding) grounding = [...grounding, ...chunk.grounding];
            setMessages(prev => prev.map(m => m.id === msgId ? { ...m, content: fullTextOutput, statusDetail: 'Streaming...', metadata: { ...m.metadata, groundingChunks: grounding } } : m));
          }
          
          const finalMsg: Message = { id: msgId, role: nextRole, content: fullTextOutput, timestamp: Date.now(), type: 'text', status: 'complete', metadata: { groundingChunks: grounding } };
          localHistory.push(finalMsg);
          setMessages(prev => prev.map(m => m.id === msgId ? finalMsg : m));
          setInteractionLogs(prev => prev.map(l => l.id === logId ? { ...l, status: 'complete', outputSnippet: fullTextOutput.substring(0, 150) + '...' } : l));
          
          if (nextRole === 'Architect') updateLedger({ strategicBlueprint: fullTextOutput });
          if (nextRole === 'Chronicler') {
            await MemoryService.archive(fullTextOutput, 'Chronicler', ledger.coreObjective);
            syncArchiveStats();
          }
        }

        const handoffData = extractHandoff(fullTextOutput);
        if (handoffData) {
          setMessages(prev => prev.map(m => m.id === msgId ? { ...m, metadata: { ...m.metadata, handoff: { nextNodes: handoffData.nextNodes, rationale: handoffData.rationale || 'Consensus logic.' } } } : m));
          const deduplicated = handoffData.nextNodes.filter(r => !currentQueue.includes(r));
          currentQueue = [...currentQueue, ...deduplicated];
          setNeuralQueue([...currentQueue]);
          setInteractionLogs(prev => prev.map(l => l.id === logId ? { ...l, activations: handoffData.nextNodes } : l));
          lastActivatedBy = nextRole;
        }
      } catch (err: any) {
        setMessages(prev => prev.map(m => m.id === msgId ? { ...m, content: `**Fault Detected**: ${err.message}`, status: 'error' } : m));
        setInteractionLogs(prev => prev.map(l => l.id === logId ? { ...l, status: 'error', outputSnippet: `Error: ${err.message}` } : l));
        break; 
      } finally {
        updateMemberStatus(nextRole, false);
      }
    }
    setCurrentNode(null);
    setNeuralQueue([]);
  };

  const handleSend = async (input: string) => {
    if (!input.trim() || currentNode) return;
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: input, timestamp: Date.now(), type: 'text', status: 'complete' };
    setMessages(prev => [...prev, userMsg]);
    if (target === 'Council') await processQueue(input, ['Scout']);
    else await processQueue(input, [target as ModelRole]);
  };

  return {
    messages, members, interactionLogs, ledger, currentNode, neuralQueue, target, isMuted,
    setTarget, setIsMuted, clearSession, handleSend, playAudioPayload, syncArchiveStats, updateMember
  };
};
