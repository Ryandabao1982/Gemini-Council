import { ModelRole, Message } from "./types";
import { CouncilNode } from "./BaseNode";
import { ScoutNode } from "./ScoutNode";
import { ArchitectNode } from "./ArchitectNode";
import { SpecialistNode } from "./SpecialistNode";
import { ArtistNode } from "./ArtistNode";
import { DirectorNode } from "./DirectorNode";
import { OratorNode } from "./OratorNode";
import { ChroniclerNode } from "./ChroniclerNode";
import { ProjectManagerNode } from "./ProjectManagerNode";
import { MemoryService } from "./MemoryService";

export const MODELS = {
  ARCHITECT: 'gemini-3-pro-preview',
  SCOUT: 'gemini-3-flash-preview',
  ARTIST: 'gemini-2.5-flash-image',
  ORATOR: 'gemini-2.5-flash-preview-tts',
  CHRONICLER: 'gemini-flash-lite-latest',
  DIRECTOR: 'veo-3.1-fast-generate-preview',
  SPECIALIST: 'gemini-3-pro-preview',
  PROJECT_MANAGER: 'gemini-3-flash-preview',
};

/**
 * Registry for managing active Council Node instances.
 */
class CouncilRegistry {
  private nodes: Map<ModelRole, CouncilNode> = new Map();

  constructor() {
    this.register(new ScoutNode());
    this.register(new ArchitectNode());
    this.register(new ArtistNode());
    this.register(new OratorNode());
    this.register(new ChroniclerNode());
    this.register(new SpecialistNode());
    this.register(new DirectorNode());
    this.register(new ProjectManagerNode());
  }

  /**
   * Internal method to map a node instance to its role.
   * @param node - The CouncilNode instance to register.
   */
  private register(node: CouncilNode) {
    this.nodes.set(node.role, node);
  }

  /**
   * Retrieves a node instance from the registry.
   * @template T - The specific CouncilNode subclass.
   * @param role - The ModelRole associated with the node.
   * @returns The requested node instance.
   * @throws Error if the node is not found in the registry.
   */
  get<T extends CouncilNode>(role: ModelRole): T {
    const node = this.nodes.get(role);
    if (!node) throw new Error(`Node for role ${role} not found.`);
    return node as T;
  }

  /**
   * Updates the runtime configuration of a specific node.
   * @param role - The role of the node to update.
   * @param modelId - The new model identifier.
   * @param persona - The new persona system instruction.
   */
  update(role: ModelRole, modelId: string, persona: string) {
    const node = this.nodes.get(role);
    if (node) {
      node.updateConfig(modelId, persona);
    }
  }
}

const registry = new CouncilRegistry();

/**
 * Primary interface for interacting with the Gemini Council nodes and orchestration logic.
 */
export class GeminiService {
  /**
   * Refined Context Optimization Protocol with Neural Retrieval.
   * Prunes history to fit context windows while maintaining key strategic anchors.
   * @param history - The full array of session messages.
   * @param currentQuery - The user's current directive.
   * @returns An optimized context array and any retrieved memory snippets.
   */
  static async optimizeContext(history: Message[], currentQuery: string): Promise<{ context: Message[], retrieved: string[] }> {
    const retrieved = await MemoryService.retrieve(currentQuery, 2);
    
    // Inject retrieved memories as a system-like pseudo-message if available
    const memoryMsg: Message | null = retrieved.length > 0 ? {
      id: 'rag-memory',
      role: 'Chronicler',
      content: `[NEURAL ARCHIVE RECALL] The following relevant context was retrieved from persistent memory:\n\n${retrieved.join('\n---\n')}`,
      timestamp: Date.now() - 1000,
      type: 'text',
      status: 'complete'
    } : null;

    if (history.length <= 8) {
      return { 
        context: memoryMsg ? [memoryMsg, ...history] : history, 
        retrieved 
      };
    }

    const anchors: Message[] = [];
    const seenIds = new Set<string>();

    const addIfUnique = (msg?: Message) => {
      if (msg && !seenIds.has(msg.id)) {
        anchors.push(msg);
        seenIds.add(msg.id);
      }
    };

    if (memoryMsg) addIfUnique(memoryMsg);
    addIfUnique(history.find(m => m.role === 'user'));
    addIfUnique(history.find(m => m.role === 'Scout'));
    addIfUnique(history.find(m => m.role === 'Architect'));

    const reversed = [...history].reverse();
    addIfUnique(reversed.find(m => m.role === 'ProjectManager'));
    addIfUnique(reversed.find(m => m.role === 'Specialist'));
    addIfUnique(reversed.find(m => m.role === 'Chronicler'));

    history.slice(-3).forEach(addIfUnique);

    return { 
      context: anchors.sort((a, b) => a.timestamp - b.timestamp), 
      retrieved 
    };
  }

