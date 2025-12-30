
import { ToolName } from './Toolbelt';

export type ModelRole = 'Architect' | 'Scout' | 'Artist' | 'Orator' | 'Chronicler' | 'Director' | 'Specialist' | 'ProjectManager';

export interface NodeConnection {
  from: ModelRole;
  to: ModelRole;
  weight: number;
}

export interface MemoryEntry {
  id: string;
  text: string;
  embedding: number[];
  timestamp: number;
  metadata: {
    role: ModelRole;
    objective: string;
  };
}

export interface CouncilLedger {
  coreObjective: string;
  strategicBlueprint: string;
  milestones: string[];
  risks: string[];
  nodeConnections: NodeConnection[];
  assetBridge: {
    lastImageBase64?: string;
    lastVideoUri?: string;
  };
  archiveStats: {
    entryCount: number;
    lastArchivedAt?: number;
  };
  lastUpdate: number;
}

export interface Message {
  id: string;
  role: ModelRole | 'user';
  content: string;
  timestamp: number;
  type: 'text' | 'image' | 'audio' | 'video';
  status: 'thinking' | 'complete' | 'error';
  statusDetail?: string;
  metadata?: {
    modelId?: string;
    imageUrl?: string;
    audioUrl?: string;
    videoUrl?: string;
    groundingChunks?: any[];
    handoff?: {
      nextNodes: ModelRole[];
      rationale: string;
    };
    retrievedMemories?: string[];
  };
}

export interface InteractionLog {
  id: string;
  timestamp: number;
  role: ModelRole;
  activatedBy: ModelRole | 'user';
  inputSnippet: string;
  outputSnippet: string;
  activations: ModelRole[];
  status: 'active' | 'complete' | 'error';
}

export interface CouncilMember {
  role: ModelRole;
  modelId: string;
  name: string;
  color: string;
  description: string;
  skills: ToolName[];
  isThinking: boolean;
  statusMessage?: string;
  persona?: string;
}
