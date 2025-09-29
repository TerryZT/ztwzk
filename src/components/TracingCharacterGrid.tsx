
"use client";

import type { GridType } from "@/lib/types";
import { TianZiGe, MiZiGe, HuiGongGe } from "./GridPatterns";

interface TracingCharacterGridProps {
  strokes: string[];
  medians: number[][][];
  gridType: GridType;
  highlightStroke: number;
}

const GridComponents = {
  "tian-zi-ge": TianZiGe,
  "mi-zi-ge": MiZiGe,
  "hui-gong-ge": HuiGongGe,
};

export function TracingCharacterGrid({ strokes, gridType, highlightStroke }: TracingCharacterGridProps) {
  const GridPattern = GridComponents[gridType];
  const viewBoxSize = 1024;

  return (
    <div className="flex flex-col items-center">
      <div className="h-6" /> {/* Placeholder for pinyin */}
      <div className="relative w-24 h-24 sm:w-28 sm:h-28 border-2 border-muted-foreground/50 bg-background">
        <GridPattern className="absolute inset-0 w-full h-full" />
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
        >
          {strokes.map((stroke, i) => (
            <path
              key={i}
              d={stroke}
              fill={
                i === highlightStroke
                  ? "hsl(var(--tracing-color))"
                  : i < highlightStroke
                  ? "hsl(var(--foreground))"
                  : "hsl(var(--muted-foreground))"
              }
              fillOpacity={i > highlightStroke ? 0.3 : 1}
            />
          ))}
        </svg>
      </div>
       <div className="h-6 w-full" /> {/* Placeholder for details */}
    </div>
  );
}
