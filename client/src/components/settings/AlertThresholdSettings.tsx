import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  SlidersHorizontal,
  Gauge,
  ShieldAlert,
  Save,
  RotateCcw,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const AlertThresholdSettings: React.FC = () => {
  const [minConfidence, setMinConfidence] = useState(85);
  const [crowdThreshold, setCrowdThreshold] = useState(80);
  const [baggageTimeout, setBaggageTimeout] = useState(180);
  const [loiteringTimeout, setLoiteringTimeout] = useState(300);
  const [multiCamVerify, setMultiCamVerify] = useState(true);
  const [autoDeduplicate, setAutoDeduplicate] = useState(true);
  const [autoSirenCritical, setAutoSirenCritical] = useState(false);

  const [isSaving, setIsSaving] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast.success('Alert threshold parameters updated in Edge AI runtime');
    }, 500);
  };

  const handleReset = () => {
    setMinConfidence(85);
    setCrowdThreshold(80);
    setBaggageTimeout(180);
    setLoiteringTimeout(300);
    setMultiCamVerify(true);
    setAutoDeduplicate(true);
    setAutoSirenCritical(false);
    toast('Thresholds restored to RDSO standard security defaults');
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <Card className="p-6 sm:p-8 border-slate-200 shadow-2xs bg-white">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shrink-0">
              <SlidersHorizontal className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Alert Sensitivity & Thresholds</h2>
                <Badge variant="outline" className="bg-rose-50 text-rose-700 border-rose-200 font-semibold text-xs py-1 px-2.5">
                  Active Ruleset v3.4
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Calibrate AI detection trigger sensitivities, duration timeouts, and automated escalation triggers.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto shrink-0 self-stretch sm:self-auto justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="text-xs font-semibold text-slate-700 shadow-2xs h-9 px-3.5"
            >
              <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
              Reset Defaults
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSaving}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs h-9 px-4"
            >
              <Save className="w-3.5 h-3.5 mr-1.5" />
              {isSaving ? 'Saving...' : 'Save Thresholds'}
            </Button>
          </div>
        </div>
      </Card>

      {/* SLIDER & NUMERIC THRESHOLDS */}
      <Card className="p-6 sm:p-8 border-slate-200 shadow-2xs bg-white space-y-8">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <Gauge className="w-4 h-4 text-blue-600" />
            Detection Sensitivity & Confidence Gates
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Fine-tune minimum certainty bounds to eliminate false positives in crowded ambient conditions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* CONFIDENCE SLIDER */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800">Minimum AI Confidence Score</label>
              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 font-mono font-bold text-xs">
                {minConfidence}%
              </Badge>
            </div>
            <p className="text-[11px] text-slate-500">
              Only alerts with prediction certainty equal to or higher than this value trigger SOC incident tickets.
            </p>
            <input
              type="range"
              min="60"
              max="98"
              step="1"
              value={minConfidence}
              onChange={e => setMinConfidence(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>60% (High Sensitivity)</span>
              <span>85% (Balanced)</span>
              <span>98% (Ultra Strict)</span>
            </div>
          </div>

          {/* CROWD CONGESTION SLIDER */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800">Platform Overcrowding Warning</label>
              <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 font-mono font-bold text-xs">
                {crowdThreshold}% Capacity
              </Badge>
            </div>
            <p className="text-[11px] text-slate-500">
              Dispatches crowd surge warnings to RPF platform commanders when density exceeds threshold.
            </p>
            <input
              type="range"
              min="50"
              max="95"
              step="5"
              value={crowdThreshold}
              onChange={e => setCrowdThreshold(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer h-2 bg-slate-200 rounded-lg"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>50%</span>
              <span>75%</span>
              <span>95% (Critical)</span>
            </div>
          </div>

          {/* BAGGAGE TIMEOUT */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800">Unattended Baggage Inactivity Timer</label>
              <Badge variant="outline" className="bg-rose-50 text-rose-700 border-rose-200 font-mono font-bold text-xs">
                {baggageTimeout} Seconds ({Math.round(baggageTimeout / 60)} min)
              </Badge>
            </div>
            <p className="text-[11px] text-slate-500">
              Duration stationary luggage remains without an identified owner before high-tier bomb squad alert.
            </p>
            <input
              type="range"
              min="60"
              max="600"
              step="30"
              value={baggageTimeout}
              onChange={e => setBaggageTimeout(Number(e.target.value))}
              className="w-full accent-rose-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>60s</span>
              <span>180s (Standard)</span>
              <span>600s</span>
            </div>
          </div>

          {/* LOITERING TIMEOUT */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800">Restricted Zone Loitering Timeout</label>
              <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200 font-mono font-bold text-xs">
                {loiteringTimeout} Seconds ({Math.round(loiteringTimeout / 60)} min)
              </Badge>
            </div>
            <p className="text-[11px] text-slate-500">
              Continuous dwell time within designated restricted perimeter bounding boxes before alert generation.
            </p>
            <input
              type="range"
              min="90"
              max="900"
              step="30"
              value={loiteringTimeout}
              onChange={e => setLoiteringTimeout(Number(e.target.value))}
              className="w-full accent-purple-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>90s</span>
              <span>300s (5 Min)</span>
              <span>900s (15 Min)</span>
            </div>
          </div>
        </div>

        {/* LOGICAL VERIFICATION TOGGLES */}
        <div className="border-t border-slate-100 pt-6">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
            <ShieldAlert className="w-4 h-4 text-blue-600" />
            Verification & Escalation Safeguards
          </h3>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-white">
              <div>
                <h4 className="text-xs font-bold text-slate-800">Multi-Camera Cross-Verification</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Requires 2 adjacent camera views to confirm a high-severity incident before triggering loud alarm.
                </p>
              </div>
              <Switch
                checked={multiCamVerify}
                onCheckedChange={setMultiCamVerify}
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-white">
              <div>
                <h4 className="text-xs font-bold text-slate-800">Temporal Deduplication Filter</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Suppresses identical duplicate alerts occurring within 60 seconds at the same station coordinate.
                </p>
              </div>
              <Switch
                checked={autoDeduplicate}
                onCheckedChange={setAutoDeduplicate}
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-white">
              <div>
                <h4 className="text-xs font-bold text-slate-800">Automated Station Siren on Tier-1 Breach</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Directly trips station audio alarms upon confirmed weapon or high-voltage transformer yard trespassing.
                </p>
              </div>
              <Switch
                checked={autoSirenCritical}
                onCheckedChange={setAutoSirenCritical}
              />
            </div>
          </div>
        </div>
      </Card>
    </form>
  );
};
