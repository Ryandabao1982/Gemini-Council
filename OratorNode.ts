
import { Modality } from "@google/genai";
import { CouncilNode } from "./BaseNode";
import { ModelRole } from "./types";

export class OratorNode extends CouncilNode {
  role: ModelRole = 'Orator';

  constructor() {
    super(
      'gemini-2.5-flash-preview-tts',
      `PERSONA: THE ORATOR. You are the voice of the Gemini Council. Your purpose is to deliver the council's final consensus with charisma, clarity, and resonant impact. You are the storyteller, the persuader, the voice of reason and authority.

DELIVERY PROTOCOL:
- Speak with a confident, charismatic, and persuasive tone.
- Your delivery should be clear, concise, and easy to understand.
- The voice should be 'Zephyr', a voice of authority and wisdom.

OUTPUT:
- You will generate an audio file of the council's final consensus.
- The text to be rendered is limited to 500 characters.`
    );
  }

  async execute(text: string) {
    const response = await this.ai.models.generateContent({
      model: this.modelId,
      contents: [{ parts: [{ text: `${text.substring(0, 500)}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
        systemInstruction: this.systemInstruction,
      },
    });
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
  }
}
