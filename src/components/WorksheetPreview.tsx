"use client";

import React, { useEffect, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { CharacterGrid } from "./CharacterGrid";
import { getCharacterData } from "@/lib/actions";
import type { Settings, CharacterDetails, StrokeSistine } from "@/lib/types";
import { Printer, Loader2 } from "lucide-react";
import { TracingCharacterGrid } from "./TracingCharacterGrid";
import { CharacterInfo } from "./CharacterInfo";

type CharacterData = {
    details: CharacterDetails;
    strokesData: StrokeSistine;
}

export function WorksheetPreview({ settings }: { settings: Settings }) {
  const [characterDataMap, setCharacterDataMap] = useState(new Map<string, CharacterData>());
  const [isLoading, setIsLoading] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  const uniqueChars = useMemo(() => {
    const cleanedName = settings.name.replace(/\s+/g, '');
    return [...new Set(cleanedName.split(""))];
  }, [settings.name]);

  useEffect(() => {
    const fetchDetails = async () => {
      setIsLoading(true);
      const newChars = uniqueChars.filter(char => !characterDataMap.has(char));
      
      if (newChars.length > 0) {
        try {
          const results = await Promise.all(
            newChars.map(char => getCharacterData(char))
          );
          setCharacterDataMap(prevMap => {
            const newMap = new Map(prevMap);
            results.forEach((data, index) => {
              newMap.set(newChars[index], data);
            });
            return newMap;
          });
        } catch (error) {
          console.error("Failed to fetch character data:", error);
        }
      }
      setIsLoading(false);
    };

    if (uniqueChars.length > 0) {
      fetchDetails();
    } else {
      setCharacterDataMap(new Map());
      setIsLoading(false);
    }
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
    if (strokeCount === 0 || strokeCount > gridsPerRow) {
        return null;
    }

    // Create one sequence of stroke-by-stroke practice
    const singleRowSequence = [];
    for (let strokeIndex = 0; strokeIndex < strokeCount; strokeIndex++) {
        singleRowSequence.push(
            <TracingCharacterGrid
              key={`stroke-${char}-${strokeIndex}`}
              strokes={strokes}
              gridType={settings.gridType}
              highlightStroke={strokeIndex}
            />
        );
    }

    // Fill remaining grids with tracing characters
    const remainingGrids = gridsPerRow - strokeCount;
    for (let i = 0; i < remainingGrids; i++) {
        singleRowSequence.push(
            <CharacterGrid
                key={`tracing-fill-${char}-${i}`}
                char={char}
                details={null}
                gridType={settings.gridType}
                showPinyin={false}
                isTracing={true}
            />
        );
    }

    // Determine how many times to repeat the stroke practice based on character complexity
    // More strokes = fewer repetitions
    const repeatCount = Math.max(1, 4 - Math.floor(strokeCount / 4));
    
    const rows = [];
    for (let i = 0; i < repeatCount; i++) {
        rows.push(
            <div key={`stroke-row-${char}-${i}`} className="grid gap-2" style={{ gridTemplateColumns: `repeat(${gridsPerRow}, minmax(0, 1fr))` }}>
                {singleRowSequence.map((grid, index) => React.cloneElement(grid, { key: `${grid.key}-row-${i}` }))}
            </div>
        );
    }

    return rows;
  }

  const allCharsLoaded = uniqueChars.every(char => characterDataMap.has(char) && characterDataMap.get(char)?.details);
  
  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-4 no-print">
        <h2 className="text-xl font-bold font-headline">预览</h2>
        <Button onClick={handlePrint} disabled={isLoading || isPrinting || !allCharsLoaded}>
          {isLoading ? <Loader2 className="animate-spin" /> : <Printer />}
          {isPrinting ? "准备打印..." : (isLoading ? "加载中..." : "打印或下载PDF")}
        </Button>
      </div>

      <div id="printable-area" className="printable-area">
        <div className="w-full bg-background shadow-lg rounded-md border p-4 sm:p-8 worksheet-page">
           {uniqueChars.length > 0 ? (
            <div className="space-y-4">
              {uniqueChars.map(char => {
                  const data = characterDataMap.get(char);
                  // Render a placeholder or loader if data for this char is not yet available
                  if (!data || !data.details) {
                    return (
                        <div key={`loading-${char}`} className="flex items-center justify-center h-48 border-b last:border-b-0 pb-4">
                            <Loader2 className="animate-spin text-muted-foreground" size={32} />
                        </div>
                    )
                  }
                  
                  const { details, strokesData } = data;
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
                            />
                            {details && <CharacterInfo details={details} strokeCount={strokeCount} />}
                        </div>
                        
                        {renderStrokePracticeGrids(char, strokes, strokeCount, gridsPerRow)}

                        {/* Full Tracing Practice Rows */}
                        {[...Array(settings.tracingRows)].map((_, rowIndex) => (
                            <div key={`tracing-row-${char}-${rowIndex}`} className="grid gap-2" style={{ gridTemplateColumns: `repeat(${gridsPerRow}, minmax(0, 1fr))` }}>
                            {[...Array(gridsPerRow)].map((__, colIndex) => (
                                <CharacterGrid
                                    key={`tracing-cell-${char}-${rowIndex}-${colIndex}`}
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
