import React from 'react';
import {
  Users,
  Briefcase,
  Shield,
  Clock,
  UserX,
  CameraOff,
  MapPin,
  ChevronRight,
  UserCheck,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import type { RecentAlert } from '../../types/dashboard.types';

interface AlertCardProps {
  alert: RecentAlert & {
    duration?: string;
    stationName?: string;
    platformNo?: string;
    zoneName?: string;
    isNew?: boolean;
  };
  onSelect: () => void;
  onResolve: (e: React.MouseEvent) => void;
  onAssign: (e: React.MouseEvent) => void;
}

const getCategoryConfig = (category: string) => {
  const norm = (category || '').toLowerCase();
  if (norm.includes('overcrowding') || norm.includes('surge'))
    return { icon: Users, badgeColor: 'text-amber-700 bg-amber-50 border-amber-200/80', label: 'Overcrowding' };
  if (norm.includes('bag') || norm.includes('object') || norm.includes('abandoned'))
    return { icon: Briefcase, badgeColor: 'text-rose-700 bg-rose-50 border-rose-200/80', label: 'Abandoned Bag' };
  if (norm.includes('restricted') || norm.includes('intrusion') || norm.includes('unauthorized') || norm.includes('access'))
    return { icon: Shield, badgeColor: 'text-blue-700 bg-blue-50 border-blue-200/80', label: 'Restricted Area' };
  if (norm.includes('loitering') || norm.includes('suspicious'))
    return { icon: Clock, badgeColor: 'text-amber-700 bg-amber-50 border-amber-200/80', label: 'Loitering' };
  if (norm.includes('missing') || norm.includes('staff'))
    return { icon: UserX, badgeColor: 'text-purple-700 bg-purple-50 border-purple-200/80', label: 'Staff Missing' };
  return { icon: CameraOff, badgeColor: 'text-slate-600 bg-slate-100 border-slate-200', label: 'Camera Offline' };
};

const getSeverityStyle = (severity: string) => {
  switch (severity) {
    case 'Critical': return 'bg-red-50 text-red-700 border-red-200';
    case 'High': return 'bg-orange-50 text-orange-700 border-orange-200';
    case 'Medium': return 'bg-amber-50 text-amber-700 border-amber-200';
    default: return 'bg-blue-50 text-blue-700 border-blue-200';
  }
};

const getStatusStyle = (status: string) => {
  switch (status) {
    case 'Active': return 'bg-red-50 text-red-700 border-red-200';
    case 'Investigating': return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'Resolved': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    default: return 'bg-slate-50 text-slate-700 border-slate-200';
  }
};

export const AlertCard: React.FC<AlertCardProps> = ({
  alert,
  onSelect,
  onResolve,
  onAssign,
}) => {
  const config = getCategoryConfig(alert.category || alert.event);
  const IconComponent = config.icon;
  const duration = alert.duration || '04m 12s';
  const stationName = alert.stationName || 'NDLS';
  const platformNo = alert.platformNo || 'Plat 1';

  return (
    <div
      onClick={onSelect}
      className={cn(
        'group bg-white border rounded-xl shadow-2xs hover:shadow-xs transition-all duration-150 cursor-pointer select-none overflow-hidden p-3 sm:p-3.5',
        alert.isNew
          ? 'border-amber-300 ring-1 ring-amber-200/50 bg-amber-50/10'
          : 'border-[#E5E7EB] hover:border-blue-400/60'
      )}
    >
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
        {/* CCTV Thumbnail (Proper 16:9 fixed aspect ratio) */}
        <div className="relative w-full sm:w-44 h-24 shrink-0 rounded-lg bg-slate-950 overflow-hidden border border-slate-900">
          <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:6px_6px]" />
          
          {/* Camera header */}
          <div className="absolute top-1.5 left-1.5 flex items-center gap-1 z-10 bg-black/60 px-1.5 py-0.5 rounded">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            <span className="text-[8px] font-mono text-white/90 font-semibold">{alert.cameraCode}</span>
          </div>

          {/* Bounding box simulation */}
          {(alert.category as string) !== 'Camera Offline' ? (
            <div className="absolute inset-0 flex items-center justify-center p-2">
              <div className="w-full h-full border border-rose-500/80 rounded bg-rose-500/10 flex items-start p-1">
                <span className="bg-rose-600 text-white font-mono text-[7px] px-1 py-0.2 rounded font-bold uppercase tracking-tight">
                  {config.label} {alert.confidence}%
                </span>
              </div>
            </div>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <CameraOff className="w-5 h-5 text-slate-500 animate-pulse" />
            </div>
          )}

          {/* Timestamp footer */}
          <div className="absolute bottom-1.5 right-1.5 text-[8px] font-mono text-slate-300 bg-black/75 px-1.5 py-0.5 rounded z-10">
            {alert.timestamp}
          </div>
        </div>

        {/* Center Content */}
        <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
          {/* Top metadata tags */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 flex-wrap">
              {/* Category */}
              <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border', config.badgeColor)}>
                <IconComponent className="w-3 h-3" />
                {config.label}
              </span>
              {/* Alert ID */}
              <span className="font-mono text-[11px] text-slate-500 font-semibold bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded-md">
                #{alert.alertCode}
              </span>
              {/* New badge */}
              {alert.isNew && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-100 border border-amber-200 px-1.5 py-0.2 rounded-md">
                  NEW
                </span>
              )}
            </div>

            {/* Severity and Status Badges */}
            <div className="flex items-center gap-1.5 shrink-0">
              <span className={cn('inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border', getSeverityStyle(alert.severity))}>
                {alert.severity}
              </span>
              <span className={cn('inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border', getStatusStyle(alert.status))}>
                {alert.status}
              </span>
            </div>
          </div>

          {/* Title & Location */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-tight">
              {alert.event}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
              <span>{alert.location}</span>
              <span className="text-slate-300">&middot;</span>
              <span>{stationName}</span>
              <span className="text-slate-300">&middot;</span>
              <span>{platformNo}</span>
            </p>
          </div>

          {/* Telemetry Row */}
          <div className="flex items-center gap-4 text-xs pt-1">
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Duration:</span>
              <span className="font-medium text-slate-700">{duration}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Confidence:</span>
              <span className="font-mono font-bold text-emerald-600">{alert.confidence}%</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Officer:</span>
              <span className={cn('font-medium', alert.assignedOfficer ? 'text-blue-700' : 'text-slate-500')}>
                {alert.assignedOfficer ? alert.assignedOfficer.split(' ')[0] : 'Unassigned'}
              </span>
            </div>
            <div className="text-[11px] text-slate-400 font-mono hidden md:inline-block">
              {alert.timeAgo}
            </div>
          </div>
        </div>

        {/* Right Actions & Dossier indicator */}
        <div className="flex sm:flex-col items-center justify-end sm:justify-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 sm:border-l border-slate-100 sm:pl-3.5">
          {alert.status !== 'Resolved' && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onAssign(e);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50 text-slate-700 hover:text-blue-700 transition cursor-pointer"
                title="Assign RPF Officer"
              >
                <UserCheck className="w-3 h-3 text-blue-600" />
                <span>Assign</span>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onResolve(e);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition cursor-pointer"
                title="Resolve Alert"
              >
                <span>Resolve</span>
              </button>
            </>
          )}
          <div className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 group-hover:text-blue-700 pl-1">
            <span>Dossier</span>
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>
      </div>
    </div>
  );
};
