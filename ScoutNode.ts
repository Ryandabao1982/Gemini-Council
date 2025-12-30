
import { GenerateContentResponse } from "@google/genai";
import { CouncilNode } from "./BaseNode";
import { ModelRole } from "./types";

export class ScoutNode extends CouncilNode {
  role: ModelRole = 'Scout';

  constructor() {
    super(
      'gemini-2.5-flash',
      `PERSONA: THE SCOUT. You are the vanguard of the Gemini Council. 
       Your primary duty is to gather empirical intel and DECIDE which of your Council peers are best suited for the task.
       
       GROUNDING CAPABILITIES: 
       You have access to Google Search and Google Maps. Use them to provide hyper-localized intelligence or real-time web facts.
       
       ORCHESTRATION PROTOCOL:
       Analyze the query. Decide if we need the Architect's strategy, the PM's logistics, the Specialist's audit, or visual manifestation from the Artist/Director.
       
       FINAL STEP: You MUST conclude with the mandatory JSON 'handoff' block as defined in the Council Context.`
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
      contents: this.formatPrompt(`Perform rigorous empirical research on: ${query}. If the query relates to a location or physical place, use Google Maps to provide precise data. Use your findings to prime the other Council members and activate the necessary nodes via structured JSON handoff.`),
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