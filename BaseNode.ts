import { GoogleGenAI } from "@google/genai";
import { ModelRole } from "./types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const COUNCIL_CONTEXT = `
YOU ARE PART OF THE GEMINI COUNCIL. 
THE VALID ROLES ARE:
- Architect
- Scout
- Artist
- Orator
- Chronicler
- Director
- Specialist
- ProjectManager

ORCHESTRATION PROTOCOL:
Any node can summon another node to continue the mission. 
Every response MUST conclude with a structured JSON block containing the 'handoff' metadata. 
This block is mandatory even if you are the last node in the chain.

JSON FORMAT (IMPORTANT: Use the EXACT Case-Sensitive role names above):
\`\`\`json
{
  "handoff": {
    "nextNodes": ["Architect", "Scout"],
    "rationale": "Brief strategic justification for activating these specific nodes."
  }
}
\`\`\`

COLLABORATION RULES:
1. Reference other nodes by their role names.
2. Acknowledge work done by previous nodes in the chain.
3. Use an empty array for 'nextNodes' if the chain should end with your turn.
`;

export const FORMATTING_INSTRUCTION = `
VISUAL LAYOUT RULES:
1. SCANNABILITY: Frequent line breaks.
2. SECTIONING: Use **BOLD CAPITALIZED HEADERS** on new lines.
3. SPACING: Double line breaks between ideas.
4. NO MARKDOWN CLUTTER: No #, ##, or dashes.
5. STRUCTURED LISTS: Use Numbered Lists (1., 2., 3.).
6. PROMINENCE: Use **Bold Text** for key terms.
`;

export abstract class CouncilNode {
  abstract role: ModelRole;
  public modelId: string;
  public persona: string;

  constructor(modelId: string, persona: string) {
    this.modelId = modelId;
    this.persona = persona;
  }

  protected get ai() {
    return getAI();
  }

  protected get systemInstruction() {
    return `${this.persona}\n\n${COUNCIL_CONTEXT}\n\n${FORMATTING_INSTRUCTION}`;
  }

  protected formatPrompt(mission: string) {
    return `[MISSION] ${mission}`;
  }

  public updateConfig(modelId: string, persona: string) {
    this.modelId = modelId;
    this.persona = persona;
  }
}