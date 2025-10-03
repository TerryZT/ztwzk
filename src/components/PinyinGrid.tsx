
import { cn } from "@/lib/utils";

interface PinyinGridProps {
  pinyin?: string;
  show?: boolean;
}

export function PinyinGrid({ pinyin, show = false }: PinyinGridProps) {
  if (!show) {
    return <div className="h-6" />;
  }

  return (
    <div className="h-6 w-full relative mb-1">
      {/* Four lines for the grid */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gray-300" />
      <div className="absolute top-[33.33%] left-0 right-0 h-px bg-red-300" />
      <div className="absolute top-[66.66%] left-0 right-0 h-px bg-red-300" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gray-300" />
      
      {/* Pinyin text */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-sm text-muted-foreground bg-background px-1">
          {pinyin}
        </span>
      </div>
    </div>
  );
}
