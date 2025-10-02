
"use client";

import React, { useEffect, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { CharacterGrid } from "./CharacterGrid";
import { getCharacterData } from "@/lib/actions";
import type { Settings, CharacterDetails, StrokeSistine } from "@/lib/types";
import { Printer, Loader2 } from "lucide-react";
import { TracingCharacterGrid } from "./TracingCharacterGrid";
import { CharacterInfo } from "./CharacterInfo";
import { cn } from "@/lib/utils";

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
      const newChars = uniqueChars.filter(char => !characterDataMap.has(char));
      
      if (newChars.length > 0) {
        setIsLoading(true);
        try {
          const results = await Promise.all(
            newChars.map(char => getCharacterData(char))
          );
          setCharacterDataMap(prevMap => {
            const newMap = new Map(prevMap);
            results.forEach((data, index) => {
              if (data) { // Ensure data is not null
                newMap.set(newChars[index], data);
              }
            });
            return newMap;
          });
        } catch (error) {
            console.error("Failed to fetch character data:", error);
        } finally {
            setIsLoading(false);
        }
      }
    };

    if (uniqueChars.length > 0) {
        fetchDetails();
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
    if (strokeCount === 0) return null;

    // A "block" is one full sequence of stroke practice + fillers.
    const practiceBlock: React.ReactNode[] = [];

    // Add stroke-by-stroke grids
    for (let i = 0; i < strokeCount; i++) {
        practiceBlock.push(
            <TracingCharacterGrid
                key={`stroke-${char}-${i}`}
                strokes={strokes}
                gridType={settings.gridType}
                highlightStroke={i}
            />
        );
    }
    
    // Add filler grids to complete the last row of the block
    const remainder = practiceBlock.length % gridsPerRow;
    if (remainder > 0) {
        const fillerCount = gridsPerRow - remainder;
        for (let i = 0; i < fillerCount; i++) {
            practiceBlock.push(
                <CharacterGrid
                    key={`fill-${char}-${i}`}
                    char={char}
                    details={null}
                    gridType={settings.gridType}
                    showPinyin={false}
                    isTracing={true}
                />
            );
        }
    }
    
    const blockLength = practiceBlock.length; // Total grids in one full practice sequence (e.g. 8 for '体', 16 for '楷')
    const totalPracticeRows = 2; // Fixed to 2 repetitions of the block for now
    const totalGridsInBlock = blockLength * totalPracticeRows;

    const allGrids = [];
    for(let i=0; i<totalGridsInBlock; i++) {
        const blockIndex = i % blockLength;
        const repetition = Math.floor(i / blockLength);
        const originalElement = practiceBlock[blockIndex] as React.ReactElement;
        allGrids.push(
            React.cloneElement(originalElement, { key: `${originalElement.key}-rep-${repetition}`})
        )
    }

    const rows = [];
    for (let i = 0; i < allGrids.length; i += gridsPerRow) {
        const rowGrids = allGrids.slice(i, i + gridsPerRow);
        rows.push(
            <div key={`stroke-row-${char}-${i / gridsPerRow}`} className={cn(
              "grid gap-2",
              `grid-cols-${gridsPerRow}`
            )}>
                {rowGrids}
            </div>
        );
    }

    return rows;
  };

  const gridClass = `grid-cols-${settings.gridCount}`;

  const allCharsLoaded = useMemo(() => {
    if (uniqueChars.length === 0) return false;
    return uniqueChars.every(char => characterDataMap.has(char) && characterDataMap.get(char)?.details);
  }, [uniqueChars, characterDataMap]);
  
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
                  
                  if (!allCharsLoaded && !data) {
                    return (
                        <div key={`loading-${char}`} className="flex items-center justify-center h-48 border-b last:border-b-0 pb-4">
                            <Loader2 className="animate-spin text-muted-foreground" size={32} />
                        </div>
                    )
                  }
                  
                  const { details, strokesData } = data!;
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

                        {[...Array(settings.tracingRows)].map((_, rowIndex) => (
                            <div key={`tracing-row-${char}-${rowIndex}`} className={cn("grid w-full gap-2", gridClass)}>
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
