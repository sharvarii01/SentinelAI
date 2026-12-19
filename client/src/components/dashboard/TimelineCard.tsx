import React from 'react';
import {
  Clock,
  CheckCircle2,
  Camera,
  MapPin,
  Cpu,
  ShieldAlert,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { TimelineIncident } from '../../types/dashboard.types';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface TimelineCardProps {
  incident: TimelineIncident;
  isLast?: boolean;
  onAcknowledge?: (incidentId: string) => void;
  className?: string;
}

export const TimelineCard: React.FC<TimelineCardProps> = ({
  incident,
  isLast = false,
  onAcknowledge,
  className,
}) => {
  const getSeverityTheme = (severity: TimelineIncident['severity']) => {
    switch (severity) {
      case 'Critical':
        return {
          iconClass: 'text-red-600 bg-red-50 border-red-200 ring-4 ring-red-50/60',
          badgeClass: 'bg-red-50 text-red-700 border-red-200',
        };
      case 'High':
        return {
          iconClass: 'text-amber-600 bg-amber-50 border-amber-200 ring-4 ring-amber-50/60',
          badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
        };
      case 'Medium':
        return {
          iconClass: 'text-blue-600 bg-blue-50 border-blue-200 ring-4 ring-blue-50/60',
          badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
        };
      default:
        return {
          iconClass: 'text-slate-600 bg-slate-50 border-slate-200 ring-4 ring-slate-50/60',
          badgeClass: 'bg-slate-50 text-slate-700 border-slate-200',
        };
    }
  };

  const theme = getSeverityTheme(incident.severity);

  return (
    <div className={cn('relative flex items-start gap-4 sm:gap-5 group', className)}>
      {/* Vertical Timeline Connector Line */}
      {!isLast && (
        <div className="absolute left-5 top-12 bottom-[-20px] w-[2px] bg-slate-200 group-hover:bg-slate-300 transition-colors" />
      )}

      {/* Timeline Node Icon Indicator */}
      <div
        className={cn(
          'w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 z-10 bg-white shadow-2xs mt-0.5 transition-transform group-hover:scale-105',
          theme.iconClass
        )}
      >
        <ShieldAlert className="w-5 h-5" />
      </div>

      {/* Full-Width Activity Event Card */}
      <div className="flex-1 p-5 sm:p-6 rounded-2xl bg-slate-50/70 border border-slate-200/90 hover:border-slate-300 hover:bg-white transition-all shadow-2xs group-hover:shadow-xs">
        {/* Header Row: Title, Code, Severity, Status & Timestamp */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-200/60">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3 className="text-[15px] font-bold text-slate-900 tracking-tight">
              {incident.title}
            </h3>
            <Badge
              variant="outline"
              size="sm"
              className="font-mono text-xs font-semibold px-2 py-0.5 bg-white text-slate-700 border-slate-200"
            >
              {incident.incidentCode}
            </Badge>
            <StatusBadge status={incident.severity} size="sm" />
            <StatusBadge status={incident.status} size="sm" />
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono shrink-0">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>{incident.timestamp}</span>
          </div>
        </div>

        {/* Event Body Description */}
        <p className="text-sm text-slate-700 leading-relaxed font-normal my-3.5">
          {incident.description}
        </p>

        {/* Metadata & Actions Ribbon */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-200/60 text-xs">
          {/* Location, Camera & Confidence Tags */}
          <div className="flex items-center gap-3 flex-wrap text-slate-600">
            <div className="flex items-center gap-1.5 font-mono font-bold text-slate-800 bg-white border border-slate-200 px-2 py-0.5 rounded-lg">
              <Camera className="w-3.5 h-3.5 text-blue-600" />
              <span>{incident.cameraCode}</span>
            </div>

            <div className="flex items-center gap-1.5 font-medium text-slate-700">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span>{incident.location}</span>
            </div>

            <div className="flex items-center gap-1.5 font-mono text-emerald-600 font-semibold bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-lg">
              <Cpu className="w-3.5 h-3.5 text-emerald-600" />
              <span>AI Confidence: {incident.confidence}%</span>
            </div>
          </div>

          {/* Action Button if status is Dispatched */}
          {incident.status === 'Dispatched' && (
            <div className="shrink-0 self-end sm:self-auto">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onAcknowledge?.(incident.id)}
                className="h-8 px-3 text-xs font-semibold bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100 hover:text-blue-800 cursor-pointer shadow-2xs"
              >
                <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-blue-600" />
                Acknowledge Dispatch
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
