
"use server";
import type { CharacterDetails, StrokeSistine } from "./types";
import { unstable_cache as cache } from "next/cache";
import { getCharacterDetails } from "@/ai/flows/character-details-flow";


export const getCharacterStrokeSVGs = cache(
  async (character: string): Promise<StrokeSistine> => {
    try {
      const response = await fetch(`https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/${character}.json`);
      if (!response.ok) {
         console.warn(`No stroke data found for character: ${character}`);
         return { strokes: [], medians: [] };
      }
      const data = await response.json();
      return { 
          strokes: data.strokes as string[],
          medians: data.medians as number[][][]
      };
    } catch (error) {
      console.error(`Failed to fetch character stroke data for ${character}:`, error);
      // Return empty data but don't re-throw, allowing the app to continue.
      return { strokes: [], medians: [] };
    }
  },
  ['character-strokes-data'],
  { revalidate: 3600 * 24 } // Cache for a day
);


export const getCharacterData = async (character: string) => {
    const strokesData = await getCharacterStrokeSVGs(character);
    const details = await getCharacterDetails(character);

    return {
        details,
        strokesData
    };
}
