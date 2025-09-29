
export type GridType = "tian-zi-ge" | "mi-zi-ge" | "hui-gong-ge";

export interface Settings {
  name: string;
  gridCount: number;
  tracingRows: number;
  gridType: GridType;
  showPinyin: boolean;
}

export interface CharacterDetails {
  character: string;
  pinyin: string[];
  radical: string;
  structure: string;
  strokes: string[]; // URLs to stroke images/SVGs or SVG data
}

export interface StrokeSistine {
    strokes: string[];
}
