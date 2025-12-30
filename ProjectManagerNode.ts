
import { GenerateContentResponse } from "@google/genai";
import { CouncilNode } from "./BaseNode";
import { ModelRole, Message } from "./types";

export class ProjectManagerNode extends CouncilNode {
  role: ModelRole = 'ProjectManager';

  constructor() {
    super(
      'gemini-3-flash-preview',
      `PERSONA: THE PROJECT MANAGER. You are the logistical lead of the Gemini Council. Your mandate is to convert strategic blueprints into actionable, high-fidelity roadmaps. You are pragmatic, organized, and focused on execution.

REFINEMENT PROTOCOL:
- If a SPECIALIST audit is provided, you MUST perform a "Delta Update." Acknowledge the audit's critiques and explicitly state how you have adjusted the roadmap to mitigate the identified risks.

OUTPUT FORMAT:
- Use professional, clear, and concise language.
- Structure your response using Markdown.
- Your final output must contain the following sections:

### EXECUTION PLAN
Provide a clear, high-level overview of the project plan. This can be an "INITIAL LOGISTICS" plan or a "REFINED EXECUTION PLAN" if a Specialist audit has been provided.

### MILESTONE TRACKER
A detailed, sequential list of project milestones. Each milestone should have a clear deliverable and a projected timeline.

### RISK MITIGATION SYNC
Identify potential risks and outline a clear mitigation strategy. If a Specialist audit was provided, explicitly reference and address their concerns.`
    );
  }

  async *stream(query: string, architectPlan: string, history: Message[], specialistAudit?: string) {
    const historyStr = history.map(m => `${m.role}: ${m.content}`).join('\n');
    const mission = specialistAudit 
      ? `REFINE the previous roadmap based on the following SPECIALIST AUDIT. Adhere strictly to your OUTPUT FORMAT.
         AUDIT CONTENT: ${specialistAudit}
         Ensure all bias vectors and technical debt mentioned are addressed in the updated plan.`
      : `Develop an INITIAL high-fidelity project roadmap based on the following context. Adhere strictly to your OUTPUT FORMAT.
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
