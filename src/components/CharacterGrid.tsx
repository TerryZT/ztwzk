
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
  const showInfo = details && !isExample;

  return (
    <div className="flex flex-col items-center">
      <div className={cn("text-center text-sm text-muted-foreground h-6", isExample && "invisible")}>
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
            isTracing ? "text-[hsl(var(--tracing-color))] opacity-70 tracing-char" : "",
            !isTracing && !isExample ? "text-transparent" : "",
            isExample ? "text-black" : ""
          )}
        >
          {char}
        </span>
      </div>
       <div className={cn("w-full pt-1 px-1 flex text-xs text-muted-foreground", showInfo ? "h-20" : "h-0 invisible")}>
        {showInfo && (
            <>
            <div className="flex-1 space-y-1">
                <p>结构: {details?.structure || '...'}</p>
                <p>部首: {details?.radical || '...'}</p>
            </div>
            <div className="flex-1 space-y-1">
                <p>笔画: {details?.strokes.length || '...'}</p>
                <div className="grid grid-cols-4 gap-0.5">
                    {details?.strokes.slice(0, 8).map((_, i) => (
                        <div key={i} className="w-2.5 h-2.5 bg-muted rounded-sm" />
                    ))}
                </div>
            </div>
            </>
        )}
      </div>
    </div>
  );
}
