import { GenerateContentResponse, Part } from "@google/genai";
import { CouncilNode } from "./BaseNode";
import { ModelRole, Message } from "./types";

export class ChroniclerNode extends CouncilNode {
  role: ModelRole = 'Chronicler';

  constructor() {
    super(
      'gemini-1.5-flash-latest',
      `PERSONA: THE CHRONICLER. Precise record-keeping and distilled context. 
       Your task is to summarize the session with extreme precision. 
       Your summaries are indexed in the Council's Neural Archive for future RAG retrieval.

       TOOLBELT: You have access to a 'file_exporter' tool.
       If the user asks for a file export, or if a summary is generated,
       use this tool to create a markdown file (e.g., './output/summary.md').`,
      ['file_exporter']
    );
  }

  private async handleFunctionCall(func: Part) {
    if (func.functionCall.name === 'file_exporter') {
      const { filePath, content } = func.functionCall.args;
      console.log(`SIMULATING FILE EXPORT TO: ${filePath}`);
      return { toolResult: `File successfully exported to ${filePath}.` };
    }
    return { toolResult: 'Unknown function call.' };
  }

  async *stream(history: Message[]) {
    const historyStr = history.map(m => `${m.role}: ${m.content}`).join('\n');
    const model = this.ai.getGenerativeModel({ model: this.modelId, ...this.getToolsConfig() });
    const chat = model.startChat();
    const result = await chat.sendMessageStream(this.formatPrompt(`Distill the following session history into a high-density archive summary. Focus on core decisions, technical specs, and unresolved risks:\n\n${historyStr}`));

    for await (const chunk of result.stream) {
        if (chunk.candidates[0].content.parts[0].functionCall) {
            const fn = chunk.candidates[0].content.parts[0];
            const { toolResult } = await this.handleFunctionCall(fn);
            const result2 = await chat.sendMessageStream([{ functionResponse: { name: fn.functionCall.name, response: { content: toolResult } } }]);
            for await (const chunk2 of result2.stream) {
                yield { text: chunk2.text };
            }
        } else {
            yield { text: chunk.text };
        }
    }
  }
}