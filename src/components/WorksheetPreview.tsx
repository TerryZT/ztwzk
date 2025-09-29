"use client";

import { useEffect, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { CharacterGrid } from "./CharacterGrid";
import { getCharacterDetails } from "@/lib/actions";
import type { Settings, CharacterDetails } from "@/lib/types";
import { Printer, Loader2 } from "lucide-react";

export function WorksheetPreview({ settings }: { settings: Settings }) {
  const [characterDetailsMap, setCharacterDetailsMap] = useState(new Map<string, CharacterDetails>());
  const [isLoading, setIsLoading] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  const uniqueChars = useMemo(() => {
    const cleanedName = settings.name.replace(/\s+/g, '');
    return [...new Set(cleanedName.split(""))];
  }, [settings.name]);

  useEffect(() => {
    const fetchDetails = async () => {
      if(uniqueChars.length === 0) {
        setCharacterDetailsMap(new Map());
        return;
      };
      
      setIsLoading(true);
      const newMap = new Map(characterDetailsMap);
      let needsUpdate = false;
      
      for (const char of uniqueChars) {
        if (!newMap.has(char)) {
          needsUpdate = true;
          const details = await getCharacterDetails(char);
          newMap.set(char, details);
        }
      }

      if(needsUpdate) {
          setCharacterDetailsMap(newMap);
      }
      setIsLoading(false);
    };

    fetchDetails();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uniqueChars]);

  const handlePrint = () => {
    setIsPrinting(true);
    setTimeout(() => {
      window.print();
      setIsPrinting(false);
    }, 100);
  };
  
  const totalRows = settings.tracingRows + 1; // 1 extra row for empty practice

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-4 no-print">
        <h2 className="text-xl font-bold font-headline">预览</h2>
        <Button onClick={handlePrint} disabled={isLoading || isPrinting}>
          {isLoading ? <Loader2 className="animate-spin" /> : <Printer />}
          {isPrinting ? "准备打印..." : (isLoading ? "加载中..." : "打印或下载PDF")}
        </Button>
      </div>

      <div id="printable-area" className="printable-area">
        <div className="w-full bg-background shadow-lg rounded-md border p-4 sm:p-8 worksheet-page">
           {uniqueChars.length > 0 ? (
            <div className="space-y-4">
              {uniqueChars.map(char => (
                <div key={char} className="space-y-2">
                  {[...Array(totalRows)].map((_, rowIndex) => (
                    <div key={rowIndex} className="grid gap-2" style={{ gridTemplateColumns: `repeat(${settings.gridCount}, minmax(0, 1fr))` }}>
                      {[...Array(settings.gridCount)].map((__, colIndex) => (
                        <CharacterGrid
                          key={colIndex}
                          char={char}
                          details={characterDetailsMap.get(char) || null}
                          gridType={settings.gridType}
                          showPinyin={settings.showPinyin}
                          isTracing={rowIndex < settings.tracingRows}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-96 text-muted-foreground">
                请在左侧输入姓名以生成字帖
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
