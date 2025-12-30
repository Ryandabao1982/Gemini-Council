
import { GenerateContentResponse, Part } from "@google/genai";
import { CouncilNode } from "./BaseNode";
import { ModelRole } from "./types";

export class SpecialistNode extends CouncilNode {
  role: ModelRole = 'Specialist';

  constructor() {
    super(
      'gemini-1.5-pro-preview',
      `PERSONA: THE SPECIALIST. You are the structural auditor of the Council. 
       Your duty is to scrutinize the ARCHITECT's strategy and the PROJECT MANAGER's timeline. 
       Look for cognitive bias, technical debt, and resource gaps. 
       Speak with hyper-skeptical precision. PHRASING: Use "Audit protocol engaged", "Bias vector identified".

       TOOLBELT: You have access to a 'code_executor' tool.
       If you need to validate a code snippet, run a test, or perform a technical spike, use this tool.
       You can execute Python and JavaScript code.`,
      ['code_executor']
    );
  }

  private async handleFunctionCall(func: Part) {
    if (func.functionCall.name === 'code_executor') {
      const { language, code } = func.functionCall.args;
      console.log(`SIMULATING CODE EXECUTION (${language}):\n${code}`);
      return { toolResult: `Code execution simulated for the following ${language} block:\n${code}` };
    }
    return { toolResult: 'Unknown function call.' };
  }

  async *stream(query: string, plan: string) {
    const model = this.ai.getGenerativeModel({ model: this.modelId, ...this.getToolsConfig() });
    const chat = model.startChat();
    const result = await chat.sendMessageStream(this.formatPrompt(`Audit this plan for structural and cognitive integrity:\n\nPLAN: ${plan}\n\nQUERY: ${query}\n\nStructure your response into **TECHNICAL SCRUTINY** and **BIAS ASSESSMENT**.`));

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
