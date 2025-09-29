"use client";

import { useState } from "react";
import { SettingsPanel } from "@/components/SettingsPanel";
import { WorksheetPreview } from "@/components/WorksheetPreview";
import type { Settings } from "@/lib/types";
import { Card } from "@/components/ui/card";

export default function Home() {
  const [settings, setSettings] = useState<Settings>({
    name: "王小明",
    gridCount: 8,
    tracingRows: 2,
    gridType: "tian-zi-ge",
    showPinyin: true,
  });

  return (
    <div className="min-h-screen bg-secondary/50 dark:bg-background text-foreground font-body">
      <header className="py-4 px-6 border-b bg-background shadow-sm sticky top-0 z-10 no-print">
        <h1 className="text-2xl font-bold font-headline">汉字练字帖生成器</h1>
        <p className="text-muted-foreground">Chinese Character Practice Worksheet Generator</p>
      </header>
      <main className="flex flex-col lg:flex-row gap-8 p-4 sm:p-6 lg:p-8">
        <div className="w-full lg:w-[380px] lg:flex-shrink-0 no-print">
            <SettingsPanel settings={settings} setSettings={setSettings} />
        </div>
        <div className="flex-1 flex justify-center items-start">
          <WorksheetPreview settings={settings} />
        </div>
      </main>
    </div>
  );
}
