
'use server';
/**
 * @fileOverview An AI flow to get details about a Chinese character.
 *
 * - getCharacterDetails - A function that returns details for a given character.
 * - CharacterDetails - The TypeScript type for the character details.
 */

import {ai, z} from '@/ai/genkit';
import type {CharacterDetails as CharacterDetailsType} from '@/lib/types';
import { CharacterDetailsSchema } from '@/lib/types';

export type CharacterDetails = z.infer<typeof CharacterDetailsSchema>;

const characterDetailsPrompt = ai.definePrompt({
  name: 'characterDetailsPrompt',
  input: {schema: z.string()},
  output: {schema: CharacterDetailsSchema},
  config: {
    model: 'googleai/gemini-1.5-flash', // Specify the model here
  },
  prompt: `Provide details for the Chinese character: {{{input}}}. Analyze the character and return its pinyin, radical, and structure.`,
});

const characterDetailsFlow = ai.defineFlow(
  {
    name: 'characterDetailsFlow',
    inputSchema: z.string(),
    outputSchema: CharacterDetailsSchema,
  },
  async (character) => {
    const {output} = await characterDetailsPrompt(character);
    return output!;
  }
);

export async function getCharacterDetails(
  character: string
): Promise<CharacterDetailsType> {
  // If the character is not a single Chinese character, return N/A
  if (!/^[\u4e00-\u9fa5]$/.test(character)) {
    return {
      character,
      pinyin: ['N/A'],
      radical: 'N/A',
      structure: 'N/A',
    };
  }

  try {
    const result = await characterDetailsFlow(character);
    return result;
  } catch (error) {
    console.error(
      `Failed to get details for character "${character}":`,
      error
    );
    // Return a default object on error to prevent app crashes
    return {
      character,
      pinyin: ['N/A'],
      radical: 'N/A',
      structure: 'N/A',
    };
  }
}