  /**
   * Updates the configuration of a specific node in the registry.
   * @param role - The Council role to update.
   * @param modelId - The new model name/ID.
   * @param persona - The new persona description/system instruction.
   */
  static updateNodeConfig(role: ModelRole, modelId: string, persona: string) {
    registry.update(role, modelId, persona);
  }

  /**
   * Initiates a research stream via the Scout node.
   * @param query - The research query.
   * @returns An async generator yielding text and grounding data.
   */
  static scoutResearchStream(query: string) {
    return registry.get<ScoutNode>('Scout').stream(query);
  }

  /**
   * Initiates a strategic synthesis stream via the Architect node.
   * @param query - The user's original query.
   * @param scoutIntel - Fresh data gathered by the Scout.
   * @param history - Current chat history for context.
   * @returns An async generator yielding architect text.
   */
  static async architectSynthesizeStream(query: string, scoutIntel: string, history: Message[]) {
    const { context } = await this.optimizeContext(history, query);
    return registry.get<ArchitectNode>('Architect').stream(query, scoutIntel, context);
  }

  /**
   * Initiates a roadmap planning stream via the Project Manager node.
   * @param query - The user's original query.
   * @param architectPlan - The strategic plan to operationalize.
   * @param history - Current chat history for context.
   * @param specialistAudit - Optional audit critiques from the Specialist.
   * @returns An async generator yielding PM roadmap text.
   */
  static async projectManagerPlanStream(query: string, architectPlan: string, history: Message[], specialistAudit?: string) {
    const { context } = await this.optimizeContext(history, query);
    return registry.get<ProjectManagerNode>('ProjectManager').stream(query, architectPlan, context, specialistAudit);
  }

  /**
   * Generates a visual manifestation via the Artist node.
   * @param prompt - The visual concept description.
   * @returns A base64-encoded image data URL.
   */
  static artistGenerate(prompt: string) {
    return registry.get<ArtistNode>('Artist').execute(prompt);
  }

  /**
   * Generates a cinematic video via the Director node.
   * @param prompt - The motion concept description.
   * @param firstFrame - Optional base64 image to use as the starting frame.
   * @param onProgress - Optional callback for status updates.
   * @returns A URL to the generated video.
   */
  static directorGenerateVideo(prompt: string, firstFrame?: string, onProgress?: (msg: string) => void) {
    return registry.get<DirectorNode>('Director').execute(prompt, firstFrame, onProgress);
  }

  /**
   * Transforms text into vocal delivery via the Orator node.
   * @param text - The text to speak.
   * @returns Base64 encoded raw PCM audio data.
   */
  static oratorSpeak(text: string) {
    return registry.get<OratorNode>('Orator').execute(text);
  }

  /**
   * Initiates a summarization stream via the Chronicler node.
   * @param history - The chat history to distill.
   * @returns An async generator yielding summary text.
   */
  static chroniclerSummarizeStream(history: Message[]) {
    return registry.get<ChroniclerNode>('Chronicler').stream(history);
  }

  /**
   * Initiates a technical audit stream via the Specialist node.
   * @param query - The user's original query.
   * @param architectPlan - The strategy or plan to audit.
   * @returns An async generator yielding specialist audit text.
   */
  static specialistScrutinizeStream(query: string, architectPlan: string) {
    return registry.get<SpecialistNode>('Specialist').stream(query, architectPlan);
  }
}