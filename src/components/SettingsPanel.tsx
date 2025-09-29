"use client";

import type { Settings } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";

interface SettingsPanelProps {
  settings: Settings;
  setSettings: (settings: Settings) => void;
}

export function SettingsPanel({ settings, setSettings }: SettingsPanelProps) {
  return (
    <Card className="w-full no-print">
      <CardHeader>
        <CardTitle>练字帖设置</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="name">姓名</Label>
          <Input
            id="name"
            placeholder="输入汉字姓名"
            value={settings.name}
            onChange={(e) => setSettings({ ...settings, name: e.target.value.trim() })}
          />
        </div>

        <div className="space-y-2">
          <Label>每行格子数 ({settings.gridCount})</Label>
          <Slider
            min={4}
            max={10}
            step={1}
            value={[settings.gridCount]}
            onValueChange={([value]) => setSettings({ ...settings, gridCount: value })}
          />
        </div>

        <div className="space-y-2">
          <Label>描字行数 ({settings.tracingRows})</Label>
          <Slider
            min={0}
            max={5}
            step={1}
            value={[settings.tracingRows]}
            onValueChange={([value]) => setSettings({ ...settings, tracingRows: value })}
          />
        </div>

        <div className="space-y-2">
          <Label>格子类型</Label>
          <RadioGroup
            value={settings.gridType}
            onValueChange={(value) => setSettings({ ...settings, gridType: value as any })}
            className="flex space-x-4"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="tian-zi-ge" id="tian-zi-ge" />
              <Label htmlFor="tian-zi-ge">田字格</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="mi-zi-ge" id="mi-zi-ge" />
              <Label htmlFor="mi-zi-ge">米字格</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="hui-gong-ge" id="hui-gong-ge" />
              <Label htmlFor="hui-gong-ge">回宫格</Label>
            </div>
          </RadioGroup>
        </div>

        <div className="flex items-center justify-between">
          <Label htmlFor="show-pinyin">显示拼音</Label>
          <Switch
            id="show-pinyin"
            checked={settings.showPinyin}
            onCheckedChange={(checked) => setSettings({ ...settings, showPinyin: checked })}
          />
        </div>
      </CardContent>
    </Card>
  );
}
