import React, { useEffect, useState } from 'react';
import {
  X,
  Clock,
  TrendingUp,
  UserCheck,
  CheckCircle,
  Download,
  Share2,
  Zap,
  ShieldPlus,
  ExternalLink,
  MapPin,
  Camera,
  Tag,
  Timer,
  AlertTriangle,
  Users,
  Briefcase,
  Shield,
  UserX,
  CameraOff,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import type { RecentAlert } from '../../types/dashboard.types';

interface AlertDetailModalProps {
  alert: (RecentAlert & {
    duration?: string;
    stationName?: string;
    platformNo?: string;
    zoneName?: string;
    detectedObjects?: string[];
  }) | null;
  isOpen: boolean;
  onClose: () => void;
  onAcknowledge: (id: string) => void;
  onAssignOfficer: (id: string) => void;
  onEscalate: (id: string) => void;
  onResolve: (id: string) => void;
  onViewDossier: (alert: any) => void;
  onDownloadSnapshot: (id: string) => void;
}

const getSeverityConfig = (severity: string) => {
  switch (severity) {
    case 'Critical':
      return { dot: 'bg-red-500', badge: 'bg-red-50 text-red-700 border-red-200', label: 'Critical' };
    case 'High':
      return { dot: 'bg-orange-500', badge: 'bg-orange-50 text-orange-700 border-orange-200', label: 'High' };
    case 'Medium':
      return { dot: 'bg-amber-500', badge: 'bg-amber-50 text-amber-700 border-amber-200', label: 'Medium' };
    default:
      return { dot: 'bg-blue-400', badge: 'bg-blue-50 text-blue-700 border-blue-200', label: 'Low' };
  }
};

const getStatusConfig = (status: string) => {
  switch (status) {
    case 'Active':
      return { badge: 'bg-red-50 text-red-700 border-red-200', dot: 'bg-red-500' };
    case 'Investigating':
      return { badge: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' };
    case 'Resolved':
      return { badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' };
    default:
      return { badge: 'bg-slate-50 text-slate-700 border-slate-200', dot: 'bg-slate-400' };
  }
};

const getCategoryConfig = (category: string) => {
  const norm = (category || '').toLowerCase();
  if (norm.includes('overcrowding') || norm.includes('surge'))
    return { icon: Users, color: 'text-amber-600', bg: 'bg-amber-50 border-amber-200', label: 'Overcrowding' };
  if (norm.includes('bag') || norm.includes('object') || norm.includes('abandoned'))
    return { icon: Briefcase, color: 'text-rose-600', bg: 'bg-rose-50 border-rose-200', label: 'Abandoned Bag' };
  if (norm.includes('restricted') || norm.includes('intrusion') || norm.includes('unauthorized') || norm.includes('access'))
    return { icon: Shield, color: 'text-blue-600', bg: 'bg-blue-50 border-blue-200', label: 'Restricted Area' };
  if (norm.includes('loitering') || norm.includes('suspicious'))
    return { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50 border-amber-200', label: 'Loitering' };
  if (norm.includes('missing') || norm.includes('staff'))
    return { icon: UserX, color: 'text-purple-600', bg: 'bg-purple-50 border-purple-200', label: 'Staff Missing' };
  return { icon: CameraOff, color: 'text-slate-600', bg: 'bg-slate-100 border-slate-200', label: 'Camera Offline' };
};

export const AlertDetailModal: React.FC<AlertDetailModalProps> = ({
  alert,
  isOpen,
  onClose,
  onAcknowledge,
  onAssignOfficer,
  onEscalate,
  onResolve,
  onViewDossier,
  onDownloadSnapshot,
}) => {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!alert || !isOpen) return;
    
    const alertTime = new Date(alert.timestamp).getTime();
    const calculateElapsed = () => Math.floor((Date.now() - alertTime) / 1000);
    
    setElapsedSeconds(calculateElapsed() >= 0 ? calculateElapsed() : 0);
    const interval = setInterval(() => setElapsedSeconds(calculateElapsed() >= 0 ? calculateElapsed() : 0), 1000);
    return () => clearInterval(interval);
  }, [alert, isOpen]);

  // Lock body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const formatElapsed = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}m ${String(sec).padStart(2, '0')}s`;
  };

  if (!isOpen || !alert) return null;

  const objects = alert.detectedObjects || ['Human Silhouette', 'Luggage Object', 'Boundary Breach Path'];
  const stationName = alert.stationName || 'NDLS';
  const platformNo = alert.platformNo || 'Plat 1';
  const zoneName = alert.zoneName || 'North End Concourse';
  const duration = alert.duration || '04m 12s';
  const sevConfig = getSeverityConfig(alert.severity);
  const staConfig = getStatusConfig(alert.status);
  const catConfig = getCategoryConfig(alert.category || alert.event);
  const CatIcon = catConfig.icon;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />

      {/* Modal */}
      <div
        className="relative bg-white rounded-3xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
        style={{ fontFamily: "'Aptos', 'Aptos Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }}
      >
        {/* ── Header ── */}
        <div className="flex items-start justify-between px-8 py-6 border-b border-slate-100 bg-slate-50/70 shrink-0">
          <div className="flex items-start gap-4">
            {/* Category icon badge */}
            <div className={cn('w-12 h-12 rounded-2xl flex items-center justify-center border shrink-0', catConfig.bg)}>
              <CatIcon className={cn('w-6 h-6', catConfig.color)} />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="font-mono text-sm font-bold text-slate-400">#{alert.alertCode}</span>
                <span className={cn('inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border', sevConfig.badge)}>
                  <span className={cn('w-1.5 h-1.5 rounded-full', sevConfig.dot)} />
                  {alert.severity}
                </span>
                <span className={cn('inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border', staConfig.badge)}>
                  <span className={cn('w-1.5 h-1.5 rounded-full animate-pulse', staConfig.dot)} />
                  {alert.status}
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 mt-1.5 leading-snug">{alert.event}</h2>
              <p className="text-sm text-slate-500 mt-0.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                {alert.location} &middot; {stationName} &middot; {platformNo}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl border border-slate-200 bg-white flex items-center justify-center text-slate-400 hover:text-slate-700 hover:border-slate-300 transition cursor-pointer shrink-0"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* ── Body ── */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-0 divide-y md:divide-y-0 md:divide-x divide-slate-100">

            {/* Left col — CCTV preview + telemetry */}
            <div className="md:col-span-3 p-8 space-y-6">

              {/* CCTV Viewfinder */}
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Live CCTV Feed Preview</h3>
                <div className="relative aspect-video bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-lg group">
                  <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:6px_6px]" />
                  {/* Live badge */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/70 backdrop-blur-sm px-2.5 py-1 rounded-lg">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-[9px] font-mono text-white font-semibold tracking-wider">LIVE · {alert.cameraCode}</span>
                  </div>
                  <div className="absolute top-3 right-3 bg-black/70 backdrop-blur-sm px-2.5 py-1 rounded-lg">
                    <span className="text-[9px] font-mono text-white/60">FPS: 30 · QHD</span>
                  </div>
                  {/* Bounding box */}
                  <div className="absolute inset-x-12 inset-y-10 border-2 border-rose-500 rounded-lg bg-rose-500/5">
                    <span className="absolute -top-5 left-0 bg-rose-600 text-white font-mono text-[9px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wide">
                      {alert.category} · {alert.confidence}%
                    </span>
                  </div>
                  {/* Hover: capture */}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center justify-center">
                    <button
                      onClick={() => onDownloadSnapshot(alert.id)}
                      className="flex items-center gap-2 px-4 py-2.5 bg-white rounded-xl text-sm font-semibold text-slate-800 shadow-lg hover:bg-slate-50 transition cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-blue-600" />
                      Capture Frame
                    </button>
                  </div>
                  {/* Timestamp */}
                  <div className="absolute bottom-3 right-3 bg-black/70 px-2 py-0.5 rounded text-[9px] font-mono text-slate-300">
                    {alert.timestamp}
                  </div>
                </div>
              </div>

              {/* Response metrics */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                    <Timer className="w-5 h-5 text-slate-600" />
                  </div>
                  <div>
                    <span className="block text-xs text-slate-400 font-semibold uppercase tracking-wider">RPF Dispatch Timer</span>
                    <span className="font-mono text-lg font-bold text-slate-800">{formatElapsed(elapsedSeconds)}</span>
                  </div>
                </div>
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                    <TrendingUp className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <span className="block text-xs text-slate-400 font-semibold uppercase tracking-wider">AI Confidence</span>
                    <span className="font-mono text-lg font-bold text-emerald-600">{alert.confidence}%</span>
                  </div>
                </div>
              </div>

              {/* Detected entities */}
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Detected Entities & Labels</h3>
                <div className="flex flex-wrap gap-2">
                  {objects.map((obj, i) => (
                    <span key={i} className="inline-flex items-center gap-1.5 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-xl text-sm text-slate-600 font-medium">
                      <Tag className="w-3.5 h-3.5 text-slate-400" />
                      {obj}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right col — telemetry details + actions */}
            <div className="md:col-span-2 p-8 space-y-6 bg-slate-50/40">

              {/* Telemetry grid */}
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Incident Telemetry</h3>
                <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden">
                  {[
                    { label: 'Location', value: alert.location, icon: MapPin },
                    { label: 'Station & Platform', value: `${stationName} · ${platformNo}`, icon: MapPin },
                    { label: 'CCTV Camera', value: alert.cameraName, icon: Camera },
                    { label: 'Detection Area', value: zoneName, icon: MapPin },
                    { label: 'Alert ID & Type', value: `${alert.alertCode} (${alert.category})`, icon: AlertTriangle, mono: true },
                    { label: 'Detection Duration', value: duration, icon: Timer },
                  ].map((row, i, arr) => (
                    <div key={i} className={cn('px-4 py-3 flex items-start gap-3', i < arr.length - 1 && 'border-b border-slate-100')}>
                      <row.icon className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <span className="block text-xs text-slate-400 font-semibold">{row.label}</span>
                        <span className={cn('text-sm font-semibold text-slate-800 truncate block', row.mono && 'font-mono')}>{row.value}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Assigned officer */}
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">RPF Assignment</h3>
                <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                      <UserCheck className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="min-w-0">
                      <span className="block text-xs text-slate-400 font-semibold">Assigned Officer</span>
                      <span className="text-sm font-bold text-slate-800 truncate block">
                        {alert.assignedOfficer || 'Pending Dispatch'}
                      </span>
                    </div>
                  </div>
                  {!alert.assignedOfficer && alert.status !== 'Resolved' && (
                    <button
                      onClick={() => onAssignOfficer(alert.id)}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm transition cursor-pointer shrink-0"
                    >
                      Dispatch
                    </button>
                  )}
                </div>
              </div>

              {/* Action buttons */}
              {alert.status !== 'Resolved' && (
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Quick Actions</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => onAcknowledge(alert.id)}
                      disabled={alert.status === 'Investigating'}
                      className={cn(
                        'flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold border transition cursor-pointer',
                        alert.status === 'Investigating'
                          ? 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      )}
                    >
                      <Zap className="w-4 h-4 text-blue-500" />
                      Acknowledge
                    </button>
                    <button
                      onClick={() => onEscalate(alert.id)}
                      disabled={alert.severity === 'Critical'}
                      className={cn(
                        'flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold border transition cursor-pointer',
                        alert.severity === 'Critical'
                          ? 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed'
                          : 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100/80'
                      )}
                    >
                      <ShieldPlus className="w-4 h-4 text-red-500" />
                      Escalate
                    </button>
                  </div>
                  <button
                    onClick={() => onResolve(alert.id)}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold shadow-sm transition cursor-pointer"
                  >
                    <CheckCircle className="w-4.5 h-4.5" />
                    Mark Resolved & Close Case
                  </button>
                </div>
              )}

              {alert.status === 'Resolved' && (
                <div className="flex items-center justify-center gap-2 py-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 font-semibold text-sm">
                  <CheckCircle className="w-4.5 h-4.5 text-emerald-600" />
                  Case Resolved & Filed in SOC Log
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Footer ── */}
        <div className="px-8 py-4 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => onDownloadSnapshot(alert.id)}
              className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 font-medium transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download Media
            </button>
            <span className="text-slate-200">|</span>
            <button
              onClick={() => { onViewDossier(alert); onClose(); }}
              className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 font-medium transition cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              Share RPF Report
            </button>
          </div>
          <button
            onClick={() => { onViewDossier(alert); onClose(); }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 transition cursor-pointer"
          >
            Full Dossier
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
