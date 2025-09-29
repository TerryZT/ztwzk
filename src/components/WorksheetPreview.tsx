
"use client";

import { useEffect, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { CharacterGrid } from "./CharacterGrid";
import { getCharacterDetails, getCharacterStrokeSVGs } from "@/lib/actions";
import type { Settings, CharacterDetails, StrokeSistine } from "@/lib/types";
import { Printer, Loader2 } from "lucide-react";
import { TracingCharacterGrid } from "./TracingCharacterGrid";
import { CharacterInfo } from "./CharacterInfo";

export function WorksheetPreview({ settings }: { settings: Settings }) {
  const [characterDetailsMap, setCharacterDetailsMap] = useState(new Map<string, CharacterDetails>());
  const [characterStrokesMap, setCharacterStrokesMap] = useState(new Map<string, StrokeSistine>());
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
        setCharacterStrokesMap(new Map());
        return;
      };
      
      setIsLoading(true);
      const newDetailsMap = new Map(characterDetailsMap);
      const newStrokesMap = new Map(characterStrokesMap);
      let needsUpdate = false;
      
      for (const char of uniqueChars) {
        if (!newDetailsMap.has(char)) {
          needsUpdate = true;
          const details = await getCharacterDetails(char);
          if (details) newDetailsMap.set(char, details);
        }
        if (!newStrokesMap.has(char)) {
            needsUpdate = true;
            const strokes = await getCharacterStrokeSVGs(char);
            if (strokes) newStrokesMap.set(char, strokes);
        }
      }

      if(needsUpdate) {
          setCharacterDetailsMap(new Map(newDetailsMap));
          setCharacterStrokesMap(new Map(newStrokesMap));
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
  
  const renderStrokePracticeGrids = (char: string, strokes: string[], strokeCount: number, gridsPerRow: number) => {
    const rows = [];
    let strokeIndex = 0;

    while (strokeIndex < strokeCount) {
      const rowGrids = [];
      for (let i = 0; i < gridsPerRow && strokeIndex < strokeCount; i++) {
        rowGrids.push(
          <TracingCharacterGrid
            key={`stroke-${strokeIndex}`}
            strokes={strokes}
            gridType={settings.gridType}
            highlightStroke={strokeIndex}
          />
        );
        strokeIndex++;
      }
      
      // If this is the last row of stroke practice and it's not full, fill with tracing characters
      if (strokeIndex === strokeCount && rowGrids.length < gridsPerRow) {
        const remainingGrids = gridsPerRow - rowGrids.length;
        for (let i = 0; i < remainingGrids; i++) {
          rowGrids.push(
            <CharacterGrid
              key={`tracing-fill-${i}`}
              char={char}
              details={null}
              gridType={settings.gridType}
              showPinyin={false}
              isTracing={true}
            />
          );
        }
      }

      rows.push(
        <div key={`stroke-row-${rows.length}`} className="grid gap-2" style={{ gridTemplateColumns: `repeat(${gridsPerRow}, minmax(0, 1fr))` }}>
          {rowGrids}
        </div>
      );
    }
    return rows;
  }
  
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
              {uniqueChars.map(char => {
                  const details = characterDetailsMap.get(char) || null;
                  const strokesData = characterStrokesMap.get(char);
                  const strokes = strokesData?.strokes || [];
                  const strokeCount = strokes.length;
                  const gridsPerRow = settings.gridCount;
                  
                  return (
                    <div key={char} className="space-y-2 border-b last:border-b-0 pb-4">
                        <div className="flex gap-4 items-start">
                           <CharacterGrid
                                char={char}
                                details={details}
                                gridType={settings.gridType}
                                showPinyin={settings.showPinyin}
                                isTracing={false}
                                isExample={true}
                                className="w-32 h-32 flex-shrink-0"
                            />
                            {details && <CharacterInfo details={details} strokeCount={strokeCount} />}
                        </div>
                        
                        {renderStrokePracticeGrids(char, strokes, strokeCount, gridsPerRow)}

                        {/* Full Tracing Practice Rows */}
                        {[...Array(settings.tracingRows)].map((_, rowIndex) => (
                            <div key={`tracing-row-${rowIndex}`} className="grid gap-2" style={{ gridTemplateColumns: `repeat(${gridsPerRow}, minmax(0, 1fr))` }}>
                            {[...Array(gridsPerRow)].map((__, colIndex) => (
                                <CharacterGrid
                                    key={`tracing-cell-${rowIndex}-${colIndex}`}
                                    char={char}
                                    details={null}
                                    gridType={settings.gridType}
                                    showPinyin={false}
                                    isTracing={true}
                                />
                            ))}
                            </div>
                        ))}
                    </div>
                  )
              })}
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
