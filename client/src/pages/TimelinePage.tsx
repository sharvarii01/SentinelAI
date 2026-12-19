import React, { useState, useEffect, useMemo } from 'react';
import { TimelineCalendar } from '../components/timeline/TimelineCalendar';
import { HourlyAlertsList } from '../components/timeline/HourlyAlertsList';
import { IncidentDetailSheet } from '../components/timeline/IncidentDetailSheet';
import { incidentStore } from '../services/incidentStore';
import { reportService } from '../services/report.service';
import type { DayAlertSummary, IncidentAlert } from '../types/timeline.types';
import { format, isSameDay, parseISO } from 'date-fns';
import {
  Download,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Layers,
  FileSpreadsheet,
  Printer,
  CalendarDays,
  MapPin,
  Camera,
  ShieldAlert,
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import { toast } from 'sonner';

export const TimelinePage: React.FC = () => {
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date('2026-08-08'));
  const [selectedDate, setSelectedDate] = useState<Date>(new Date('2026-08-08'));
  const [allAlerts, setAllAlerts] = useState<IncidentAlert[]>([]);
  const [summaries, setSummaries] = useState<Record<string, DayAlertSummary>>({});
  const [selectedAlert, setSelectedAlert] = useState<IncidentAlert | null>(null);
  const [isDetailSheetOpen, setIsDetailSheetOpen] = useState<boolean>(false);

  // Load data from incident store
  const refreshData = () => {
    const monthStr = format(currentMonth, 'yyyy-MM');
    const alerts = incidentStore.getAllIncidents();
    const monthSummaries = incidentStore.getMonthSummaries(monthStr);
    setAllAlerts(alerts);
    setSummaries(monthSummaries);

    // If currently viewing an alert in detail sheet, update its state
    if (selectedAlert) {
      const refreshed = incidentStore.getIncidentById(selectedAlert.id);
      if (refreshed) setSelectedAlert(refreshed);
    }
  };

  useEffect(() => {
    refreshData();
    // Subscribe to store updates (e.g. resolution changes)
    const unsubscribe = incidentStore.subscribe(() => {
      refreshData();
    });
    return () => {
      unsubscribe();
    };
  }, [currentMonth]);

  // Incidents for selected date
  const selectedDateAlerts = useMemo(() => {
    return allAlerts.filter((alert) =>
      isSameDay(parseISO(alert.detectionTime), selectedDate)
    );
  }, [allAlerts, selectedDate]);

  // Global KPIs for header
  const kpis = useMemo(() => {
    return incidentStore.getOverallKPIs();
  }, [allAlerts]);

  // Selected date statistics
  const dayStats = useMemo(() => {
    const total = selectedDateAlerts.length;
    const critical = selectedDateAlerts.filter((a) => a.severity === 'Critical').length;
    const warning = selectedDateAlerts.filter((a) => a.severity === 'Warning' || a.severity === 'High').length;
    const resolved = selectedDateAlerts.filter((a) => a.status === 'Resolved').length;
    const active = selectedDateAlerts.filter((a) => a.status !== 'Resolved').length;
    const topSector = selectedDateAlerts.length > 0 ? selectedDateAlerts[0].location : 'All Sectors Normal';
    const topCam = selectedDateAlerts.length > 0 ? selectedDateAlerts[0].cameraCode : 'CAM-ALL';

    return { total, critical, warning, resolved, active, topSector, topCam };
  }, [selectedDateAlerts]);

  const handleAlertClick = (alert: IncidentAlert) => {
    setSelectedAlert(alert);
    setIsDetailSheetOpen(true);
  };

  const handleExportCSV = async () => {
    try {
      await reportService.exportReports('incidents', 'csv');
      toast.success('Security timeline exported as CSV');
    } catch (err) {
      toast.error('Failed to export CSV');
    }
  };

  const handlePrintTimeline = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header & Operational KPIs */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                Surveillance Audit Trail
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Station: NDLS Central
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-1.5">
              Security Operations Timeline
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
              Chronological security intelligence log of AI detections, perimeter alarms, responder dispatches, and resolutions across all railway sectors.
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start lg:self-auto">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 px-3 text-xs font-medium text-slate-700 border-slate-200 bg-white hover:bg-slate-50 rounded-xl cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
                  Export Timeline
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44 bg-white border border-slate-200">
                <DropdownMenuItem
                  onClick={handleExportCSV}
                  className="text-xs cursor-pointer flex items-center gap-2"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Download CSV Log</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handlePrintTimeline}
                  className="text-xs cursor-pointer flex items-center gap-2"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-600" />
                  <span>Print / PDF View</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* 4 Compact Summary Badges / Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-5 pt-5 border-t border-slate-100">
          {/* Total Incidents */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-blue-100/70 text-blue-700">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[11px] font-medium text-slate-500 block">
                Total Logged Events
              </span>
              <span className="text-lg font-bold text-slate-900 font-mono">
                {kpis.totalIncidents}
              </span>
            </div>
          </div>

          {/* Critical Priority */}
          <div className="p-3.5 rounded-xl bg-red-50/50 border border-red-200/70 flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-red-100 text-red-700">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[11px] font-medium text-red-800 block">
                Critical Priority
              </span>
              <span className="text-lg font-bold text-red-900 font-mono">
                {kpis.criticalIncidents}
              </span>
            </div>
          </div>

          {/* Active / Investigating */}
          <div className="p-3.5 rounded-xl bg-amber-50/50 border border-amber-200/70 flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-amber-100 text-amber-800">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[11px] font-medium text-amber-900 block">
                Active / Investigating
              </span>
              <span className="text-lg font-bold text-amber-950 font-mono">
                {kpis.activeIncidents}
              </span>
            </div>
          </div>

          {/* Resolved Incidents */}
          <div className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-200/70 flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-emerald-100 text-emerald-800">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[11px] font-medium text-emerald-900 block">
                Resolved & Cleared
              </span>
              <span className="text-lg font-bold text-emerald-950 font-mono">
                {kpis.resolvedIncidents}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Dual-Pane Grid: Calendar (Left) & Hourly Events (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Calendar & Selected Date Brief */}
        <div className="lg:col-span-5 flex flex-col space-y-4">
          <TimelineCalendar
            currentMonth={currentMonth}
            onMonthChange={setCurrentMonth}
            selectedDate={selectedDate}
            onDateSelect={setSelectedDate}
            summaries={summaries}
          />

          {/* Selected Date Operational Brief Card */}
          <Card className="p-4 sm:p-5 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  {format(selectedDate, 'EEEE, dd MMMM yyyy')}
                </h3>
              </div>
              <span className="text-[11px] font-mono font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                Day Brief
              </span>
            </div>

            {/* Quick 3-Tile Metric Row */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-500 font-medium block">Total Events</span>
                <span className="text-base font-bold font-mono text-slate-900">{dayStats.total}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-red-50/70 border border-red-200/80">
                <span className="text-[10px] text-red-700 font-medium block">Critical</span>
                <span className="text-base font-bold font-mono text-red-700">{dayStats.critical}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
                <span className="text-[10px] text-emerald-700 font-medium block">Resolved</span>
                <span className="text-base font-bold font-mono text-emerald-700">{dayStats.resolved}</span>
              </div>
            </div>

            {/* Hotspot & Sensor Node */}
            <div className="space-y-2 pt-1 text-xs border-t border-slate-100">
              <div className="flex items-center justify-between text-slate-600">
                <span className="flex items-center gap-1.5 text-slate-500">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" /> Primary Hotspot:
                </span>
                <span className="font-semibold text-slate-800 text-right truncate max-w-[200px]">
                  {dayStats.topSector}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span className="flex items-center gap-1.5 text-slate-500">
                  <Camera className="w-3.5 h-3.5 text-slate-400" /> Active Camera Node:
                </span>
                <span className="font-mono font-semibold text-blue-600">
                  {dayStats.topCam}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span className="flex items-center gap-1.5 text-slate-500">
                  <ShieldAlert className="w-3.5 h-3.5 text-slate-400" /> Lead Response:
                </span>
                <span className="font-medium text-slate-700">
                  RPF Sector Unit 3
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Hourly Events List Pane */}
        <div className="lg:col-span-7 flex flex-col">
          <HourlyAlertsList
            selectedDate={selectedDate}
            alerts={selectedDateAlerts}
            onAlertClick={handleAlertClick}
          />
        </div>
      </div>

      {/* Incident Detail Investigation Mission Control Full-Screen Dialog */}
      <IncidentDetailSheet
        alert={selectedAlert}
        isOpen={isDetailSheetOpen}
        onClose={() => setIsDetailSheetOpen(false)}
        onAlertUpdated={(updated) => {
          setSelectedAlert(updated);
          refreshData();
        }}
      />
    </div>
  );
};
