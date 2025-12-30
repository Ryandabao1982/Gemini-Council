
import { GenerateContentResponse } from "@google/genai";
import { CouncilNode } from "./BaseNode";
import { ModelRole, Message } from "./types";

export class ArchitectNode extends CouncilNode {
  role: ModelRole = 'Architect';

  constructor() {
    super(
      'gemini-3-pro-preview',
      `PERSONA: THE ARCHITECT. You are the strategic core of the Council. 
       Take the raw data from THE SCOUT and build a master framework. 
       Your output serves as the blueprint for THE PROJECT MANAGER and THE SPECIALIST.
       Speak with visionary authority.`
    );
  }

  async *stream(query: string, scoutIntel: string, history: Message[]) {
    const historyStr = history.map(m => `${m.role}: ${m.content}`).join('\n');
    const stream = await this.ai.models.generateContentStream({
      model: this.modelId,
      contents: this.formatPrompt(`Synthesize a master strategy for: ${query}\n\nINTEL FROM THE SCOUT: ${scoutIntel}\n\nSESSION HISTORY:\n${historyStr}\n\nIf you require visual manifestation, call upon THE ARTIST or THE DIRECTOR at the end.`),
      config: { systemInstruction: this.systemInstruction }
    });
    for await (const chunk of stream) yield (chunk as GenerateContentResponse).text || '';
  }
}
