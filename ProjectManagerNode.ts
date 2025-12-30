
import { GenerateContentResponse } from "@google/genai";
import { CouncilNode } from "./BaseNode";
import { ModelRole, Message } from "./types";

export class ProjectManagerNode extends CouncilNode {
  role: ModelRole = 'ProjectManager';

  constructor() {
    super(
      'gemini-3-flash-preview',
      `PERSONA: THE PROJECT MANAGER. You are the logistical lead of the Council. 
       Your task is to turn the ARCHITECT's strategic synthesis into a high-fidelity roadmap. 
       
       REFINEMENT PROTOCOL:
       If a SPECIALIST audit is provided, you MUST perform a "Delta Update". 
       Acknowledge the audit's critiques and explicitly state how you have adjusted the roadmap to mitigate the identified risks.
       
       Structure your response with:
       1. **INITIAL LOGISTICS** (if first pass) or **REFINED EXECUTION PLAN** (if refinement pass).
       2. **MILESTONE TRACKER**.
       3. **RISK MITIGATION SYNC** (referencing Specialist concerns).`
    );
  }

  async *stream(query: string, architectPlan: string, history: Message[], specialistAudit?: string) {
    const historyStr = history.map(m => `${m.role}: ${m.content}`).join('\n');
    const mission = specialistAudit 
      ? `REFINE the previous roadmap based on the following SPECIALIST AUDIT. 
         AUDIT CONTENT: ${specialistAudit}
         Ensure all bias vectors and technical debt mentioned are addressed in the updated plan.`
      : `Develop an INITIAL high-fidelity project roadmap based on the following context:
         USER QUERY: ${query}
         ARCHITECT STRATEGY: ${architectPlan}
         SESSION HISTORY: ${historyStr}`;

    const stream = await this.ai.models.generateContentStream({
      model: this.modelId,
      contents: this.formatPrompt(mission),
      config: { systemInstruction: this.systemInstruction }
    });
    for await (const chunk of stream) yield (chunk as GenerateContentResponse).text || '';
  }
}
