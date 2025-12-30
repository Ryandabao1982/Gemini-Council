import { GoogleGenAI } from "@google/genai";
import { MemoryEntry, ModelRole } from "./types";

const STORAGE_KEY = 'gemini_council_neural_archive';

/**
 * MemoryService handles the "Persistent RAG Context" protocol.
 * It uses vector embeddings to store and retrieve long-term session intelligence.
 */
export class MemoryService {
  private static getAI() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  /**
   * Generates a vector embedding for a given text chunk.
   */
  private static async getEmbedding(text: string): Promise<number[]> {
    const ai = this.getAI();
    // Using the text-embedding-004 model for high-density vector generation
    const result = await (ai as any).models.embedContent({
      model: "text-embedding-004",
      content: { parts: [{ text }] },
    });
    return result.embedding.values;
  }

  /**
   * Calculates cosine similarity between two vectors.
   */
  private static cosineSimilarity(vecA: number[], vecB: number[]): number {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  /**
   * Commits a new memory entry to the persistent archive.
   */
  static async archive(text: string, role: ModelRole, objective: string): Promise<void> {
    if (!text || text.length < 50) return; // Ignore trivial context

    try {
      const embedding = await this.getEmbedding(text);
      const entry: MemoryEntry = {
        id: `mem-${Date.now()}`,
        text,
        embedding,
        timestamp: Date.now(),
        metadata: { role, objective }
      };

      const existing = this.getArchive();
      existing.push(entry);
      
      // Limit archive to last 100 high-value memories to prevent storage bloat
      const limited = existing.sort((a, b) => b.timestamp - a.timestamp).slice(0, 100);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(limited));
    } catch (err) {
      console.error("Archive Failed:", err);
    }
  }

  /**
   * Retrieves the top relevant memories based on semantic similarity.
   */
  static async retrieve(query: string, limit: number = 3): Promise<string[]> {
    const archive = this.getArchive();
    if (archive.length === 0) return [];

    try {
      const queryEmbedding = await this.getEmbedding(query);
      const scored = archive.map(entry => ({
        text: entry.text,
        score: this.cosineSimilarity(queryEmbedding, entry.embedding)
      }));

      return scored
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .filter(item => item.score > 0.6) // Only return relevant matches
        .map(item => item.text);
    } catch (err) {
      console.error("Retrieval Failed:", err);
      return [];
    }
  }

  static getArchive(): MemoryEntry[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  static clear() {
    localStorage.removeItem(STORAGE_KEY);
  }
}