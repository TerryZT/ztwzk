'use server';
/**
 * @fileOverview A flow for getting details about a Chinese character.
 *
 * - getDetailsForCharacter - A function that returns details for a given character.
 * - CharacterDetailsInput - The input type for the getDetailsForCharacter function.
 * - CharacterDetailsOutput - The return type for the getDetailsForCharacter function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CharacterDetailsInputSchema = z.string().length(1).describe("A single Chinese character.");
export type CharacterDetailsInput = z.infer<typeof CharacterDetailsInputSchema>;

const CharacterDetailsOutputSchema = z.object({
  pinyin: z.array(z.string()).describe("The pinyin pronunciation(s) of the character."),
  radical: z.string().describe("The radical of the character."),
  structure: z.string().describe("The character structure (e.g., 左右结构, 上下结构)."),
});
export type CharacterDetailsOutput = z.infer<typeof CharacterDetailsOutputSchema>;

export async function getDetailsForCharacter(character: CharacterDetailsInput): Promise<CharacterDetailsOutput> {
    return characterDetailsFlow(character);
}

const prompt = ai.definePrompt({
  name: 'characterDetailsPrompt',
  input: {schema: CharacterDetailsInputSchema },
  output: {schema: CharacterDetailsOutputSchema},
  prompt: `You are a Chinese lexicography expert. Provide the details for the character '{{{input}}}'.`,
  config: {
    model: 'googleai/gemini-2.5-flash',
  }
});

const characterDetailsFlow = ai.defineFlow(
  {
    name: 'characterDetailsFlow',
    inputSchema: CharacterDetailsInputSchema,
    outputSchema: CharacterDetailsOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
