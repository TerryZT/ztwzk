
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
  
  const renderStrokePracticeGrids = (char: string, strokes: string[], strokeCount: number, gridsPerRow: number, details: CharacterDetails) => {
    if (strokeCount === 0 || settings.tracingRows === 0) return null;
  
    // 1. Create a single, complete "practice unit" template.
    const practiceUnitTemplate: React.ReactNode[] = [];
    
    // Add stroke-by-stroke grids
    for (let i = 0; i < strokeCount; i++) {
      practiceUnitTemplate.push(
        <TracingCharacterGrid
          key={`stroke-by-stroke-${char}-${i}`}
          strokes={strokes}
          gridType={settings.gridType}
          highlightStroke={i}
        />
      );
    }

    // Determine how many rows the stroke-by-stroke unit occupies.
    const unitRowCount = Math.ceil(strokeCount / gridsPerRow);
    
    // Calculate the number of empty slots in the last row of the unit.
    const lastRowGridCount = strokeCount % gridsPerRow;
    const emptySlotsInUnit = lastRowGridCount === 0 ? 0 : gridsPerRow - lastRowGridCount;
    
    // Fill the rest of the last row of the unit with tracing grids.
    for (let i = 0; i < emptySlotsInUnit; i++) {
      practiceUnitTemplate.push(
        <TracingCharacterGrid
          key={`unit-fill-${char}-${i}`}
          strokes={strokes}
          gridType={settings.gridType}
          isTracing={true}
        />
      );
    }

    // Now, let's create the final set of grids to be rendered based on tracingRows.
    // The total number of grids should be tracingRows * gridsPerRow.
    const totalGrids = settings.tracingRows * gridsPerRow;
    const finalGrids: React.ReactNode[] = [];

    // Repeat the practice unit template until we fill the required number of grids.
    for (let i = 0; i < totalGrids; i++) {
        finalGrids.push(
            React.cloneElement(
                practiceUnitTemplate[i % practiceUnitTemplate.length] as React.ReactElement, 
                { key: `final-grid-${char}-${i}` }
            )
        );
    }

  
    // Slice all grids into rows for final rendering.
    const rows: React.ReactNode[] = [];
    for (let i = 0; i < finalGrids.length; i += gridsPerRow) {
        const rowGrids = finalGrids.slice(i, i + gridsPerRow);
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
                  const gridsPerRow = settings.gridCount;
                  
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
                        
                        <div className="grid w-full gap-2" style={{ gridTemplateColumns: `repeat(${gridsPerRow}, 1fr)` }}>
                            {Array.from({ length: settings.gridCount * settings.tracingRows }).map((_, index) => {
                                const strokeIndex = index % (strokeCount + 1);
                                return (
                                    <TracingCharacterGrid
                                        key={`${char}-trace-${index}`}
                                        strokes={strokes}
                                        gridType={settings.gridType}
                                        isTracing={strokeIndex === strokeCount}
                                        highlightStroke={strokeIndex < strokeCount ? strokeIndex : -1}
                                        showPinyin={settings.showPinyin}
                                        pinyin={details.pinyin[0]}
                                    />
                                );
                            })}
                        </div>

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
