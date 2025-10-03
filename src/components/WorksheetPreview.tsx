
"use client";

import React, { useEffect, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { getCharacterData } from "@/lib/actions";
import type { Settings, CharacterDetails, StrokeSistine } from "@/lib/types";
import { Printer, Loader2, Download } from "lucide-react";
import { TracingCharacterGrid } from "./TracingCharacterGrid";
import { CharacterInfo } from "./CharacterInfo";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";


type CharacterData = {
    details: CharacterDetails;
    strokesData: StrokeSistine;
}

export function WorksheetPreview({ settings }: { settings: Settings }) {
  const [characterDataMap, setCharacterDataMap] = useState(new Map<string, CharacterData>());
  const [isLoading, setIsLoading] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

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

  const handleDownloadPdf = async () => {
    const element = document.getElementById('printable-area');
    if (!element) return;

    setIsDownloading(true);
    
    // Temporarily remove box-shadow for capture
    const originalShadow = element.style.boxShadow;
    element.style.boxShadow = 'none';

    try {
        const canvas = await html2canvas(element, {
            scale: 2, // Increase resolution
            useCORS: true, 
        });

        const imgData = canvas.toDataURL('image/png');
        
        // A4 dimensions in points: 595.28 x 841.89
        const pdf = new jsPDF({
            orientation: 'p',
            unit: 'pt',
            format: 'a4'
        });

        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const canvasWidth = canvas.width;
        const canvasHeight = canvas.height;
        const canvasAspectRatio = canvasWidth / canvasHeight;
        const pdfAspectRatio = pdfWidth / pdfHeight;

        let finalWidth, finalHeight;
        if (canvasAspectRatio > pdfAspectRatio) {
            finalWidth = pdfWidth;
            finalHeight = pdfWidth / canvasAspectRatio;
        } else {
            finalHeight = pdfHeight;
            finalWidth = pdfHeight * canvasAspectRatio;
        }

        const x = (pdfWidth - finalWidth) / 2;
        const y = (pdfHeight - finalHeight) / 2;
        
        pdf.addImage(imgData, 'PNG', x, y, finalWidth, finalHeight);
        pdf.save('worksheet.pdf');

    } catch (error) {
        console.error("Error generating PDF:", error);
    } finally {
       // Restore box-shadow
       element.style.boxShadow = originalShadow;
       setIsDownloading(false);
    }
  };
  
  const renderPracticeGrids = (char: string, strokes: string[], details: CharacterDetails) => {
    const strokeCount = strokes.length;
    const gridsPerRow = settings.gridCount;
    const totalTracingRows = settings.tracingRows;
  
    if (strokeCount === 0) {
        // If there are no strokes, just render tracing rows
        const tracingGrids = Array.from({ length: gridsPerRow * totalTracingRows }).map((_, i) => (
             <TracingCharacterGrid
                key={`trace-only-${char}-${i}`}
                strokes={strokes}
                gridType={settings.gridType}
                isTracing={true}
                showPinyin={settings.showPinyin}
                pinyin={details.pinyin[0]}
            />
        ));
        
        const rows = [];
        for (let i = 0; i < tracingGrids.length; i += gridsPerRow) {
            rows.push(
                <div 
                    key={`trace-only-row-${char}-${i / gridsPerRow}`} 
                    className="grid w-full gap-2"
                    style={{ gridTemplateColumns: `repeat(${gridsPerRow}, 1fr)` }}
                >
                    {tracingGrids.slice(i, i + gridsPerRow)}
                </div>
            );
        }
        return rows;
    }

    const allGrids: React.ReactNode[] = [];
  
    // 1. Stroke-by-stroke practice
    for (let i = 0; i < strokeCount; i++) {
      allGrids.push(
        <TracingCharacterGrid
          key={`stroke-by-stroke-${char}-${i}`}
          strokes={strokes}
          gridType={settings.gridType}
          highlightStroke={i}
          showPinyin={settings.showPinyin}
          pinyin={details.pinyin[0]}
        />
      );
    }
  
    // 2. Fill the rest of the stroke-by-stroke rows with tracing grids
    const strokePracticeRows = Math.ceil(strokeCount / gridsPerRow);
    const totalStrokePracticeGrids = strokePracticeRows * gridsPerRow;
    const remainingGridsInStrokeSection = totalStrokePracticeGrids - strokeCount;
    
    for (let i = 0; i < remainingGridsInStrokeSection; i++) {
      allGrids.push(
        <TracingCharacterGrid
          key={`stroke-fill-${char}-${i}`}
          strokes={strokes}
          gridType={settings.gridType}
          isTracing={true}
          showPinyin={settings.showPinyin}
          pinyin={details.pinyin[0]}
        />
      );
    }

    // 3. Add the dedicated tracing rows
    const totalPureTracingGrids = gridsPerRow * totalTracingRows;
    for (let i = 0; i < totalPureTracingGrids; i++) {
        allGrids.push(
            <TracingCharacterGrid
                key={`pure-trace-${char}-${i}`}
                strokes={strokes}
                gridType={settings.gridType}
                isTracing={true}
                showPinyin={settings.showPinyin}
                pinyin={details.pinyin[0]}
            />
        );
    }
  
    // 4. Slice all grids into rows for final rendering
    const rows = [];
    for (let i = 0; i < allGrids.length; i += gridsPerRow) {
      const rowGrids = allGrids.slice(i, i + gridsPerRow);
      rows.push(
        <div 
            key={`practice-row-${char}-${i / gridsPerRow}`} 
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
    if (uniqueChars.length === 0) return true;
    return uniqueChars.every(char => characterDataMap.has(char) && characterDataMap.get(char)?.details);
  }, [uniqueChars, characterDataMap]);
  
  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-4 no-print">
        <h2 className="text-xl font-bold font-headline">预览</h2>
        <div className="flex gap-2">
           <Button onClick={handlePrint} disabled={isLoading || isDownloading || uniqueChars.length === 0}>
            {isLoading ? <Loader2 className="animate-spin" /> : <Printer />}
            {isLoading ? "加载中..." : "打印"}
          </Button>
          <Button onClick={handleDownloadPdf} disabled={isLoading || isDownloading || uniqueChars.length === 0}>
            {isDownloading ? <Loader2 className="animate-spin" /> : <Download />}
            {isDownloading ? "下载中..." : "下载PDF"}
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
                  
                  return (
                    <div key={char} className="space-y-2 border-b last:border-b-0 pb-4">
                        <div className="flex gap-4 items-start">
                           <TracingCharacterGrid
                                strokes={strokes}
                                gridType={settings.gridType}
                                isExample={true}
                            />
                            <div className="flex-1">
                                <CharacterInfo details={details} strokeCount={strokeCount} />
                            </div>
                        </div>
                        
                        {renderPracticeGrids(char, strokes, details)}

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

