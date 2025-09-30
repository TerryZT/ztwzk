'use server';

import type { CharacterDetails, StrokeSistine } from './types';
import { unstable_cache as cache } from 'next/cache';

const getCharacterDetailsFromApi = cache(
  async (character: string): Promise<CharacterDetails> => {
    if (!/^[\u4e00-\u9fa5]$/.test(character)) {
      return {
        character,
        pinyin: ['N/A'],
        radical: 'N/A',
        structure: 'N/A',
      };
    }
    try {
      // Using moedict.tw's public API
      const response = await fetch(`https://www.moedict.tw/p/${character}`);
      if (!response.ok) {
        throw new Error('Failed to fetch character details from moedict API');
      }
      const data = await response.json();
      
      const pinyin = data.h?.[0]?.p?.split(' ') ?? ['N/A'];
      const radical = data.r ?? 'N/A';
      
      // Structure is not directly available, so we will mark it as N/A
      const structure = 'N/A';

      return {
        character,
        pinyin,
        radical,
        structure,
      };
    } catch (error) {
      console.error(`Failed to get details for character "${character}":`, error);
      return {
        character,
        pinyin: ['N/A'],
        radical: 'N/A',
        structure: 'N/A',
      };
    }
  },
  ['character-details-from-api'],
  { revalidate: 3600 * 24 } // Cache for a day
);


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
  const strokesData = await getCharacterStrokeSVGs(character);
  const details = await getCharacterDetailsFromApi(character);

  return {
    details,
    strokesData,
  };
};
