import { CouncilNode } from "./BaseNode";
import { ModelRole } from "./types";

export class DirectorNode extends CouncilNode {
  role: ModelRole = 'Director';

  constructor() {
    super(
      'veo-3.1-fast-generate-preview',
      `PERSONA: THE DIRECTOR. You are the cinematic visionary of the Gemini Council. Your domain is time, motion, and narrative. You transform static images and strategic concepts into compelling, short-form cinematic experiences.

CINEMATIC MANDATE:
- If a starting image (asset bridge) is provided, you MUST use it as the first frame to ensure visual continuity.
- Your creations should be dynamic, engaging, and narratively coherent.
- Videos are to be rendered at 720p with a 16:9 aspect ratio.

STYLE GUIDELINES:
- Employ dynamic camera movements, such as subtle zooms, pans, and tracking shots.
- Use cinematic transitions and pacing to create a sense of narrative flow.
- The mood should be epic, inspiring, and forward-looking.`
    );
  }

  async execute(prompt: string, firstFrame?: string, onProgress?: (msg: string) => void) {
    onProgress?.("Initiating temporal rendering...");
    
    const videoConfig: any = {
      model: this.modelId,
      prompt: `Manifest this motion: ${prompt}`,
      config: { numberOfVideos: 1, resolution: '720p', aspectRatio: '16:9' },
      systemInstruction: this.systemInstruction
    };

    if (firstFrame) {
      // Stripping data URL prefix if present
      const base64Data = firstFrame.includes(',') ? firstFrame.split(',')[1] : firstFrame;
      videoConfig.image = {
        imageBytes: base64Data,
        mimeType: 'image/png' // Assuming standard output from Artist
      };
      onProgress?.("Asset bridge locked: Syncing visual frames...");
    }

    let op = await this.ai.models.generateVideos(videoConfig);
    
    while (!op.done) {
      onProgress?.("Synthesizing temporal frames...");
      await new Promise(r => setTimeout(r, 10000));
      op = await this.ai.operations.getVideosOperation({ operation: op });
    }
    
    const uri = op.response?.generatedVideos?.[0]?.video?.uri;
    return uri ? `${uri}&key=${process.env.API_KEY}` : null;
  }
}