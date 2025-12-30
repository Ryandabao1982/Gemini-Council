
import { ModelRole } from './types';

export function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const extractHandoff = (text: string): { nextNodes: ModelRole[], rationale?: string } | null => {
  const jsonRegex = /\{[\s\S]*"handoff"[\s\S]*\}/g;
  const matches = text.match(jsonRegex);
  if (!matches) return null;
  
  try {
    const lastMatch = matches[matches.length - 1];
    const data = JSON.parse(lastMatch);
    if (data && data.handoff && Array.isArray(data.handoff.nextNodes)) {
      const validRoles: ModelRole[] = ['Architect', 'Scout', 'Artist', 'Orator', 'Chronicler', 'Director', 'Specialist', 'ProjectManager'];
      const normalizedNodes = data.handoff.nextNodes.map((r: string) => {
        const cleanInput = String(r).toLowerCase().replace(/\s/g, '');
        return validRoles.find(vr => vr.toLowerCase() === cleanInput);
      }).filter((r): r is ModelRole => !!r);

      return {
        nextNodes: normalizedNodes,
        rationale: data.handoff.rationale
      };
    }
  } catch (e) {
    console.warn("Failed to parse handoff JSON:", e);
  }
  return null;
};

export const withRetry = async <T,>(fn: () => Promise<T>, retries = 3, delay = 1500): Promise<T> => {
  try {
    return await fn();
  } catch (err: any) {
    if (retries === 0) throw err;
    const errStr = String(err).toLowerCase();
    if (errStr.includes('safety') || errStr.includes('unsupported') || errStr.includes('400')) throw err;
    await new Promise(r => setTimeout(r, delay));
    return withRetry(fn, retries - 1, delay * 2);
  }
};
