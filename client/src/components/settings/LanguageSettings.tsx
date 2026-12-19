import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  Languages,
  Globe,
  Clock,
  Check,
  Save,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const LanguageSettings: React.FC = () => {
  const [selectedLang, setSelectedLang] = useState('en');
  const [timeFormat, setTimeFormat] = useState<'24h' | '12h'>('24h');
  const [bilingualStationNames, setBilingualStationNames] = useState(true);
  const [indianNumbering, setIndianNumbering] = useState(true);

  const [isSaving, setIsSaving] = useState(false);

  const languages = [
    { code: 'en', name: 'English', native: 'English', region: 'Default Central Command' },
    { code: 'hi', name: 'Hindi', native: 'हिन्दी', region: 'Official Railnet Standard' },
    { code: 'mr', name: 'Marathi', native: 'मराठी', region: 'Central & Western Railway' },
    { code: 'bn', name: 'Bengali', native: 'বাংলা', region: 'Eastern & South Eastern' },
    { code: 'ta', name: 'Tamil', native: 'தமிழ்', region: 'Southern Railway' },
    { code: 'te', name: 'Telugu', native: 'తెలుగు', region: 'South Central Railway' },
    { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', region: 'Western Railway' },
    { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', region: 'Northern Railway Firozpur' },
  ];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast.success('Regional language & localization rules updated');
    }, 400);
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <Card className="p-6 sm:p-8 border-slate-200 shadow-2xs bg-white">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700 shrink-0">
              <Languages className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Language & Regional Localization</h2>
                <Badge variant="outline" className="bg-teal-50 text-teal-700 border-teal-200 font-semibold text-xs py-1 px-2.5">
                  8 Official Languages
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Set interface language, multi-lingual station name scripts, and railway clock formats.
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
            {isSaving ? 'Saving...' : 'Save Language Settings'}
          </Button>
        </div>
      </Card>

      {/* LANGUAGE SELECTOR */}
      <Card className="p-6 sm:p-8 border-slate-200 shadow-2xs bg-white space-y-8">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <Globe className="w-4 h-4 text-blue-600" />
            Primary Interface Language
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Choose your preferred language for dashboard metrics, alert text banners, and incident export logs.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {languages.map(lang => (
            <div
              key={lang.code}
              onClick={() => setSelectedLang(lang.code)}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                selectedLang === lang.code
                  ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-600/20'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-bold text-slate-900">{lang.native}</span>
                  <span className="text-xs text-slate-500 ml-1.5 font-medium">({lang.name})</span>
                </div>
                {selectedLang === lang.code && (
                  <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center">
                    <Check className="w-3 h-3" />
                  </div>
                )}
              </div>
              <p className="text-[10px] text-slate-400 mt-1">{lang.region}</p>
            </div>
          ))}
        </div>

        {/* TIME & SCRIPT PREFERENCES */}
        <div className="border-t border-slate-100 pt-6">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-blue-600" />
            Railway Clock & Regional Typography
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-white">
              <div>
                <h4 className="text-xs font-bold text-slate-800">24-Hour Railway Time Format</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">Displays hours from 00:00 to 23:59 IST across all sensor timestamps</p>
              </div>
              <Switch
                checked={timeFormat === '24h'}
                onCheckedChange={checked => setTimeFormat(checked ? '24h' : '12h')}
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-white">
              <div>
                <h4 className="text-xs font-bold text-slate-800">Bilingual Station Names</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">Renders English alongside native Devanagari script (e.g. NDLS / नई दिल्ली)</p>
              </div>
              <Switch
                checked={bilingualStationNames}
                onCheckedChange={setBilingualStationNames}
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-white md:col-span-2">
              <div>
                <h4 className="text-xs font-bold text-slate-800">Indian Numbering System (Lakhs / Crores)</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">Formats passenger counts as 1,50,000 instead of 150,000</p>
              </div>
              <Switch
                checked={indianNumbering}
                onCheckedChange={setIndianNumbering}
              />
            </div>
          </div>
        </div>
      </Card>
    </form>
  );
};
