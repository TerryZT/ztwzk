"use client";

import { useEffect, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { CharacterGrid } from "./CharacterGrid";
import { getCharacterDetails, getCharacterStrokeSVGs } from "@/lib/actions";
import type { Settings, CharacterDetails, StrokeSistine } from "@/lib/types";
import { Printer, Loader2 } from "lucide-react";
import { CharacterInfo } from "./CharacterInfo";
import { TracingCharacterGrid } from "./TracingCharacterGrid";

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
        if (!newDetailsMap.has(char) || !newStrokesMap.has(char)) {
          needsUpdate = true;
          const details = await getCharacterDetails(char);
          const strokes = await getCharacterStrokeSVGs(char);
          if (details) newDetailsMap.set(char, details);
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
  
  const totalPracticeRows = settings.tracingRows;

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
            <div className="space-y-8">
              {uniqueChars.map(char => {
                  const details = characterDetailsMap.get(char) || null;
                  const strokesData = characterStrokesMap.get(char);
                  const strokes = strokesData?.strokes || [];
                  const medians = strokesData?.medians || [];
                  const strokeCount = strokes.length;
                  
                  // This logic determines how many stroke-by-stroke grids to show
                  const availableGrids = settings.gridCount - 1; // 1 for the example char
                  const gridsToShow = Math.min(availableGrids, strokeCount);

                  return (
                    <div key={char} className="space-y-4 border-b last:border-b-0 pb-6">
                        {/* Header & Details */}
                        <div className="flex items-center gap-4">
                           <CharacterGrid
                                char={char}
                                details={details}
                                gridType={settings.gridType}
                                showPinyin={false}
                                isTracing={false}
                                isExample={true}
                            />
                            {details && <CharacterInfo details={details} />}
                        </div>

                        {/* Stroke Practice Row */}
                        <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${settings.gridCount}, minmax(0, 1fr))` }}>
                           <CharacterGrid char={char} details={null} gridType={settings.gridType} showPinyin={false} isTracing={false} isExample={true} className="invisible" />
                            {[...Array(settings.gridCount -1)].map((_, index) => {
                                if (index < gridsToShow) {
                                    return (
                                        <TracingCharacterGrid
                                            key={index}
                                            strokes={strokes}
                                            medians={medians}
                                            gridType={settings.gridType}
                                            highlightStroke={index}
                                        />
                                    );
                                }
                                if (index >= gridsToShow && index < availableGrids) {
                                   const traceIndex = index - gridsToShow;
                                   return (
                                     <CharacterGrid
                                        key={index}
                                        char={char}
                                        details={null}
                                        gridType={settings.gridType}
                                        showPinyin={false}
                                        isTracing={true}
                                      />
                                   )
                                }
                                return <div key={index} />;
                            })}
                        </div>


                        {/* Full Tracing Practice Rows */}
                        {[...Array(totalPracticeRows)].map((_, rowIndex) => (
                            <div key={rowIndex} className="grid gap-2" style={{ gridTemplateColumns: `repeat(${settings.gridCount}, minmax(0, 1fr))` }}>
                            {[...Array(settings.gridCount)].map((__, colIndex) => (
                                <CharacterGrid
                                    key={colIndex}
                                    char={char}
                                    details={null}
                                    gridType={settings.gridType}
                                    showPinyin={false}
                                    isTracing={true}
                                />
                            ))}
                            </div>
                        ))}
                         {/* Empty Practice Row */}
                         { settings.tracingRows < 5 &&
                            <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${settings.gridCount}, minmax(0, 1fr))` }}>
                                {[...Array(settings.gridCount)].map((__, colIndex) => (
                                    <CharacterGrid
                                    key={colIndex}
                                    char={char}
                                    details={null}
                                    gridType={settings.gridType}
                                    showPinyin={false}
                                    isTracing={false}
                                    />
                                ))}
                            </div>
                        }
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