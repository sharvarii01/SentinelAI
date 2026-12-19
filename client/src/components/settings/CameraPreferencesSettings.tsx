import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  Video,
  Monitor,
  Save,
  Layers,
  Tv,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const CameraPreferencesSettings: React.FC = () => {
  const [resolution, setResolution] = useState('1080p');
  const [bboxStyle, setBboxStyle] = useState('cyber');
  const [showHeadcountOSD, setShowHeadcountOSD] = useState(true);
  const [showFpsOSD, setShowFpsOSD] = useState(true);
  const [nightVisionAI, setNightVisionAI] = useState(true);
  const [autoPtzTrack, setAutoPtzTrack] = useState(true);

  const [isSaving, setIsSaving] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast.success('Camera stream preferences dispatched to SOC video decoders');
    }, 500);
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <Card className="p-6 sm:p-8 border-slate-200 shadow-2xs bg-white">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-cyan-50 border border-cyan-200 flex items-center justify-center text-cyan-700 shrink-0">
              <Video className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Camera Stream & OSD Preferences</h2>
                <Badge variant="outline" className="bg-cyan-50 text-cyan-700 border-cyan-200 font-semibold text-xs py-1 px-2.5">
                  88 Active Feeds
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Configure RTSP decode protocols, AI bounding box rendering, and On-Screen Display (OSD) overlays.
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
            {isSaving ? 'Saving...' : 'Save Camera Settings'}
          </Button>
        </div>
      </Card>

      {/* RESOLUTION & BUFFER */}
      <Card className="p-6 sm:p-8 border-slate-200 shadow-2xs bg-white space-y-8">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <Monitor className="w-4 h-4 text-blue-600" />
            Decoding Quality & Transmission Buffer
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Optimize between crystal-clear pixel fidelity and sub-second control room response speed.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* RESOLUTION CHOICES */}
          <div
            onClick={() => setResolution('4k')}
            className={`p-4 rounded-xl border cursor-pointer transition-all ${
              resolution === '4k'
                ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-600/20'
                : 'border-slate-200 hover:border-slate-300 bg-white'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">4K Ultra HD</span>
              {resolution === '4k' && <Badge className="bg-blue-600 text-[10px]">Selected</Badge>}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">3840 × 2160 @ 30 FPS</p>
            <p className="text-[10px] text-slate-400 mt-2">Best for facial recognition & forensic zoom</p>
          </div>

          <div
            onClick={() => setResolution('1080p')}
            className={`p-4 rounded-xl border cursor-pointer transition-all ${
              resolution === '1080p'
                ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-600/20'
                : 'border-slate-200 hover:border-slate-300 bg-white'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">1080p FHD (Recommended)</span>
              {resolution === '1080p' && <Badge className="bg-blue-600 text-[10px]">Selected</Badge>}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">1920 × 1080 @ 60 FPS</p>
            <p className="text-[10px] text-slate-400 mt-2">Optimal balance of network load & clarity</p>
          </div>

          <div
            onClick={() => setResolution('720p')}
            className={`p-4 rounded-xl border cursor-pointer transition-all ${
              resolution === '720p'
                ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-600/20'
                : 'border-slate-200 hover:border-slate-300 bg-white'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">720p Low Bandwidth</span>
              {resolution === '720p' && <Badge className="bg-blue-600 text-[10px]">Selected</Badge>}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">1280 × 720 @ 30 FPS</p>
            <p className="text-[10px] text-slate-400 mt-2">Preserves bandwidth during network throttling</p>
          </div>
        </div>

        {/* BOUNDING BOX STYLE */}
        <div className="border-t border-slate-100 pt-6">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
            <Layers className="w-4 h-4 text-blue-600" />
            AI Bounding Box & Target Visualization HUD
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: 'cyber', name: 'Cyber Neon High-Vis', desc: 'Glowing translucent outline with confidence tag' },
              { id: 'solid', name: 'Crisp Solid Borders', desc: 'High-contrast 2px solid boundary line' },
              { id: 'minimal', name: 'Minimalist Target Point', desc: 'Subtle corner brackets with person ID' },
            ].map(style => (
              <div
                key={style.id}
                onClick={() => setBboxStyle(style.id)}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                  bboxStyle === style.id
                    ? 'border-blue-600 bg-blue-50/40 ring-1 ring-blue-600/20'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">{style.name}</span>
                  {bboxStyle === style.id && <span className="w-2 h-2 rounded-full bg-blue-600" />}
                </div>
                <p className="text-[11px] text-slate-500 mt-1">{style.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* OSD OVERLAY TOGGLES */}
        <div className="border-t border-slate-100 pt-6">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
            <Tv className="w-4 h-4 text-blue-600" />
            On-Screen Display (OSD) Telemetry Overlays
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-white">
              <div>
                <h4 className="text-xs font-bold text-slate-800">Live Zone Headcount Badge</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">Displays real-time passenger counter on top right corner</p>
              </div>
              <Switch checked={showHeadcountOSD} onCheckedChange={setShowHeadcountOSD} />
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-white">
              <div>
                <h4 className="text-xs font-bold text-slate-800">Stream FPS & Bandwidth Bitrate</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">Shows encoder bitrate (e.g. 4.2 Mbps) and frame latency</p>
              </div>
              <Switch checked={showFpsOSD} onCheckedChange={setShowFpsOSD} />
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-white">
              <div>
                <h4 className="text-xs font-bold text-slate-800">Neural Low-Light IR Enhancement</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">AI enhances night-time contrast in track yards and underpasses</p>
              </div>
              <Switch checked={nightVisionAI} onCheckedChange={setNightVisionAI} />
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-white">
              <div>
                <h4 className="text-xs font-bold text-slate-800">Automated PTZ Lock & Track</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">Motorized PTZ cameras track suspicious individuals autonomously</p>
              </div>
              <Switch checked={autoPtzTrack} onCheckedChange={setAutoPtzTrack} />
            </div>
          </div>
        </div>
      </Card>
    </form>
  );
};
