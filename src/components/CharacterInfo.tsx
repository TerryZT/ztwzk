
import type { CharacterDetails } from "@/lib/types";
import { Badge } from "./ui/badge";

interface CharacterInfoProps {
  details: CharacterDetails;
}

export function CharacterInfo({ details }: CharacterInfoProps) {
  return (
    <div className="flex-1 space-y-3 pt-8 text-lg">
      <div className="flex items-center gap-4">
        <span className="text-muted-foreground w-20">拼音</span>
        <span className="font-semibold">{details.pinyin.join(" ")}</span>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-muted-foreground w-20">部首</span>
        <span className="font-semibold">{details.radical}</span>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-muted-foreground w-20">结构</span>
        <Badge variant="outline">{details.structure}</Badge>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-muted-foreground w-20">笔画数</span>
        <span className="font-semibold">{details.strokes.length}</span>
      </div>
    </div>
  );
}
