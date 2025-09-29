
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
  className?: string;
}

const GridComponents = {
  "tian-zi-ge": TianZiGe,
  "mi-zi-ge": MiZiGe,
  "hui-gong-ge": HuiGongGe,
};

export function CharacterGrid({ char, details, gridType, showPinyin, isTracing, isExample = false, className }: CharacterGridProps) {
  const GridPattern = GridComponents[gridType];

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <div className={cn("text-center text-sm text-muted-foreground h-6", (isExample || !showPinyin) && "invisible")}>
        {showPinyin && details?.pinyin.join(" ")}
      </div>
      <div className={cn(
          "relative border-2 border-muted-foreground/50 bg-background",
           isExample ? "w-32 h-32" : "w-24 h-24 sm:w-28 sm:h-28"
      )}>
        <GridPattern className="absolute inset-0 w-full h-full" />
        <span
          className={cn(
            "absolute inset-0 flex items-center justify-center font-serif",
            isExample ? "text-8xl" : "text-7xl sm:text-8xl",
            isTracing ? "text-gray-300" : "",
            !isTracing && !isExample ? "text-transparent" : "",
            isExample ? "text-black" : ""
          )}
        >
          {char}
        </span>
      </div>
       <div className={cn("w-full pt-1 px-1 flex text-xs text-muted-foreground", !details && "invisible", isExample ? "h-0" : "h-6")}>
        {/* Intentionally empty for spacing */}
      </div>
    </div>
  );
}
