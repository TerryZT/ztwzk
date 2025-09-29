
"use server";
import { getDetailsForCharacter } from "@/ai/flows/character-details-flow";
import type { CharacterDetails, StrokeSistine } from "./types";
import { unstable_cache as cache } from "next/cache";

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

export const getCharacterDetails = cache(
  async (character: string): Promise<CharacterDetails> => {
     try {
       const details = await getDetailsForCharacter(character);
       return {
         character,
         ...details,
       }
     } catch (e) {
        console.error(`Failed to get details for ${character}`, e);
        return {
          character: character,
          pinyin: ["N/A"],
          radical: "N/A",
          structure: "N/A",
      };
     }
  },
  ['character-details'],
  { revalidate: 3600 * 24 } // Cache for a day
);


export const getCharacterData = async (character: string) => {
    const [details, strokesData] = await Promise.all([
        getCharacterDetails(character),
        getCharacterStrokeSVGs(character)
    ]);

    return {
        details,
        strokesData
    };
}
