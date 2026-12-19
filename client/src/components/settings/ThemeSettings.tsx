import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  Palette,
  Sun,
  Check,
  Sparkles,
  Save,
  Tv,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const ThemeSettings: React.FC = () => {
  const [themeMode, setThemeMode] = useState<'light' | 'dark' | 'cyber' | 'system'>('light');
  const [accentColor, setAccentColor] = useState('blue');
  const [uiDensity, setUiDensity] = useState<'comfortable' | 'compact'>('comfortable');
  const [highContrast, setHighContrast] = useState(false);

  const [isSaving, setIsSaving] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast.success('Visual theme preferences saved');
    }, 400);
  };

  const accents = [
    { id: 'blue', name: 'Railway Cobalt', hex: '#2563EB', bg: 'bg-blue-600' },
    { id: 'emerald', name: 'Emerald Guardian', hex: '#10B981', bg: 'bg-emerald-600' },
    { id: 'violet', name: 'Cyber Violet', hex: '#8B5CF6', bg: 'bg-purple-600' },
    { id: 'amber', name: 'High-Vis Amber', hex: '#F59E0B', bg: 'bg-amber-500' },
    { id: 'rose', name: 'Crimson Ops', hex: '#E11D48', bg: 'bg-rose-600' },
  ];

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <Card className="p-6 sm:p-8 border-slate-200 shadow-2xs bg-white">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shrink-0">
              <Palette className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Theme & Visual Experience</h2>
                <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 font-semibold text-xs py-1 px-2.5">
                  Aesthetic Engine
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Customize control room visual styling, theme contrast, and interface layout density.
              </p>
            </div>
          </div>

          <Button
            type="submit"
            size="sm"
            disabled={isSaving}
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs h-9 px-4 shrink-0"
          >
            <Save className="w-3.5 h-3.5 mr-1.5" />
            {isSaving ? 'Saving...' : 'Save Theme Settings'}
          </Button>
        </div>
      </Card>

      {/* THEME MODE SELECTOR */}
      <Card className="p-6 sm:p-8 border-slate-200 shadow-2xs bg-white space-y-8">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <Sun className="w-4 h-4 text-blue-600" />
            Display Appearance Mode
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Switch between light daylight clarity, night operations dark mode, and high-contrast matrix mode.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* LIGHT */}
          <div
            onClick={() => setThemeMode('light')}
            className={`p-4 rounded-2xl border cursor-pointer transition-all ${
              themeMode === 'light'
                ? 'border-blue-600 bg-blue-50/40 ring-2 ring-blue-600/20'
                : 'border-slate-200 hover:border-slate-300 bg-white'
            }`}
          >
            <div className="h-20 rounded-xl bg-slate-100 border border-slate-200 p-2 flex flex-col justify-between mb-3 shadow-inner">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
              </div>
              <div className="w-3/4 h-2 rounded bg-blue-500" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">Light Daylight</span>
              {themeMode === 'light' && <Check className="w-4 h-4 text-blue-600" />}
            </div>
            <p className="text-[10px] text-slate-500 mt-0.5">Crisp, clean daytime control</p>
          </div>

          {/* DARK */}
          <div
            onClick={() => setThemeMode('dark')}
            className={`p-4 rounded-2xl border cursor-pointer transition-all ${
              themeMode === 'dark'
                ? 'border-blue-600 bg-blue-50/40 ring-2 ring-blue-600/20'
                : 'border-slate-200 hover:border-slate-300 bg-white'
            }`}
          >
            <div className="h-20 rounded-xl bg-slate-900 border border-slate-800 p-2 flex flex-col justify-between mb-3 shadow-inner">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
              </div>
              <div className="w-3/4 h-2 rounded bg-blue-400" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">Dark Control Room</span>
              {themeMode === 'dark' && <Check className="w-4 h-4 text-blue-600" />}
            </div>
            <p className="text-[10px] text-slate-500 mt-0.5">Reduces night eye fatigue</p>
          </div>

          {/* CYBER SOC */}
          <div
            onClick={() => setThemeMode('cyber')}
            className={`p-4 rounded-2xl border cursor-pointer transition-all ${
              themeMode === 'cyber'
                ? 'border-blue-600 bg-blue-50/40 ring-2 ring-blue-600/20'
                : 'border-slate-200 hover:border-slate-300 bg-white'
            }`}
          >
            <div className="h-20 rounded-xl bg-slate-950 border border-cyan-900/40 p-2 flex flex-col justify-between mb-3 shadow-inner">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-500/50" />
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-500/50" />
              </div>
              <div className="w-3/4 h-2 rounded bg-cyan-400 shadow-sm" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">Cyber SOC Matrix</span>
              {themeMode === 'cyber' && <Check className="w-4 h-4 text-blue-600" />}
            </div>
            <p className="text-[10px] text-slate-500 mt-0.5">High-tech cyan contrast</p>
          </div>

          {/* SYSTEM */}
          <div
            onClick={() => setThemeMode('system')}
            className={`p-4 rounded-2xl border cursor-pointer transition-all ${
              themeMode === 'system'
                ? 'border-blue-600 bg-blue-50/40 ring-2 ring-blue-600/20'
                : 'border-slate-200 hover:border-slate-300 bg-white'
            }`}
          >
            <div className="h-20 rounded-xl bg-gradient-to-r from-slate-100 to-slate-900 border border-slate-200 p-2 flex flex-col justify-between mb-3 shadow-inner">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
              </div>
              <div className="w-3/4 h-2 rounded bg-indigo-500" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">OS System Sync</span>
              {themeMode === 'system' && <Check className="w-4 h-4 text-blue-600" />}
            </div>
            <p className="text-[10px] text-slate-500 mt-0.5">Matches Windows scheme</p>
          </div>
        </div>

        {/* ACCENT COLOR SELECTION */}
        <div className="border-t border-slate-100 pt-6">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-blue-600" />
            Brand Accent Color Palette
          </h3>

          <div className="flex flex-wrap gap-3">
            {accents.map(acc => (
              <button
                key={acc.id}
                type="button"
                onClick={() => setAccentColor(acc.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all ${
                  accentColor === acc.id
                    ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                <span className={`w-3.5 h-3.5 rounded-full ${acc.bg}`} />
                {acc.name}
              </button>
            ))}
          </div>
        </div>

        {/* UI DENSITY & ACCESSIBILITY */}
        <div className="border-t border-slate-100 pt-6">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
            <Tv className="w-4 h-4 text-blue-600" />
            Layout Density & Display Scaling
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-white">
              <div>
                <h4 className="text-xs font-bold text-slate-800">Compact High-Density View</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">Reduces padding to fit maximum video cards on multi-head wall monitors</p>
              </div>
              <Switch
                checked={uiDensity === 'compact'}
                onCheckedChange={checked => setUiDensity(checked ? 'compact' : 'comfortable')}
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-white">
              <div>
                <h4 className="text-xs font-bold text-slate-800">High-Contrast Text Mode</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">Enhances readability under direct sunlight and outdoor terminal screens</p>
              </div>
              <Switch checked={highContrast} onCheckedChange={setHighContrast} />
            </div>
          </div>
        </div>
      </Card>
    </form>
  );
};
