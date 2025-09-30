"use client";

import { useEffect, useState, useMemo } from "react";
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
      if (uniqueChars.length === 0) {
        setCharacterDataMap(new Map());
        return;
      }
      
      const charsToFetch: string[] = [];
      const currentMap = new Map<string, CharacterData>();

      for (const char of uniqueChars) {
        if (characterDataMap.has(char)) {
          currentMap.set(char, characterDataMap.get(char)!);
        } else {
          charsToFetch.push(char);
        }
      }
      
      // If no new characters to fetch, just update the map to remove old ones
      if (charsToFetch.length === 0) {
         setCharacterDataMap(currentMap);
         return;
      }
      
      setIsLoading(true);

      try {
        const results = await Promise.all(
            charsToFetch.map(char => getCharacterData(char))
        );

        results.forEach((data, index) => {
            currentMap.set(charsToFetch[index], data);
        });
        setCharacterDataMap(currentMap);
      } catch (error) {
          console.error("Failed to fetch character data:", error);
      } finally {
          setIsLoading(false);
      }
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
    const allStrokeGrids = [];

    // Create a full stroke-by-stroke sequence for the character
    for (let strokeIndex = 0; strokeIndex < strokeCount; strokeIndex++) {
        allStrokeGrids.push(
            (repIndex: number) => (
              <TracingCharacterGrid
                key={`rep-${repIndex}-stroke-${char}-${strokeIndex}`}
                strokes={strokes}
                gridType={settings.gridType}
                highlightStroke={strokeIndex}
              />
            )
        );
    }
    // Add one final complete character at the end of the sequence
    allStrokeGrids.push(
        (repIndex: number) => (
          <CharacterGrid
              key={`rep-${repIndex}-stroke-complete-${char}`}
              char={char}
              details={null}
              gridType={settings.gridType}
              showPinyin={false}
              isTracing={false} // Render as a complete, non-tracing character
          />
        )
    );

    const fullSequenceLength = strokeCount + 1;
    const sequencesPerRow = Math.floor(gridsPerRow / fullSequenceLength);

    if (sequencesPerRow === 0) { // Not enough space for one sequence
        return (
             <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${gridsPerRow}, minmax(0, 1fr))` }}>
                {allStrokeGrids.slice(0, gridsPerRow).map(gridFn => gridFn(0))}
             </div>
        )
    }

    const rows = [];
    let repetitions = sequencesPerRow > 0 ? Math.floor(gridsPerRow / (fullSequenceLength * sequencesPerRow)) * sequencesPerRow : 0;
    repetitions = Math.max(1, repetitions); // Ensure at least one repetition if there's space

    const totalGrids = [];
    for(let i = 0; i < repetitions; i++) {
        totalGrids.push(...allStrokeGrids.map(gridFn => gridFn(i)));
    }
    
    // Fill remaining grids in the last row
    const remainingGrids = gridsPerRow - (totalGrids.length % gridsPerRow);
    if (totalGrids.length % gridsPerRow !== 0) {
        for (let i = 0; i < remainingGrids; i++) {
            totalGrids.push(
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
    }


    for (let i = 0; i < totalGrids.length; i += gridsPerRow) {
      const rowGrids = totalGrids.slice(i, i + gridsPerRow);
      rows.push(
        <div key={`stroke-row-${char}-${i/gridsPerRow}`} className="grid gap-2" style={{ gridTemplateColumns: `repeat(${gridsPerRow}, minmax(0, 1fr))` }}>
          {rowGrids}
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
                        
                        {strokeCount > 0 && renderStrokePracticeGrids(char, strokes, strokeCount, gridsPerRow)}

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
