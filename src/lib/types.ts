import { z } from "zod";

export type GridType = "tian-zi-ge" | "mi-zi-ge" | "hui-gong-ge";

export interface Settings {
  name: string;
  gridCount: number;
  tracingRows: number;
  gridType: GridType;
  showPinyin: boolean;
}

export const CharacterDetailsSchema = z.object({
  character: z.string().describe('The character itself.'),
  pinyin: z.array(z.string()).describe('The pinyin pronunciation(s).'),
  radical: z.string().describe('The radical of the character.'),
  structure: z.string().describe('The character structure (e.g., 上下, 左右).'),
});
export type CharacterDetails = z.infer<typeof CharacterDetailsSchema>;

export interface StrokeSistine {
    strokes: string[];
    medians: number[][][];
}
