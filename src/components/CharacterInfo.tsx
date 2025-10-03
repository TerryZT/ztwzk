
import type { CharacterDetails } from "@/lib/types";
import { Badge } from "./ui/badge";

interface CharacterInfoProps {
  details: CharacterDetails;
  strokeCount: number;
  showPinyin: boolean;
}

export function CharacterInfo({ details, strokeCount, showPinyin }: CharacterInfoProps) {
  return (
    <div className="flex-1 flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-lg">
        {showPinyin && (
            <div className="flex items-center gap-2">
                <span className="text-muted-foreground">拼音:</span>
                <span className="font-semibold">{details.pinyin.join(" ")}</span>
            </div>
        )}
      <div className="flex items-center gap-2">
        <span className="text-muted-foreground">部首:</span>
        <span className="font-semibold">{details.radical}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-muted-foreground">结构:</span>
        <Badge variant="outline">{details.structure}</Badge>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-muted-foreground">笔画:</span>
        <span className="font-semibold">{strokeCount}</span>
      </div>
    </div>
  );
}
