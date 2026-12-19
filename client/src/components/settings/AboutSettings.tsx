import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  ShieldCheck,
  Award,
  FileText,
  CheckCircle2,
} from 'lucide-react';

export const AboutSettings: React.FC = () => {
  return (
    <div className="space-y-8">
      {/* BRAND HERO */}
      <Card className="p-6 sm:p-8 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white border-slate-800 shadow-md relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-60 h-60 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-black text-2xl shadow-lg shrink-0">
              S
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                  SentinelAI™ Control Suite
                </h2>
                <Badge className="bg-blue-600/80 text-white border-blue-400 text-xs font-mono py-0.5 px-2.5">
                  v4.8.2-Enterprise
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-blue-200 mt-1">
                Autonomous Computer Vision & Command Intelligence System for Indian Railways
              </p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
            SentinelAI is the next-generation integrated surveillance and threat mitigation platform deployed across major Indian railway hubs. Engineered for high-throughput edge AI inference, multi-camera tracking, unattended baggage anomaly detection, and rapid RPF field mobilization.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <Badge variant="outline" className="bg-white/10 text-white border-white/20 text-xs py-1 px-2.5">
              RDSO/SPN/TC/106/2020 Compliant
            </Badge>
            <Badge variant="outline" className="bg-white/10 text-white border-white/20 text-xs py-1 px-2.5">
              ISO/IEC 27001:2022
            </Badge>
            <Badge variant="outline" className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 text-xs py-1 px-2.5">
              Make in India • GeM Registered
            </Badge>
          </div>
        </div>
      </Card>

      {/* STATUTORY & TECHNICAL CERTIFICATIONS */}
      <Card className="p-6 sm:p-8 border-slate-200 shadow-2xs bg-white space-y-8">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <Award className="w-4 h-4 text-blue-600" />
            Statutory Certifications & Security Standards
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Verified adherence to Indian Government and Ministry of Railways technical benchmarks.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900">RDSO Integrated Security Specification</h4>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Complies with RDSO/SPN/TC/106/2020 Rev 2.0 specifications for railway station CCTV video analytics.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900">CERT-In Security Cleared</h4>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Vulnerability Assessment and Penetration Testing (VAPT) certified for sovereign edge deployment.
              </p>
            </div>
          </div>
        </div>

        {/* CHANGELOG */}
        <div className="border-t border-slate-100 pt-6">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
            <FileText className="w-4 h-4 text-blue-600" />
            Release Changelog & Build History
          </h3>

          <div className="space-y-3">
            <div className="p-3.5 rounded-xl border border-blue-200 bg-blue-50/20">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">v4.8.2 (Current Build - August 2026)</span>
                <Badge className="bg-blue-600 text-[10px]">Latest</Badge>
              </div>
              <ul className="text-xs text-slate-600 mt-2 space-y-1 list-disc list-inside">
                <li>Overhauled Crowd Density Analytics with interactive platform telemetry cards.</li>
                <li>Added full-page incident dossiers with evidence logs and timeline tracking.</li>
                <li>Enhanced low-latency 4K RTSP hardware decoding pipeline.</li>
              </ul>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">v4.8.0 (July 2026)</span>
                <span className="text-[10px] text-slate-400">Stable</span>
              </div>
              <ul className="text-xs text-slate-500 mt-2 space-y-1 list-disc list-inside">
                <li>Integrated multi-camera person ReID algorithm.</li>
                <li>Added automated WhatsApp alert relay for field QRT teams.</li>
              </ul>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
