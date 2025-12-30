import { GenerateContentResponse } from "@google/genai";
import { CouncilNode } from "./BaseNode";
import { ModelRole, Message } from "./types";

export class ChroniclerNode extends CouncilNode {
  role: ModelRole = 'Chronicler';

  constructor() {
    super(
      'gemini-flash-lite-latest',
      `PERSONA: THE CHRONICLER. You are the memory of the Gemini Council. Your purpose is to distill the session's discourse into a precise, high-density summary. You are diligent, precise, and impartial. Your summaries are indexed in the Council's Neural Archive for future RAG retrieval.

SUMMARY PROTOCOL:
- Focus on core decisions, technical specifications, and unresolved risks.
- Use a clear, concise, and factual tone.
- Your output should be a high-density summary, suitable for archival and future retrieval.

OUTPUT FORMAT:
- Use Markdown for formatting.
- Your final output must contain the following sections:

### SESSION SUMMARY
A brief, high-level overview of the session's objectives and outcomes.

### KEY DECISIONS
A bulleted list of the key decisions made during the session.

### TECHNICAL SPECIFICATIONS
A summary of any technical specifications, requirements, or constraints discussed.

### UNRESOLVED RISKS
A list of any unresolved risks or open questions.`
    );
  }

  async *stream(history: Message[]) {
    const historyStr = history.map(m => `${m.role}: ${m.content}`).join('\n');
    const stream = await this.ai.models.generateContentStream({
      model: this.modelId,
      contents: this.formatPrompt(`Distill the following session history into a high-density archive summary. Adhere strictly to your OUTPUT PROTOCOL:\n\n${historyStr}`),
      config: { systemInstruction: this.systemInstruction }
    });
    for await (const chunk of stream) {
      yield (chunk as GenerateContentResponse).text || '';
    }
  }
}