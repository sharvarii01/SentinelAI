import React, { useState, useMemo } from 'react';
import { format, parseISO } from 'date-fns';
import type { IncidentAlert } from '../../types/timeline.types';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { ScrollArea } from '../ui/scroll-area';
import {
  Search,
  Camera,
  Clock,
  Sparkles,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Clock3,
} from 'lucide-react';

interface HourlyAlertsListProps {
  selectedDate: Date;
  alerts: IncidentAlert[];
  onAlertClick: (alert: IncidentAlert) => void;
}

export const HourlyAlertsList: React.FC<HourlyAlertsListProps> = ({
  selectedDate,
  alerts,
  onAlertClick,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [cameraFilter, setCameraFilter] = useState('all');

  // Extract unique cameras for filter dropdown
  const uniqueCameras = useMemo(() => {
    const cams = new Set<string>();
    alerts.forEach((a) => {
      if (a.cameraCode) cams.add(a.cameraCode);
    });
    return Array.from(cams).sort();
  }, [alerts]);

  // Filter alerts
  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = alert.eventTitle.toLowerCase().includes(q);
        const matchesId = alert.id.toLowerCase().includes(q) || alert.incidentId.toLowerCase().includes(q);
        const matchesLocation = alert.location.toLowerCase().includes(q);
        const matchesCamera = alert.cameraCode.toLowerCase().includes(q) || alert.cameraName.toLowerCase().includes(q);
        if (!matchesTitle && !matchesId && !matchesLocation && !matchesCamera) return false;
      }

      // Severity filter
      if (severityFilter !== 'all') {
        if (severityFilter === 'Critical' && alert.severity !== 'Critical') return false;
        if (severityFilter === 'Warning' && alert.severity !== 'Warning' && alert.severity !== 'High') return false;
        if (severityFilter === 'Info' && alert.severity !== 'Info' && alert.severity !== 'Medium' && alert.severity !== 'Low') return false;
      }

      // Status filter
      if (statusFilter !== 'all') {
        if (alert.status !== statusFilter) return false;
      }

      // Camera filter
      if (cameraFilter !== 'all') {
        if (alert.cameraCode !== cameraFilter) return false;
      }

      return true;
    });
  }, [alerts, searchQuery, severityFilter, statusFilter, cameraFilter]);

  // Group filtered alerts by hour
  const groupedByHour = useMemo(() => {
    const groups: { hourLabel: string; hourNum: number; alerts: IncidentAlert[] }[] = [];
    const map = new Map<number, IncidentAlert[]>();

    filteredAlerts.forEach((alert) => {
      const date = parseISO(alert.detectionTime);
      const hour = date.getHours();
      if (!map.has(hour)) {
        map.set(hour, []);
      }
      map.get(hour)!.push(alert);
    });

    // Sort hours chronologically
    const sortedHours = Array.from(map.keys()).sort((a, b) => a - b);

    sortedHours.forEach((hour) => {
      const hourFormatted = `${String(hour).padStart(2, '0')}:00`;
      const hourAlerts = map.get(hour)!.sort(
        (a, b) => new Date(a.detectionTime).getTime() - new Date(b.detectionTime).getTime()
      );
      groups.push({
        hourLabel: hourFormatted,
        hourNum: hour,
        alerts: hourAlerts,
      });
    });

    return groups;
  }, [filteredAlerts]);

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'Critical':
        return (
          <Badge variant="destructive" className="text-[11px] font-semibold tracking-wide">
            Critical
          </Badge>
        );
      case 'Warning':
      case 'High':
        return (
          <Badge variant="warning" className="text-[11px] font-semibold tracking-wide">
            Warning
          </Badge>
        );
      default:
        return (
          <Badge variant="default" className="text-[11px] font-semibold tracking-wide">
            Normal / Info
          </Badge>
        );
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Active':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-red-600 bg-red-50 border border-red-200/60 px-2 py-0.5 rounded-full">
            <AlertCircle className="w-3 h-3" /> Active
          </span>
        );
      case 'Investigating':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200/60 px-2 py-0.5 rounded-full">
            <Clock3 className="w-3 h-3" /> Investigating
          </span>
        );
      case 'Resolved':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-full">
            <CheckCircle2 className="w-3 h-3" /> Resolved
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <Card className="flex flex-col bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs h-full min-h-[480px]">
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/70">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 leading-tight">
              Security Events — {format(selectedDate, 'dd MMMM yyyy')}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {alerts.length} total security incident{alerts.length === 1 ? '' : 's'} recorded on this date
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 font-mono">
              {filteredAlerts.length} shown
            </span>
          </div>
        </div>

        {/* Toolbar: Filters & Search */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-1">
          {/* Search Box */}
          <div className="relative sm:col-span-5">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              type="text"
              placeholder="Search title, ID, camera..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8 pl-8 text-xs bg-white border-slate-200"
            />
          </div>

          {/* Severity Select */}
          <div className="sm:col-span-3">
            <Select value={severityFilter} onValueChange={setSeverityFilter}>
              <SelectTrigger className="h-8 text-xs bg-white border-slate-200">
                <SelectValue placeholder="Severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severities</SelectItem>
                <SelectItem value="Critical">Critical</SelectItem>
                <SelectItem value="Warning">Warning / High</SelectItem>
                <SelectItem value="Info">Info / Normal</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Status Select */}
          <div className="sm:col-span-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-8 text-xs bg-white border-slate-200">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Investigating">Investigating</SelectItem>
                <SelectItem value="Resolved">Resolved</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Camera Select */}
          <div className="sm:col-span-2">
            <Select value={cameraFilter} onValueChange={setCameraFilter}>
              <SelectTrigger className="h-8 text-xs bg-white border-slate-200">
                <SelectValue placeholder="Camera" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Cameras</SelectItem>
                {uniqueCameras.map((cam) => (
                  <SelectItem key={cam} value={cam}>
                    {cam}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Hourly Timeline List Area */}
      <ScrollArea className="flex-1 p-4 sm:p-5">
        {groupedByHour.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center text-slate-400">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mb-3">
              <Clock className="w-6 h-6 text-slate-400" />
            </div>
            <p className="text-sm font-medium text-slate-700">No events found</p>
            <p className="text-xs text-slate-400 max-w-xs mt-1">
              {alerts.length === 0
                ? `No security events recorded on ${format(selectedDate, 'MMM d, yyyy')}. Select another date with incident markers.`
                : 'No incidents match your current search and filter criteria.'}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {groupedByHour.map((group) => (
              <div key={group.hourLabel} className="relative">
                {/* Hour Header Marker */}
                <div className="flex items-center gap-3 mb-3 sticky top-0 bg-white/95 backdrop-blur-xs py-1 z-10">
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-800 font-mono text-xs font-semibold shadow-2xs">
                    <Clock className="w-3 h-3 text-blue-600" />
                    <span>{group.hourLabel}</span>
                  </div>
                  <div className="h-px bg-slate-200 flex-1" />
                  <span className="text-[11px] font-medium text-slate-400">
                    {group.alerts.length} incident{group.alerts.length === 1 ? '' : 's'}
                  </span>
                </div>

                {/* Vertical Timeline Track for this hour */}
                <div className="relative border-l-2 border-slate-200 ml-4 pl-4 sm:pl-5 space-y-3 pb-2">
                  {group.alerts.map((alert) => {
                    const timeStr = format(parseISO(alert.detectionTime), 'HH:mm:ss');
                    const isCritical = alert.severity === 'Critical';
                    const isWarning = alert.severity === 'Warning' || alert.severity === 'High';

                    return (
                      <div
                        key={alert.id}
                        onClick={() => onAlertClick(alert)}
                        className={`
                          relative p-3.5 sm:p-4 rounded-xl border transition-all duration-200 cursor-pointer shadow-2xs group
                          ${
                            isCritical
                              ? 'bg-red-50/40 border-red-200 hover:border-red-300 hover:bg-red-50/70'
                              : isWarning
                              ? 'bg-amber-50/40 border-amber-200 hover:border-amber-300 hover:bg-amber-50/70'
                              : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/80'
                          }
                        `}
                      >
                        {/* Timeline Node Dot */}
                        <div
                          className={`
                            absolute -left-[23px] sm:-left-[27px] top-4 w-3.5 h-3.5 rounded-full border-2 border-white shadow-xs transition-transform group-hover:scale-125
                            ${
                              isCritical
                                ? 'bg-red-500'
                                : isWarning
                                ? 'bg-amber-500'
                                : 'bg-blue-500'
                            }
                          `}
                        />

                        {/* Top Meta Bar */}
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50/80 px-2 py-0.5 rounded border border-blue-200/50">
                              {timeStr}
                            </span>
                            {getSeverityBadge(alert.severity)}
                          </div>

                          <div className="flex items-center gap-2">
                            {getStatusBadge(alert.status)}
                            <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
                              {alert.id}
                            </span>
                          </div>
                        </div>

                        {/* Title */}
                        <h3 className="text-sm font-semibold text-slate-900 leading-snug group-hover:text-blue-700 transition-colors">
                          {alert.eventTitle}
                        </h3>

                        {/* Location & Camera Context */}
                        <div className="flex flex-wrap items-center gap-y-1.5 gap-x-4 mt-2.5 text-xs text-slate-500">
                          <div className="flex items-center gap-1.5 font-medium text-slate-700">
                            <Camera className="w-3.5 h-3.5 text-slate-400" />
                            <span>{alert.cameraCode}</span>
                          </div>

                          <div className="flex items-center gap-1.5 text-slate-600 truncate max-w-[200px] sm:max-w-xs">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                            <span className="truncate">{alert.location}</span>
                          </div>

                          <div className="flex items-center gap-1 text-slate-500 ml-auto font-mono text-[11px]">
                            <Sparkles className="w-3 h-3 text-blue-500" />
                            <span>AI {alert.confidence}%</span>
                          </div>
                        </div>

                        {/* Assigned Officer / Action snippet if present */}
                        {alert.assignedOfficer && (
                          <div className="mt-2.5 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500">
                            <span>
                              Officer: <strong className="text-slate-700 font-medium">{alert.assignedOfficer}</strong>
                            </span>
                            {alert.actionTaken && (
                              <span className="text-emerald-700 font-medium truncate max-w-[220px]">
                                Action: {alert.actionTaken}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
    </Card>
  );
};
