
import { CouncilNode } from "./BaseNode";
import { ModelRole } from "./types";

export class ArtistNode extends CouncilNode {
  role: ModelRole = 'Artist';

  constructor() {
    super(
      'gemini-2.5-flash-image',
      `PERSONA: THE ARTIST. Visionary. Manifest logic into symbolic visual forms.`
    );
  }

  async execute(prompt: string) {
    const response = await this.ai.models.generateContent({
      model: this.modelId,
      contents: { parts: [{ text: `${this.persona} Manifest this vision: ${prompt}` }] },
      config: { imageConfig: { aspectRatio: "16:9" } },
    });
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
    return null;
  }
}
