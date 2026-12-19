import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  Sparkles,
  ShieldAlert,
  Users,
  Briefcase,
  ScanFace,
  Volume2,
  Plane,
  Camera,
  Layers,
  Save,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface FeatureItem {
  id: string;
  name: string;
  category: 'Computer Vision' | 'Security AI' | 'Automation' | 'Audio/IoT';
  description: string;
  enabled: boolean;
  tag: 'Core' | 'Neural 2.0' | 'Beta' | 'Edge Model';
  icon: React.ElementType;
}

export const FeaturesSettings: React.FC = () => {
  const [features, setFeatures] = useState<FeatureItem[]>([
    {
      id: 'crowd_heatmap',
      name: 'YOLOv8 Crowd Density & Spatial Heatmap',
      category: 'Computer Vision',
      description: 'Continuous passenger headcount aggregation, pedestrian flow vectors, and congestion bottleneck prediction.',
      enabled: true,
      tag: 'Core',
      icon: Users,
    },
    {
      id: 'baggage_detector',
      name: 'Unattended Baggage & Abandoned Object AI',
      category: 'Computer Vision',
      description: 'Automatic stationary item temporal tracking with adjustable 180s timeout alarms.',
      enabled: true,
      tag: 'Core',
      icon: Briefcase,
    },
    {
      id: 'perimeter_incursion',
      name: 'Track Trespassing & Virtual Tripwire Incursion',
      category: 'Security AI',
      description: 'Polygon-defined geofences triggering instant Tier-1 alarms on track beds and signal boxes.',
      enabled: true,
      tag: 'Core',
      icon: ShieldAlert,
    },
    {
      id: 'face_watchlist',
      name: 'Facial Recognition & Central Criminal Watchlist',
      category: 'Security AI',
      description: 'Automated 1:N biometric similarity matching against regional RPF & Interpol wanted registries.',
      enabled: true,
      tag: 'Neural 2.0',
      icon: ScanFace,
    },
    {
      id: 'multi_cam_reid',
      name: 'Cross-Camera Person Re-Identification (ReID)',
      category: 'Computer Vision',
      description: 'Maintains target track continuity across disjoint camera fields of view without identity loss.',
      enabled: true,
      tag: 'Neural 2.0',
      icon: Camera,
    },
    {
      id: 'audio_anomaly',
      name: 'Acoustic Panic & Gunshot Anomaly Audio Classifier',
      category: 'Audio/IoT',
      description: 'Analyzes station ambient microphone feeds for sudden decibel spikes, screaming, and glass breakage.',
      enabled: false,
      tag: 'Beta',
      icon: Volume2,
    },
    {
      id: 'drone_dispatch',
      name: 'Automated RPF Autonomous Drone Patrol Dispatch',
      category: 'Automation',
      description: 'Automatically dispatches yard-docked tethered drones on perimeter breach events for aerial verification.',
      enabled: false,
      tag: 'Beta',
      icon: Plane,
    },
    {
      id: 'ocr_coach',
      name: 'Coach & Freight Number Optical Character Recognition',
      category: 'Automation',
      description: 'Extracts 6-digit rolling stock serial identifiers at 45 km/h train entry speeds.',
      enabled: true,
      tag: 'Edge Model',
      icon: Layers,
    },
  ]);

  const toggleFeature = (id: string) => {
    setFeatures(prev =>
      prev.map(f => {
        if (f.id === id) {
          const nextState = !f.enabled;
          toast.success(`${f.name} is now ${nextState ? 'ENABLED' : 'DISABLED'}`);
          return { ...f, enabled: nextState };
        }
        return f;
      })
    );
  };

  const handleSaveAll = () => {
    toast.success('All AI Feature preferences committed to Edge Inference Engine');
  };

  return (
    <div className="space-y-8">
      <Card className="p-6 sm:p-8 border-slate-200 shadow-2xs bg-white">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shrink-0">
              <Sparkles className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">AI Modules & Feature Toggles</h2>
                <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold text-xs py-1 px-2.5">
                  8 Modules Active
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Enable or disable deep learning vision models and edge inference pipelines in real-time.
              </p>
            </div>
          </div>

          <Button
            size="sm"
            onClick={handleSaveAll}
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs h-9 px-4 shrink-0"
          >
            <Save className="w-3.5 h-3.5 mr-1.5" />
            Apply Changes
          </Button>
        </div>
      </Card>

      {/* FEATURE TILES */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {features.map(f => {
          const Icon = f.icon;
          return (
            <Card
              key={f.id}
              className={`p-6 rounded-2xl border transition-all ${
                f.enabled
                  ? 'border-blue-200 bg-white shadow-2xs hover:shadow-xs'
                  : 'border-slate-200 bg-slate-50/70 opacity-80'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      f.enabled
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-bold text-slate-900">{f.name}</h4>
                      <Badge
                        variant="outline"
                        className={`text-[10px] font-semibold ${
                          f.tag === 'Core'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : f.tag === 'Neural 2.0'
                            ? 'bg-purple-50 text-purple-700 border-purple-200'
                            : f.tag === 'Beta'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}
                      >
                        {f.tag}
                      </Badge>
                    </div>
                    <span className="text-[11px] font-medium text-slate-400 block mt-0.5">
                      Category: {f.category}
                    </span>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                      {f.description}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 pt-1">
                  <Switch
                    checked={f.enabled}
                    onCheckedChange={() => toggleFeature(f.id)}
                    aria-label={`Toggle ${f.name}`}
                  />
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
