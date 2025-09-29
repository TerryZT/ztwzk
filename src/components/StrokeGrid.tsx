
import type { GridType } from "@/lib/types";
import { TianZiGe, MiZiGe, HuiGongGe } from "./GridPatterns";
import { cn } from "@/lib/utils";

interface StrokeGridProps {
  svgData: string;
  gridType: GridType;
  strokeNumber: number;
}

const GridComponents = {
  "tian-zi-ge": TianZiGe,
  "mi-zi-ge": MiZiGe,
  "hui-gong-ge": HuiGongGe,
};

export function StrokeGrid({ svgData, gridType, strokeNumber }: StrokeGridProps) {
  const GridPattern = GridComponents[gridType];
  const viewBoxSize = 1024;

  return (
    <div className="flex flex-col items-center">
       <div className="text-center text-sm text-muted-foreground h-6">
        {strokeNumber}
      </div>
      <div className="relative w-24 h-24 sm:w-28 sm:h-28 border-2 border-muted-foreground/50 bg-background">
        <GridPattern className="absolute inset-0 w-full h-full" />
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
        >
          <path d={svgData} fill="hsl(var(--primary))" />
        </svg>
      </div>
      <div className="h-0 w-full" /> 
    </div>
  );
}
