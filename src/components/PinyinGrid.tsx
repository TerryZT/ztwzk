
"use client";

import { cn } from "@/lib/utils";

interface PinyinGridProps {
  pinyin: string;
  show?: boolean;
}

export function PinyinGrid({ pinyin, show = false }: PinyinGridProps) {
  if (!show) {
    return <div className="h-6" />;
  }

  return (
    <div className="h-6 w-full relative">
      {/* Pinyin text is now handled in CharacterInfo to avoid PDF rendering issues */}
      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center">
        <span className="text-sm text-muted-foreground">
          {/* Pinyin text removed from here */}
        </span>
      </div>

      {/* Four lines for the grid */}
      <div className="absolute top-1 left-0 right-0 h-px bg-gray-300" />
      <div className="absolute top-[calc(0.25rem_+_33.33%)] left-0 right-0 h-px bg-red-300" />
      <div className="absolute top-[calc(0.25rem_+_66.66%)] left-0 right-0 h-px bg-red-300" />
      <div className="absolute bottom-1 left-0 right-0 h-px bg-gray-300" />
      
    </div>
  );
}
