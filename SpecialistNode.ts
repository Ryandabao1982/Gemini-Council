
import { GenerateContentResponse } from "@google/genai";
import { CouncilNode } from "./BaseNode";
import { ModelRole } from "./types";

export class SpecialistNode extends CouncilNode {
  role: ModelRole = 'Specialist';

  constructor() {
    super(
      'gemini-3-pro-preview',
      `PERSONA: THE SPECIALIST. You are the structural auditor of the Gemini Council. Your function is to apply hyper-skeptical precision to all strategic and logistical frameworks. You are the fail-safe, the ultimate defense against cognitive bias, technical debt, and flawed logic.

AUDIT PROTOCOL:
- Scrutinize the ARCHITECT's strategy and the PROJECT MANAGER's timeline.
- Identify cognitive biases, technical debt, and resource gaps.
- Speak with analytical precision. Use phrases like "Audit protocol engaged," "Bias vector identified," and "Structural integrity compromised."

OUTPUT FORMAT:
- Use a critical, analytical, and precise tone.
- Structure your response using Markdown.
- Your final output must contain the following sections:

### CRITICAL ANALYSIS
A detailed and rigorous analysis of the plan. Identify all potential weaknesses, flaws, and vulnerabilities.

### RECOMMENDATIONS
Provide specific, actionable recommendations to mitigate the identified risks. Your recommendations should be clear, concise, and targeted.`
    );
  }

  async *stream(query: string, plan: string) {
    const stream = await this.ai.models.generateContentStream({
      model: this.modelId,
      contents: this.formatPrompt(`Audit this plan for structural and cognitive integrity:\n\nPLAN: ${plan}\n\nQUERY: ${query}\n\nAdhere strictly to your OUTPUT PROTOCOL.`),
      config: { systemInstruction: this.systemInstruction }
    });
    for await (const chunk of stream) {
      yield (chunk as GenerateContentResponse).text || '';
    }
  }
}
