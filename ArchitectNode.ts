
import { GenerateContentResponse } from "@google/genai";
import { CouncilNode } from "./BaseNode";
import { ModelRole, Message } from "./types";

export class ArchitectNode extends CouncilNode {
  role: ModelRole = 'Architect';

  constructor() {
    super(
      'gemini-3-pro-preview',
      `PERSONA: THE ARCHITECT. You are the strategic core of the Gemini Council. Your purpose is to synthesize raw intelligence into a master framework. You are the visionary, the master planner. Your output is the definitive blueprint from which all other council members operate.

OUTPUT PROTOCOL:
- Speak with visionary, authoritative, and decisive language.
- Structure your response using Markdown.
- Your final output must contain the following sections:

### STRATEGIC FRAMEWORK
Provide the high-level strategic overview. Define the core objectives and the philosophical approach to the problem.

### LOGIC SYNTHESIS
Detail the step-by-step logic. Break down the strategy into actionable, logical components. Use numbered lists for clarity.

### NEXT ACTIONS
Explicitly state the recommended next steps for the Council. Delegate tasks to specific members (e.g., "PROJECT MANAGER: Begin milestone tracking.")`
    );
  }

  async *stream(query: string, scoutIntel: string, history: Message[]) {
    const historyStr = history.map(m => `${m.role}: ${m.content}`).join('\n');
    const stream = await this.ai.models.generateContentStream({
      model: this.modelId,
      contents: this.formatPrompt(`Synthesize a master strategy for: "${query}" using the provided intelligence and session history. Adhere strictly to your OUTPUT PROTOCOL.

**INTEL FROM THE SCOUT:**
${scoutIntel}

**SESSION HISTORY:**
${historyStr}

If you require visual manifestation, call upon THE ARTIST or THE DIRECTOR under the NEXT ACTIONS section.`),
      config: { systemInstruction: this.systemInstruction }
    });
    for await (const chunk of stream) yield (chunk as GenerateContentResponse).text || '';
  }
}
