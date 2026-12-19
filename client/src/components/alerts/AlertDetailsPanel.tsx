import React, { useEffect, useState } from 'react';
import {
  UserCheck,
  CheckCircle,
  TrendingUp,
  Download,
  Share2,
  ExternalLink,
  Zap,
  Clock,
  ShieldPlus,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import type { RecentAlert } from '../../types/dashboard.types';

interface AlertDetailsPanelProps {
  alert: RecentAlert & {
    duration?: string;
    stationName?: string;
    platformNo?: string;
    zoneName?: string;
    detectedObjects?: string[];
  } | null;
  onAcknowledge: (id: string) => void;
  onAssignOfficer: (id: string) => void;
  onEscalate: (id: string) => void;
  onResolve: (id: string) => void;
  onViewDossier: (alert: any) => void;
  onDownloadSnapshot: (id: string) => void;
}

export const AlertDetailsPanel: React.FC<AlertDetailsPanelProps> = ({
  alert,
  onAcknowledge,
  onAssignOfficer,
  onEscalate,
  onResolve,
  onViewDossier,
  onDownloadSnapshot,
}) => {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Calculate actual dynamic response timer counting up
  useEffect(() => {
    if (!alert) return;
    
    // Set a base starting elapsed seconds based on real timestamp
    const alertTime = new Date(alert.timestamp).getTime();
    const calculateElapsed = () => Math.floor((Date.now() - alertTime) / 1000);
    
    setElapsedSeconds(calculateElapsed() >= 0 ? calculateElapsed() : 0); 
    const interval = setInterval(() => {
      setElapsedSeconds(calculateElapsed() >= 0 ? calculateElapsed() : 0);
    }, 1000);
    return () => clearInterval(interval);
  }, [alert]);

  const formatElapsed = (secCount: number) => {
    const mins = Math.floor(secCount / 60);
    const secs = secCount % 60;
    return `${mins.toString().padStart(2, '0')}m ${secs.toString().padStart(2, '0')}s`;
  };

  if (!alert) {
    return (
      <div className="bg-white border border-[#E5E7EB] rounded-[16px] p-6 shadow-2xs h-full flex flex-col items-center justify-center text-center">
        <div className="w-12 h-12 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-[#94A3B8] mb-4">
          <Clock className="w-6 h-6" />
        </div>
        <h3 className="text-xs font-bold text-[#0F172A] uppercase tracking-wider">No Alert Selected</h3>
        <p className="text-[11px] text-[#64748B] max-w-xs mt-1">
          Select an incident from the operational feed to load live CCTV feeds, spatial bounding boxes, and RPF logs.
        </p>
      </div>
    );
  }

  // Fallbacks
  const objects = alert.detectedObjects || ['Human Silhouette', 'Luggage Object', 'Boundary Breach Path'];
  const stationName = alert.stationName || 'NDLS';
  const platformNo = alert.platformNo || 'Plat 1';
  const zoneName = alert.zoneName || 'North End Concourse';
  const duration = alert.duration || '04m 12s';

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-[16px] overflow-hidden shadow-2xs h-full flex flex-col">
      {/* Panel Header */}
      <div className="p-4 border-b border-[#E5E7EB] flex items-center justify-between bg-[#F8FAFC]">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold text-[#0F172A]">#{alert.alertCode}</span>
          <span className="text-[10px] text-[#94A3B8] font-medium font-mono">LIVE PREVIEW</span>
        </div>
        <button
          onClick={() => onViewDossier(alert)}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
        >
          <span>Full Dossier</span>
          <ExternalLink className="w-3 h-3" />
        </button>
      </div>

      {/* Main Panel Content (Scrollable) */}
      <div className="p-4 flex-1 overflow-y-auto space-y-4 text-xs">
        {/* Livestream Preview Frame */}
        <div className="relative aspect-video bg-slate-950 rounded-xl overflow-hidden border border-slate-900 shadow-inner group">
          {/* Grid visual overlay */}
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:6px_6px]" />

          {/* Livestream indicator */}
          <div className="absolute top-2 left-2 flex items-center gap-1.5 bg-black/60 backdrop-blur-xs px-2 py-0.5 rounded text-[8px] font-mono text-white">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            <span>CAM FEED: {alert.cameraCode}</span>
          </div>

          <div className="absolute top-2 right-2 text-[8px] font-mono text-white/50 bg-black/60 px-2 py-0.5 rounded">
            FPS: 30 · QHD
          </div>

          {/* CSS Bounding Box Display */}
          <div className="absolute inset-x-8 inset-y-6 border-2 border-red-500 rounded bg-red-500/5">
            <span className="absolute -top-3.5 left-[-2px] bg-red-500 text-white font-mono text-[8px] px-1 py-0.5 rounded font-bold uppercase">
              {alert.category} : {alert.confidence}%
            </span>
          </div>

          {/* Fullscreen icon button on hover */}
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition duration-200 flex items-center justify-center">
            <button
              onClick={() => onDownloadSnapshot(alert.id)}
              className="px-3.5 py-2 bg-white/95 hover:bg-white text-xs font-semibold rounded-xl text-[#0F172A] shadow-md flex items-center gap-1.5 transition transform scale-95 group-hover:scale-100 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-blue-600" />
              <span>Capture Frame</span>
            </button>
          </div>
        </div>

        {/* Live Response Telemetry */}
        <div className="grid grid-cols-2 gap-3 bg-slate-50/90 border border-slate-200/80 rounded-xl p-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-500 shrink-0" />
            <div>
              <span className="block text-slate-400 text-[9px] uppercase font-bold tracking-wider">RPF Dispatch Timer</span>
              <span className="font-mono text-xs font-bold text-slate-800">{formatElapsed(elapsedSeconds)}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
            <TrendingUp className="w-4 h-4 text-emerald-600 shrink-0" />
            <div>
              <span className="block text-slate-400 text-[9px] uppercase font-bold tracking-wider">AI Conf Score</span>
              <span className="font-mono text-xs font-bold text-emerald-600">{alert.confidence}%</span>
            </div>
          </div>
        </div>

        {/* Alert Metadata Grid */}
        <div className="space-y-2">
          <h4 className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Telemetry Details</h4>
          <div className="grid grid-cols-2 gap-x-4 gap-y-3 bg-[#F8FAFC] border border-[#E5E7EB] rounded-xl p-3.5 text-[11px]">
            <div>
              <span className="text-[#64748B] block text-[10px]">Location:</span>
              <span className="font-semibold text-[#0F172A]">{alert.location}</span>
            </div>
            <div>
              <span className="text-[#64748B] block text-[10px]">Station & Plat:</span>
              <span className="font-semibold text-[#0F172A]">{stationName} &middot; {platformNo}</span>
            </div>
            <div>
              <span className="text-[#64748B] block text-[10px]">CCTV Camera:</span>
              <span className="font-semibold text-[#0F172A]">{alert.cameraName}</span>
            </div>
            <div>
              <span className="text-[#64748B] block text-[10px]">Detection Area:</span>
              <span className="font-semibold text-[#0F172A]">{zoneName}</span>
            </div>
            <div>
              <span className="text-[#64748B] block text-[10px]">Alert ID & Type:</span>
              <span className="font-mono text-[#0F172A] font-bold">{alert.alertCode} ({alert.category})</span>
            </div>
            <div>
              <span className="text-[#64748B] block text-[10px]">Detection Duration:</span>
              <span className="font-semibold text-[#0F172A]">{duration}</span>
            </div>
          </div>
        </div>

        {/* Mapped Detected Objects */}
        <div className="space-y-2">
          <h4 className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Detected Entities & Labels</h4>
          <div className="flex flex-wrap gap-1.5">
            {objects.map((obj, idx) => (
              <span
                key={idx}
                className="bg-[#F1F5F9] border border-[#E2E8F0] px-2.5 py-0.5 rounded text-[10px] text-[#334155] font-medium font-mono"
              >
                {obj}
              </span>
            ))}
          </div>
        </div>

        {/* Assigned Officer Status Card */}
        <div className="bg-[#F8FAFC] border border-[#E5E7EB] rounded-xl p-3 flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
              <UserCheck className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="block text-[#94A3B8] text-[9px] uppercase font-bold tracking-wider">Assigned RPF Officer</span>
              <span className="text-[#0F172A] font-semibold truncate block">
                {alert.assignedOfficer || 'Pending Duty Dispatch'}
              </span>
            </div>
          </div>

          {!alert.assignedOfficer && alert.status !== 'Resolved' && (
            <button
              onClick={() => onAssignOfficer(alert.id)}
              className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-bold shadow-2xs transition cursor-pointer shrink-0"
            >
              Dispatch
            </button>
          )}
        </div>
      </div>

      {/* Operational Quick Actions Footer */}
      <div className="p-4 border-t border-[#E5E7EB] bg-[#F8FAFC] space-y-3">
        {alert.status !== 'Resolved' ? (
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onAcknowledge(alert.id)}
              disabled={alert.status === 'Investigating'}
              className={cn(
                "w-full py-2 rounded-xl text-xs font-semibold shadow-2xs transition cursor-pointer flex items-center justify-center gap-1.5 border",
                alert.status === 'Investigating'
                  ? "bg-slate-50 text-[#94A3B8] border-slate-200 cursor-not-allowed"
                  : "bg-white text-[#334155] border-[#E5E7EB] hover:bg-slate-50"
              )}
            >
              <Zap className="w-3.5 h-3.5 text-blue-500" />
              <span>Acknowledge</span>
            </button>
            <button
              onClick={() => onEscalate(alert.id)}
              disabled={alert.severity === 'Critical'}
              className={cn(
                "w-full py-2 rounded-xl text-xs font-semibold shadow-2xs transition cursor-pointer flex items-center justify-center gap-1.5 border",
                alert.severity === 'Critical'
                  ? "bg-slate-50 text-[#94A3B8] border-slate-200 cursor-not-allowed"
                  : "bg-red-50 hover:bg-red-100/80 text-red-600 border-red-100"
              )}
            >
              <ShieldPlus className="w-3.5 h-3.5 text-red-500" />
              <span>Escalate Alert</span>
            </button>
          </div>
        ) : null}

        {alert.status !== 'Resolved' ? (
          <button
            onClick={() => onResolve(alert.id)}
            className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-2xs hover:shadow-xs transition cursor-pointer flex items-center justify-center gap-1.5"
          >
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Mark Resolved & Close Case</span>
          </button>
        ) : (
          <div className="text-center py-2 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-700 font-semibold text-xs flex items-center justify-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span>Case Resolved and Filed in SOC Log</span>
          </div>
        )}

        {/* Media download and report actions */}
        <div className="flex items-center justify-between border-t border-[#E5E7EB] pt-3 text-[10px] text-[#64748B]">
          <button
            onClick={() => onDownloadSnapshot(alert.id)}
            className="inline-flex items-center gap-1 hover:text-[#0F172A] cursor-pointer"
          >
            <Download className="w-3 h-3 text-[#94A3B8]" />
            <span>Download Media</span>
          </button>
          <button
            onClick={() => onViewDossier(alert)}
            className="inline-flex items-center gap-1 hover:text-[#0F172A] cursor-pointer"
          >
            <Share2 className="w-3 h-3 text-[#94A3B8]" />
            <span>Share RPF Report</span>
          </button>
        </div>
      </div>
    </div>
  );
};
