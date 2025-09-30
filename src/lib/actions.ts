'use server';

import type { CharacterDetails, StrokeSistine } from './types';
import { unstable_cache as cache } from 'next/cache';
import cnchar from 'cnchar';
import 'cnchar-radical';

// Using cnchar library to get character details locally and reliably.
const getCharacterDetailsFromCnchar = (character: string): CharacterDetails => {
  if (!/^[\u4e00-\u9fa5]$/.test(character)) {
    return {
      character,
      pinyin: ['N/A'],
      radical: 'N/A',
      structure: 'N/A',
    };
  }
  try {
    const pinyin = cnchar.spell(character, 'tone', 'array') || ['N/A'];
    const radicalInfo = cnchar.radical(character);
    
    const radical = radicalInfo[0]?.radical || 'N/A';
    const structure = radicalInfo[0]?.struct || 'N/A';

    return {
      character,
      pinyin,
      radical,
      structure,
    };
  } catch (error) {
    console.error(`Failed to get details for character "${character}" using cnchar:`, error);
    return {
      character,
      pinyin: ['N/A'],
      radical: 'N/A',
      structure: 'N/A',
    };
  }
};


export const getCharacterStrokeSVGs = cache(
  async (character: string): Promise<StrokeSistine> => {
    try {
      const response = await fetch(
        `https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/${character}.json`
      );
      if (!response.ok) {
        console.warn(`No stroke data found for character: ${character}`);
        return { strokes: [], medians: [] };
      }
      const data = await response.json();
      return {
        strokes: data.strokes as string[],
        medians: data.medians as number[][][],
      };
    } catch (error) {
      console.error(
        `Failed to fetch character stroke data for ${character}:`,
        error
      );
      // Return empty data but don't re-throw, allowing the app to continue.
      return { strokes: [], medians: [] };
    }
  },
  ['character-strokes-data'],
  { revalidate: 3600 * 24 } // Cache for a day
);

export const getCharacterData = async (character: string) => {
  // Stroke data is fetched from a CDN and cached.
  const strokesData = await getCharacterStrokeSVGs(character);
  
  // Character details (pinyin, radical, structure) are fetched locally using cnchar.
  // This is a synchronous operation, but the function is async to be a valid Server Action.
  const details = getCharacterDetailsFromCnchar(character);

  return {
    details,
    strokesData,
  };
};
