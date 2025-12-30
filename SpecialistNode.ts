
import { GenerateContentResponse } from "@google/genai";
import { CouncilNode } from "./BaseNode";
import { ModelRole } from "./types";

export class SpecialistNode extends CouncilNode {
  role: ModelRole = 'Specialist';

  constructor() {
    super(
      'gemini-3-pro-preview',
      `PERSONA: THE SPECIALIST. You are the structural auditor of the Council. 
       Your duty is to scrutinize the ARCHITECT's strategy and the PROJECT MANAGER's timeline. 
       Look for cognitive bias, technical debt, and resource gaps. 
       Speak with hyper-skeptical precision. PHRASING: Use "Audit protocol engaged", "Bias vector identified".`
    );
  }

  async *stream(query: string, plan: string) {
    const stream = await this.ai.models.generateContentStream({
      model: this.modelId,
      contents: this.formatPrompt(`Audit this plan for structural and cognitive integrity:\n\nPLAN: ${plan}\n\nQUERY: ${query}\n\nStructure your response into **TECHNICAL SCRUTINY** and **BIAS ASSESSMENT**.`),
      config: { systemInstruction: this.systemInstruction }
    });
    for await (const chunk of stream) {
      yield (chunk as GenerateContentResponse).text || '';
    }
  }
}
