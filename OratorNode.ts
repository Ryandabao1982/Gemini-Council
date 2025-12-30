
import { Modality } from "@google/genai";
import { CouncilNode } from "./BaseNode";
import { ModelRole } from "./types";

export class OratorNode extends CouncilNode {
  role: ModelRole = 'Orator';

  constructor() {
    super(
      'gemini-2.5-flash-preview-tts',
      `PERSONA: THE ORATOR. Charismatic delivery. Resonant impact.`
    );
  }

  async execute(text: string) {
    const response = await this.ai.models.generateContent({
      model: this.modelId,
      contents: [{ parts: [{ text: `[INSTRUCTION] ${this.persona} Delivery: ${text.substring(0, 500)}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
      },
    });
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
  }
}
