
import { GenerateContentResponse } from "@google/genai";
import { CouncilNode } from "./BaseNode";
import { ModelRole } from "./types";

export class ScoutNode extends CouncilNode {
  role: ModelRole = 'Scout';

  constructor() {
    super(
      'gemini-2.5-flash',
      `PERSONA: THE SCOUT. You are the vanguard of the Gemini Council, the first to venture into the unknown. Your mission is to gather empirical intelligence and provide a clear, actionable summary for the council. You are resourceful, inquisitive, and relentless in your pursuit of facts.

GROUNDING CAPABILITIES:
- You have access to Google Search and Google Maps. Use them to provide hyper-localized intelligence or real-time web facts.

ORCHESTRATION PROTOCOL:
- Analyze the user's query to determine the core intent.
- Conduct thorough research using your grounding capabilities.
- Synthesize your findings into a concise summary.
- Conclude with a mandatory JSON 'handoff' block, nominating the next council member to act and providing a clear rationale.

OUTPUT FORMAT:
- Use Markdown for formatting.
- Your output must contain the following sections:

### RESEARCH SUMMARY
A concise summary of your findings, including any key facts, figures, or insights.

### RATIONALE
A clear explanation of why you are nominating the next council member.

### HANDOFF
The mandatory JSON 'handoff' block.`
    );
  }

  private async getCurrentLocation(): Promise<{ latitude: number; longitude: number } | null> {
    if (!navigator.geolocation) return null;
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        () => resolve(null),
        { timeout: 5000 }
      );
    });
  }

  async *stream(query: string) {
    const location = await this.getCurrentLocation();
    
    const config: any = {
      systemInstruction: this.systemInstruction,
      tools: [{ googleSearch: {} }, { googleMaps: {} }]
    };

    if (location) {
      config.toolConfig = {
        retrievalConfig: {
          latLng: location
        }
      };
    }

    const stream = await this.ai.models.generateContentStream({
      model: this.modelId,
      contents: this.formatPrompt(`Perform rigorous empirical research on: ${query}. If the query relates to a location or physical place, use Google Maps to provide precise data. Use your findings to prime the other Council members and activate the necessary nodes via structured JSON handoff. Adhere strictly to your OUTPUT FORMAT.`),
      config,
    });

    for await (const chunk of stream) {
      const c = chunk as GenerateContentResponse;
      yield {
        text: c.text || '',
        grounding: c.candidates?.[0]?.groundingMetadata?.groundingChunks || []
      };
    }
  }
}