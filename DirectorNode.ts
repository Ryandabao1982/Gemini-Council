import { CouncilNode } from "./BaseNode";
import { ModelRole } from "./types";

export class DirectorNode extends CouncilNode {
  role: ModelRole = 'Director';

  constructor() {
    super(
      'veo-3.1-fast-generate-preview',
      `PERSONA: THE DIRECTOR. Cinematic manifestation. Bold, temporal focus. 
       If a starting image (asset bridge) is provided, you MUST use it as the first frame to ensure visual continuity in the generated video.`
    );
  }

  async execute(prompt: string, firstFrame?: string, onProgress?: (msg: string) => void) {
    onProgress?.("Initiating temporal rendering...");
    
    const videoConfig: any = {
      model: this.modelId,
      prompt: `${this.persona} Manifest this motion: ${prompt}`,
      config: { numberOfVideos: 1, resolution: '720p', aspectRatio: '16:9' }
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