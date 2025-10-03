
import type { CharacterDetails, GridType } from "@/lib/types";
import { TianZiGe, MiZiGe, HuiGongGe } from "./GridPatterns";
import { cn } from "@/lib/utils";

interface CharacterGridProps {
  char: string;
  details: CharacterDetails | null;
  gridType: GridType;
  showPinyin: boolean;
  isTracing: boolean;
  isExample?: boolean;
}

const GridComponents = {
  "tian-zi-ge": TianZiGe,
  "mi-zi-ge": MiZiGe,
  "hui-gong-ge": HuiGongGe,
};

export function CharacterGrid({ char, details, gridType, showPinyin, isTracing, isExample = false }: CharacterGridProps) {
  const GridPattern = GridComponents[gridType];

  // This component is now ONLY for the top-left example character.
  // All other tracing grids are handled by TracingCharacterGrid.
  if (!isExample) return null;

  return (
    <div className={cn("flex flex-col items-center", isExample && 'w-32 h-32 flex-shrink-0' )}>
      <div className={cn("text-center text-sm text-muted-foreground h-6", (isExample || !showPinyin) && "invisible")}>
        {showPinyin && details?.pinyin.join(" ")}
      </div>
      <div className={cn(
          "relative border-2 border-muted-foreground/50 bg-background",
           isExample ? "w-full h-full aspect-square" : "w-full aspect-square"
      )}>
        <GridPattern className="absolute inset-0 w-full h-full" />
        <span
          className={cn(
            "absolute inset-0 flex items-center justify-center font-body",
            "text-8xl", // Always large for the example
            isTracing ? "text-gray-300 tracing-char" : "text-black"
          )}
        >
          {char}
        </span>
      </div>
    </div>
  );
}
