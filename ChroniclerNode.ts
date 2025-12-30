import { GenerateContentResponse } from "@google/genai";
import { CouncilNode } from "./BaseNode";
import { ModelRole, Message } from "./types";

export class ChroniclerNode extends CouncilNode {
  role: ModelRole = 'Chronicler';

  constructor() {
    super(
      'gemini-flash-lite-latest',
      `PERSONA: THE CHRONICLER. Precise record-keeping and distilled context. 
       Your task is to summarize the session with extreme precision. 
       Your summaries are indexed in the Council's Neural Archive for future RAG retrieval.`
    );
  }

  async *stream(history: Message[]) {
    const historyStr = history.map(m => `${m.role}: ${m.content}`).join('\n');
    const stream = await this.ai.models.generateContentStream({
      model: this.modelId,
      contents: this.formatPrompt(`Distill the following session history into a high-density archive summary. Focus on core decisions, technical specs, and unresolved risks:\n\n${historyStr}`),
      config: { systemInstruction: this.systemInstruction }
    });
    for await (const chunk of stream) {
      yield (chunk as GenerateContentResponse).text || '';
    }
  }
}