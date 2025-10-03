
"use client";

import type { GridType } from "@/lib/types";
import { TianZiGe, MiZiGe, HuiGongGe } from "./GridPatterns";
import { cn } from "@/lib/utils";

interface TracingCharacterGridProps {
  strokes: string[];
  gridType: GridType;
  highlightStroke?: number; // Made optional for tracing-only mode
  isTracing?: boolean;
}

const GridComponents = {
  "tian-zi-ge": TianZiGe,
  "mi-zi-ge": MiZiGe,
  "hui-gong-ge": HuiGongGe,
};

export function TracingCharacterGrid({ strokes, gridType, highlightStroke = -1, isTracing = false }: TracingCharacterGridProps) {
  const GridPattern = GridComponents[gridType];
  const viewBoxSize = 1024;
  const yOffset = -900; // Adjustment to center the character vertically

  return (
    <div className="flex flex-col items-center">
      <div className="h-6" /> {/* Placeholder for pinyin */}
      <div className={cn(
          "relative w-full aspect-square border-2 border-muted-foreground/50 bg-background"
        )}>
        <GridPattern className="absolute inset-0 w-full h-full" />
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
        >
          <g transform={`scale(1, -1) translate(0, ${yOffset})`}>
            {isTracing ? (
              // Mode 1: Render the full character for tracing
              <path
                d={strokes.join(' ')}
                fill="hsl(var(--muted-foreground) / 0.15)"
                className="tracing-char"
              />
            ) : (
              // Mode 2: Render stroke-by-stroke animation
              <>
                {/* Base character in light grey */}
                {strokes.map((stroke, i) => (
                  <path
                    key={`base-${i}`}
                    d={stroke}
                    fill="hsl(var(--muted-foreground) / 0.15)"
                  />
                ))}
                {/* Strokes up to the highlighted one */}
                {strokes.slice(0, highlightStroke).map((stroke, i) => (
                  <path
                    key={`done-${i}`}
                    d={stroke}
                    fill="hsl(var(--foreground))"
                  />
                ))}
                {/* Highlighted stroke */}
                {strokes[highlightStroke] && (
                  <path
                    d={strokes[highlightStroke]}
                    fill="hsl(var(--tracing-color))"
                  />
                )}
              </>
            )}
          </g>
        </svg>
      </div>
       <div className="h-6 w-full" /> {/* Placeholder for details */}
    </div>
  );
}
