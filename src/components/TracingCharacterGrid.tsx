
"use client";

import type { GridType } from "@/lib/types";
import { TianZiGe, MiZiGe, HuiGongGe } from "./GridPatterns";
import { cn } from "@/lib/utils";

interface TracingCharacterGridProps {
  strokes: string[];
  gridType: GridType;
  highlightStroke?: number;
  isTracing?: boolean;
  isExample?: boolean;
  pinyin?: string;
  showPinyin?: boolean;
}

const GridComponents = {
  "tian-zi-ge": TianZiGe,
  "mi-zi-ge": MiZiGe,
  "hui-gong-ge": HuiGongGe,
};

export function TracingCharacterGrid({ 
  strokes, 
  gridType, 
  highlightStroke = -1, 
  isTracing = false, 
  isExample = false,
  pinyin,
  showPinyin = false,
}: TracingCharacterGridProps) {
  const GridPattern = GridComponents[gridType];
  const viewBoxSize = 1024;
  
  return (
    <div className={cn("flex flex-col items-center", isExample ? 'w-32 h-32 flex-shrink-0' : 'w-full')}>
       <div className="h-6 flex items-center justify-center text-sm text-muted-foreground">
        {!isExample && showPinyin && pinyin}
      </div>
      <div className={cn(
          "relative w-full aspect-square border-2 border-muted-foreground/50 bg-background"
        )}>
        <GridPattern className="absolute inset-0 w-full h-full" />
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
        >
          <g transform="scale(1, -1) translate(0, -900)">
            {isTracing ? (
              // Mode 1: Render the full character for tracing
              <path
                d={strokes.join(' ')}
                fill="hsl(var(--muted-foreground) / 0.15)"
                className="tracing-char"
              />
            ) : isExample ? (
              // Mode 3: Render the full character in black for the example
              <path
                d={strokes.join(' ')}
                fill="hsl(var(--foreground))"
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
    </div>
  );
}
