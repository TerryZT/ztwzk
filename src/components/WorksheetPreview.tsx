
"use client";

import React, { useEffect, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { CharacterGrid } from "./CharacterGrid";
import { getCharacterData } from "@/lib/actions";
import type { Settings, CharacterDetails, StrokeSistine } from "@/lib/types";
import { Printer, Loader2, Download } from "lucide-react";
import { TracingCharacterGrid } from "./TracingCharacterGrid";
import { CharacterInfo } from "./CharacterInfo";

type CharacterData = {
    details: CharacterDetails;
    strokesData: StrokeSistine;
}

export function WorksheetPreview({ settings }: { settings: Settings }) {
  const [characterDataMap, setCharacterDataMap] = useState(new Map<string, CharacterData>());
  const [isLoading, setIsLoading] = useState(false);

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
    window.print();
  };
  
  const renderStrokePracticeGrids = (char: string, strokes: string[], strokeCount: number, gridsPerRow: number) => {
    if (strokeCount === 0 || settings.tracingRows === 0) return null;
  
    // 1. Create a "practice unit" template: a full sequence of stroke practice grids.
    const practiceUnitTemplate: React.ReactNode[] = [];
    for (let i = 0; i < strokeCount; i++) {
      practiceUnitTemplate.push(
        <TracingCharacterGrid
          key={`stroke-${char}-${i}`}
          strokes={strokes}
          gridType={settings.gridType}
          highlightStroke={i}
        />
      );
    }
  
    // 2. Fill the rest of the last row of the unit with tracing grids for completion.
    const remainingInLastRow = gridsPerRow - (strokeCount % gridsPerRow || gridsPerRow);
    for (let i = 0; i < remainingInLastRow; i++) {
      practiceUnitTemplate.push(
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
    
    // 3. Determine how many times this full unit can be repeated within the tracingRows.
    const unitRowCount = Math.ceil(strokeCount / gridsPerRow);
    const totalUnitGrids = unitRowCount * gridsPerRow;
    const availableGrids = settings.tracingRows * gridsPerRow;
    const repeatCount = Math.floor(availableGrids / totalUnitGrids);
    
    if (repeatCount === 0) {
        // Not enough space for even one full practice unit.
        // We could render nothing, or render what fits. For now, let's render nothing.
        return null;
    }
    
    // 4. Build the final list of all grids by repeating the unit template.
    const allGrids: React.ReactNode[] = [];
    for (let i = 0; i < repeatCount; i++) {
        // Clone elements to ensure unique keys for each repetition
        allGrids.push(...practiceUnitTemplate.map((grid, index) => 
            React.cloneElement(grid as React.ReactElement, { key: `rep-${i}-${index}` })
        ));
    }
  
    // 5. Slice all grids into rows for final rendering.
    const rows: React.ReactNode[] = [];
    for (let i = 0; i < allGrids.length; i += gridsPerRow) {
        const rowGrids = allGrids.slice(i, i + gridsPerRow);
        rows.push(
            <div 
                key={`stroke-row-${char}-${i / gridsPerRow}`} 
                className="grid w-full gap-2"
                style={{ gridTemplateColumns: `repeat(${gridsPerRow}, 1fr)` }}
            >
                {rowGrids}
            </div>
        );
    }
  
    return rows;
  };
  
  
  const allCharsLoaded = useMemo(() => {
    if (uniqueChars.length === 0) return false;
    return uniqueChars.every(char => characterDataMap.has(char) && characterDataMap.get(char)?.details);
  }, [uniqueChars, characterDataMap]);
  
  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-4 no-print">
        <h2 className="text-xl font-bold font-headline">预览</h2>
        <div className="flex gap-2">
           <Button onClick={handlePrint} disabled={isLoading || !allCharsLoaded}>
            {isLoading ? <Loader2 className="animate-spin" /> : <Printer />}
            {isLoading ? "加载中..." : "打印"}
          </Button>
          <Button onClick={handlePrint} disabled={isLoading || !allCharsLoaded}>
            {isLoading ? <Loader2 className="animate-spin" /> : <Download />}
            {isLoading ? "加载中..." : "下载PDF"}
          </Button>
        </div>
      </div>

      <div id="printable-area" className="printable-area">
        <div className="w-full bg-background shadow-lg rounded-md border p-4 sm:p-8 worksheet-page">
           {uniqueChars.length > 0 ? (
            <div className="space-y-4">
              {uniqueChars.map(char => {
                  const data = characterDataMap.get(char);
                  
                  if (isLoading && !data) {
                    return (
                        <div key={`loading-${char}`} className="flex items-center justify-center h-48 border-b last:border-b-0 pb-4">
                            <Loader2 className="animate-spin text-muted-foreground" size={32} />
                        </div>
                    )
                  }

                  if (!data) return null;
                  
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
