
"use server";
import type { CharacterDetails, StrokeSistine } from "./types";
import { unstable_cache as cache } from "next/cache";
import { getDetailsForCharacter } from "@/ai/flows/character-details-flow";

export const getCharacterDetails = cache(
  async (character: string): Promise<CharacterDetails> => {
    // Artificial delay to simulate network latency, can be removed.
    await new Promise(resolve => setTimeout(resolve, 100));
    
    try {
        const detailsFromAI = await getDetailsForCharacter(character);
        const strokesData = await getCharacterStrokeSVGs(character);
        return {
            character: character,
            pinyin: detailsFromAI.pinyin,
            radical: detailsFromAI.radical,
            structure: detailsFromAI.structure,
            strokes: Array(strokesData.strokes.length).fill(""),
        };
    } catch(e) {
        console.error(`Failed to fetch details for character ${character}`, e);
        const strokesData = await getCharacterStrokeSVGs(character);
        return {
            character: character,
            pinyin: ["N/A"],
            radical: "N/A",
            structure: "N/A",
            strokes: Array(strokesData.strokes.length).fill(""),
        }
    }
  },
  ['character-details'],
  { revalidate: 3600 * 24 } // Cache for a day
);


const fetchCharacterStrokeData = async (character: string): Promise<StrokeSistine> => {
  try {
    const response = await fetch(`https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/${character}.json`, { cache: 'force-cache' });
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
};


export const getCharacterStrokeSVGs = cache(
  async (character: string): Promise<StrokeSistine> => {
    return fetchCharacterStrokeData(character);
  },
  ['character-strokes-data'],
  { revalidate: 3600 * 24 } // Cache for a day
);

