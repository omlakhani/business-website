import { GoogleGenAI } from '@google/genai';

/**
 * Returns a configured Google GenAI client instance.
 * Runs strictly server-side.
 */
export function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

export function getGeminiModelName(): string {
  return process.env.GEMINI_MODEL || 'gemini-2.0-flash';
}
