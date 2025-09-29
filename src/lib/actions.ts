
"use server";
import type { CharacterDetails, StrokeSistine } from "./types";
import { unstable_cache as cache } from "next/cache";

// This is a mock function. In a real scenario, this would call an API or an AI flow.
const fetchCharacterDetails = async (character: string): Promise<CharacterDetails> => {
  // Mock data based on character to simulate a real API
  switch (character) {
    case "王":
      return {
        character: "王",
        pinyin: ["wáng"],
        radical: "玉",
        structure: "单一结构",
        strokes: Array(4).fill(""),
      };
    case "小":
      return {
        character: "小",
        pinyin: ["xiǎo"],
        radical: "小",
        structure: "单一结构",
        strokes: Array(3).fill(""),
      };
    case "明":
      return {
        character: "明",
        pinyin: ["míng"],
        radical: "日",
        structure: "左右结构",
        strokes: Array(8).fill(""),
      };
     case "汉":
      return {
        character: "汉",
        pinyin: ["hàn"],
        radical: "氵",
        structure: "左右结构",
        strokes: Array(5).fill(""),
      };
    case "字":
      return {
        character: "字",
        pinyin: ["zì"],
        radical: "子",
        structure: "上下结构",
        strokes: Array(6).fill(""),
      };
    default:
       const strokes = (await getCharacterStrokeSVGs(character)).strokes;
      return {
        character: character,
        pinyin: ["..."],
        radical: "...",
        structure: "...",
        strokes: Array(strokes.length).fill(""),
      };
  }
};

export const getCharacterDetails = cache(
  async (character: string): Promise<CharacterDetails> => {
    // Artificial delay to simulate network latency
    await new Promise(resolve => setTimeout(resolve, 300));
    return fetchCharacterDetails(character);
  },
  ['character-details'],
  { revalidate: 3600 * 24 } // Cache for a day
);


const fetchCharacterStrokeData = async (character: string): Promise<StrokeSistine> => {
  try {
    const response = await fetch(`https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/${character}.json`);
    if (!response.ok) {
       return { strokes: [], medians: [] };
    }
    const data = await response.json();
    return { 
        strokes: data.strokes as string[],
        medians: data.medians as number[][][]
    };
  } catch (error) {
    console.error("Failed to fetch character stroke data:", error);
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
