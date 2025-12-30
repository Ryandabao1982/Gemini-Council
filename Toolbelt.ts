
import { FunctionDeclarationsTool } from "@google/generative-ai/files";

export const TOOLBELT = {
  code_executor: {
    description: "Executes a provided code block (Python, JS, etc.) in a sandboxed environment and returns the output.",
    parameters: {
      properties: {
        language: {
          type: "string",
          description: "The programming language of the code block (e.g., 'python', 'javascript')."
        },
        code: {
          type: "string",
          description: "The block of code to execute."
        }
      },
      required: ["language", "code"]
    }
  },
  file_exporter: {
    description: "Exports a string of content to a specified file path, creating it if it doesn't exist.",
    parameters: {
      properties: {
        filePath: {
          type: "string",
          description: "The relative path for the file to be created (e.g., './output/summary.md')."
        },
        content: {
          type: "string",
          description: "The content to be written to the file."
        }
      },
      required: ["filePath", "content"]
    }
  }
} as const;

export type ToolName = keyof typeof TOOLBELT;

export const getToolDeclarations = (skills: ToolName[]): FunctionDeclarationsTool[] => {
  const declarations: FunctionDeclarationsTool[] = [];
  for (const skill of skills) {
    if (TOOLBELT[skill]) {
      declarations.push({
        functionDeclarations: [
          {
            name: skill,
            ...TOOLBELT[skill]
          }
        ]
      });
    }
  }
  return declarations;
};
