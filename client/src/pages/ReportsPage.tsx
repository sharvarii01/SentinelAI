import React, { useState, useEffect, useMemo } from 'react';
import {
  FileText,
  Download,
  Plus,
  Shield,
  Calendar,
  Users,
  Camera,
  Layers,
  AlertTriangle,
  CheckCircle2,
  Search,
  Eye,
  Printer,
  FileSpreadsheet,
  CheckSquare,
  Square,
  Server,
  RefreshCw,
  SlidersHorizontal,
  ChevronRight,
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import { IncidentDetailSheet } from '../components/timeline/IncidentDetailSheet';
import { ViewReportDialog } from '../components/reports/ViewReportDialog';
import { GenerateReportDialog } from '../components/reports/GenerateReportDialog';
import { incidentStore } from '../services/incidentStore';
import { reportService } from '../services/report.service';
import type { IncidentAlert } from '../types/timeline.types';
import type { GeneratedReportItem } from '../types/reports.types';
import { format, parseISO } from 'date-fns';
import { toast } from 'sonner';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export const ReportsPage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<
    'security' | 'daily_shift' | 'crowd' | 'cameras' | 'incidents_ledger' | 'archive'
  >('security');

  const [selectedIncident, setSelectedIncident] = useState<IncidentAlert | null>(null);
  const [isIncidentSheetOpen, setIsIncidentSheetOpen] = useState(false);
  const [selectedReportToView, setSelectedReportToView] = useState<GeneratedReportItem | null>(null);
  const [isViewReportOpen, setIsViewReportOpen] = useState(false);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);

  // Global reactive state
  const [incidents, setIncidents] = useState<IncidentAlert[]>([]);
  const [generatedReports, setGeneratedReports] = useState<GeneratedReportItem[]>([]);
  
  // Shift and date filters
  const [selectedShift, setSelectedShift] = useState<'alpha' | 'bravo' | 'charlie'>('alpha');
  const [selectedSectorFilter, setSelectedSectorFilter] = useState<string>('all');
  const [selectedTimeRange, setSelectedTimeRange] = useState<string>('7d');

  // Interactive handover checklist state
  const [checklist, setChecklist] = useState({
    cctv: true,
    tripwires: true,
    baggage: true,
    intercoms: false,
    qrt: true,
  });

  // Incident ledger filters
  const [incidentSearch, setIncidentSearch] = useState('');
  const [incidentSeverity, setIncidentSeverity] = useState('all');
  const [incidentStatus, setIncidentStatus] = useState('all');
  const [incidentPage, setIncidentPage] = useState(1);
  const itemsPerPage = 7;

  // Refresh reactive data
  const refreshData = async () => {
    const [incidentsRes, reportData] = await Promise.all([
      incidentStore.getAllIncidents(),
      reportService.getGeneratedReports(),
    ]);
    setIncidents(incidentsRes);
    setGeneratedReports(reportData);
  };

  useEffect(() => {
    refreshData();
    const unsubscribe = incidentStore.subscribe(() => {
      refreshData();
    });
    return () => {
      unsubscribe();
    };
  }, []);

  const kpis = useMemo(() => {
    return incidentStore.getOverallKPIs();
  }, [incidents]);

  // Filtered incidents for Incident Ledger tab
  const filteredIncidents = useMemo(() => {
    return incidents.filter((inc) => {
      if (selectedSectorFilter !== 'all' && !inc.location.toLowerCase().includes(selectedSectorFilter.toLowerCase())) {
        return false;
      }
      if (incidentSearch.trim()) {
        const q = incidentSearch.toLowerCase();
        const matchesTitle = inc.eventTitle.toLowerCase().includes(q);
        const matchesId = inc.id.toLowerCase().includes(q) || inc.incidentId.toLowerCase().includes(q);
        const matchesLocation = inc.location.toLowerCase().includes(q);
        const matchesCam = inc.cameraCode.toLowerCase().includes(q);
        if (!matchesTitle && !matchesId && !matchesLocation && !matchesCam) return false;
      }
      if (incidentSeverity !== 'all' && inc.severity !== incidentSeverity) return false;
      if (incidentStatus !== 'all' && inc.status !== incidentStatus) return false;
      return true;
    });
  }, [incidents, incidentSearch, incidentSeverity, incidentStatus, selectedSectorFilter]);

  const paginatedIncidents = useMemo(() => {
    const start = (incidentPage - 1) * itemsPerPage;
    return filteredIncidents.slice(start, start + itemsPerPage);
  }, [filteredIncidents, incidentPage]);

  const totalPages = Math.ceil(filteredIncidents.length / itemsPerPage) || 1;

  // Trend data for Security Report chart
  const securityTrendData = [
    { date: '01 Aug', critical: 1, warning: 3, routine: 4, total: 8 },
    { date: '02 Aug', critical: 2, warning: 2, routine: 5, total: 9 },
    { date: '03 Aug', critical: 0, warning: 4, routine: 6, total: 10 },
    { date: '04 Aug', critical: 1, warning: 5, routine: 5, total: 11 },
    { date: '05 Aug', critical: 3, warning: 3, routine: 7, total: 13 },
    { date: '06 Aug', critical: 1, warning: 4, routine: 6, total: 11 },
    { date: '07 Aug', critical: 2, warning: 3, routine: 8, total: 13 },
    { date: '08 Aug', critical: 2, warning: 2, routine: 4, total: 8 },
  ];

  // Passenger density trend
  const passengerDensityData = [
    { hour: '06:00', passengers: 1200, capacity: 4000 },
    { hour: '08:00', passengers: 4850, capacity: 5000 },
    { hour: '10:00', passengers: 3900, capacity: 5000 },
    { hour: '12:00', passengers: 3100, capacity: 5000 },
    { hour: '14:00', passengers: 2800, capacity: 5000 },
    { hour: '16:00', passengers: 4200, capacity: 5000 },
    { hour: '18:00', passengers: 6420, capacity: 5000 },
    { hour: '20:00', passengers: 5100, capacity: 5000 },
    { hour: '22:00', passengers: 2100, capacity: 4000 },
  ];

  const handleExportCSV = () => {
    try {
      const csv = reportService.exportIncidentsCSV();
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute(
        'download',
        `SentinelAI_Security_Report_${format(new Date(), 'yyyyMMdd')}.csv`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Security report exported as CSV');
    } catch (e) {
      toast.error('Failed to export CSV');
    }
  };

  const handleViewReport = (report: GeneratedReportItem) => {
    setSelectedReportToView(report);
    setIsViewReportOpen(true);
  };

  const handleOpenIncident = (inc: IncidentAlert) => {
    setSelectedIncident(inc);
    setIsIncidentSheetOpen(true);
  };

  const handleToggleChecklist = (key: keyof typeof checklist) => {
    setChecklist((prev) => ({ ...prev, [key]: !prev[key] }));
    toast.success('Shift verification item updated');
  };

  const handlePingCamera = (camCode: string) => {
    toast.success(`Telemetry ping sent to ${camCode} — Latency: 19ms (Normal)`);
  };

  // Report navigation items definition
  const reportCategories = [
    {
      id: 'security' as const,
      label: 'Executive Security Audit',
      subtitle: 'Strategic threat vectors & 7-day volume trends',
      icon: Shield,
      badge: 'Executive',
      badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
    },
    {
      id: 'daily_shift' as const,
      label: 'Daily Brief & Shift Handover',
      subtitle: 'Shift commander roster, checklist & logs',
      icon: Calendar,
      badge: 'Operations',
      badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
    },
    {
      id: 'crowd' as const,
      label: 'Crowd & Passenger Analytics',
      subtitle: 'Platform density, surge alerts & passenger flow',
      icon: Users,
      badge: 'Live Sensor',
      badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    {
      id: 'cameras' as const,
      label: 'Camera Fleet & AI Telemetry',
      subtitle: 'RTSP health, frame rates, edge models & uptime',
      icon: Camera,
      badge: 'Diagnostics',
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    {
      id: 'incidents_ledger' as const,
      label: 'Incident Audit Ledger',
      subtitle: `Master log of all ${incidents.length} security detections`,
      icon: FileText,
      badge: `${incidents.length} Records`,
      badgeColor: 'bg-slate-100 text-slate-700 border-slate-200',
    },
    {
      id: 'archive' as const,
      label: 'Generated Reports Archive',
      subtitle: `${generatedReports.length} downloadable PDF / CSV audits`,
      icon: FileSpreadsheet,
      badge: `${generatedReports.length} Files`,
      badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    },
  ];

  return (
    <div className="space-y-6 pb-16">
      {/* Top Header Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                Railway Security Operations Center
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Division: Northern Railway (NDLS) · Station Master Console
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-1.5">
              Security Intelligence & Reports
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
              Comprehensive surveillance audits, daily briefings, crowd density analyses, sensor fleet diagnostics, and shift handover records.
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
                  Export Data
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 bg-white border border-slate-200">
                <DropdownMenuItem
                  onClick={handleExportCSV}
                  className="text-xs cursor-pointer flex items-center gap-2"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Export All Incidents (CSV)</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => window.print()}
                  className="text-xs cursor-pointer flex items-center gap-2"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-600" />
                  <span>Print Current View</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              size="sm"
              onClick={() => setIsGenerateDialogOpen(true)}
              className="h-9 px-4 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              Generate Report
            </Button>
          </div>
        </div>

        {/* 4 Compact Enterprise Summary Metric Badges */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-5 pt-5 border-t border-slate-100">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-medium text-slate-500 block">
                Total Security Events
              </span>
              <span className="text-xl font-bold text-slate-900 font-mono">
                {kpis.totalIncidents}
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">30-day recorded baseline</span>
            </div>
            <div className="p-2.5 rounded-lg bg-blue-100/70 text-blue-700">
              <Layers className="w-4 h-4" />
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-red-50/50 border border-red-200/70 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-medium text-red-800 block">
                Critical Breaches
              </span>
              <span className="text-xl font-bold text-red-900 font-mono">
                {kpis.criticalIncidents}
              </span>
              <span className="text-[10px] text-red-600 block mt-0.5">Immediate RPF action required</span>
            </div>
            <div className="p-2.5 rounded-lg bg-red-100 text-red-700">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-200/70 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-medium text-emerald-900 block">
                RPF Avg Response Time
              </span>
              <span className="text-xl font-bold text-emerald-950 font-mono">
                3.4 <span className="text-xs font-normal">min</span>
              </span>
              <span className="text-[10px] text-emerald-700 block mt-0.5">Target: &lt; 5.0 min (Met)</span>
            </div>
            <div className="p-2.5 rounded-lg bg-emerald-100 text-emerald-800">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-purple-50/50 border border-purple-200/70 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-medium text-purple-900 block">
                Camera Fleet Uptime
              </span>
              <span className="text-xl font-bold text-purple-950 font-mono">
                99.4%
              </span>
              <span className="text-[10px] text-purple-700 block mt-0.5">28 / 30 streams active</span>
            </div>
            <div className="p-2.5 rounded-lg bg-purple-100 text-purple-800">
              <Server className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Two-Column Layout: Left Category Control Hub + Right Detailed Content Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Report Navigator & Filters (4 Columns on large screens) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Report Categories List */}
          <div className="bg-white border border-slate-200 rounded-2xl p-3 shadow-2xs space-y-1.5">
            <div className="px-3 py-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Select Intelligence Module
              </span>
            </div>

            {reportCategories.map((cat) => {
              const Icon = cat.icon;
              const isActive = activeCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`
                    w-full text-left p-3 rounded-xl transition-all duration-150 flex items-start gap-3 cursor-pointer
                    ${
                      isActive
                        ? 'bg-blue-50/80 border border-blue-200 shadow-2xs'
                        : 'bg-transparent border border-transparent hover:bg-slate-50 text-slate-700'
                    }
                  `}
                >
                  <div
                    className={`
                      p-2 rounded-lg mt-0.5 shrink-0
                      ${
                        isActive
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }
                    `}
                  >
                    <Icon className="w-4 h-4" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`text-xs font-bold truncate ${
                          isActive ? 'text-blue-900' : 'text-slate-900'
                        }`}
                      >
                        {cat.label}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${cat.badgeColor}`}
                      >
                        {cat.badge}
                      </span>
                    </div>
                    <p
                      className={`text-[11px] truncate mt-0.5 ${
                        isActive ? 'text-blue-700' : 'text-slate-500'
                      }`}
                    >
                      {cat.subtitle}
                    </p>
                  </div>

                  <ChevronRight
                    className={`w-4 h-4 mt-2 shrink-0 ${
                      isActive ? 'text-blue-600' : 'text-slate-300'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Quick Filters Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs space-y-3">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600" />
              Operational Scope & Filters
            </span>

            <div className="space-y-2 text-xs">
              <div>
                <label className="text-[11px] text-slate-500 block mb-1">Station Sector:</label>
                <Select value={selectedSectorFilter} onValueChange={setSelectedSectorFilter}>
                  <SelectTrigger className="h-8 text-xs bg-slate-50 border-slate-200">
                    <SelectValue placeholder="All Sectors" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Station Sectors (Comprehensive)</SelectItem>
                    <SelectItem value="Platform">Platforms (1 to 16)</SelectItem>
                    <SelectItem value="Concourse">Main Concourse & Ticket Halls</SelectItem>
                    <SelectItem value="North Gate">North Gate Portico</SelectItem>
                    <SelectItem value="South Yard">South Yard & Maintenance Depot</SelectItem>
                    <SelectItem value="Foot Over Bridge">Foot Over Bridges (FOB 1 & 2)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-[11px] text-slate-500 block mb-1">Time Horizon:</label>
                <Select value={selectedTimeRange} onValueChange={setSelectedTimeRange}>
                  <SelectTrigger className="h-8 text-xs bg-slate-50 border-slate-200">
                    <SelectValue placeholder="Last 7 Days" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="24h">Real-time (Last 24 Hours)</SelectItem>
                    <SelectItem value="7d">Last 7 Days (Weekly Audit)</SelectItem>
                    <SelectItem value="30d">Month-to-Date (30 Days)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              className="w-full h-8 text-xs text-slate-700 border-slate-200 bg-slate-50 hover:bg-slate-100 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
              Download Filtered Dataset
            </Button>
          </div>
        </div>

        {/* Right Column: Active Category Content Canvas (8 Columns on large screens) */}
        <div className="lg:col-span-8 space-y-6">
          {/* ========================================================================= */}
          {/* CATEGORY 1: EXECUTIVE SECURITY AUDIT */}
          {/* ========================================================================= */}
          {activeCategory === 'security' && (
            <div className="space-y-6">
              {/* Executive Operational Posture Directive Banner */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-2xs">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-mono">
                        Security Posture: Normal Operation
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                      New Delhi Central Railway Station — Security Audit
                    </h3>
                    <p className="text-xs text-slate-500 max-w-xl leading-relaxed">
                      Perimeter defenses, AI threat detection models, and RPF quick-response protocols are functioning within nominal parameters across all 30 monitored sectors.
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-center p-3.5 rounded-xl bg-slate-50 border border-slate-200 min-w-[130px]">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Threat Index</span>
                      <span className="text-lg font-bold font-mono text-emerald-600 block mt-0.5">94.2% Safe</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 7-Day Volume & Severity Distribution Chart */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      7-Day Incident Volume & Threat Severity Trend
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Daily count of AI-detected anomalies classified by priority level
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                      Critical
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      Warning
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                      Routine
                    </span>
                  </div>
                </div>

                <div className="h-64 w-full pt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={securityTrendData}
                      margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="colorCritical" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorWarning" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorRoutine" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                      <XAxis
                        dataKey="date"
                        stroke="#94a3b8"
                        fontSize={11}
                        tickLine={false}
                        axisLine={{ stroke: '#e2e8f0' }}
                      />
                      <YAxis
                        stroke="#94a3b8"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#ffffff',
                          borderRadius: '12px',
                          border: '1px solid #e2e8f0',
                          fontSize: '12px',
                          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="critical"
                        stroke="#ef4444"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorCritical)"
                        name="Critical Breaches"
                      />
                      <Area
                        type="monotone"
                        dataKey="warning"
                        stroke="#f59e0b"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorWarning)"
                        name="High / Warning"
                      />
                      <Area
                        type="monotone"
                        dataKey="routine"
                        stroke="#3b82f6"
                        strokeWidth={1.5}
                        fillOpacity={1}
                        fill="url(#colorRoutine)"
                        name="Routine Alarms"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Threat Category Distribution & Sector Vulnerabilities */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Threat Category Breakdown */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Threat Category Breakdown
                  </h3>
                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="flex justify-between text-slate-700 font-medium mb-1">
                        <span>Track Intrusion / Perimeter Breach</span>
                        <span className="font-mono font-semibold">35% (14)</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-red-500 rounded-full" style={{ width: '35%' }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-700 font-medium mb-1">
                        <span>Crowd Surge / Platform Density Surge</span>
                        <span className="font-mono font-semibold">28% (11)</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-500 rounded-full" style={{ width: '28%' }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-700 font-medium mb-1">
                        <span>Unattended Baggage / Static Object</span>
                        <span className="font-mono font-semibold">20% (8)</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: '20%' }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-700 font-medium mb-1">
                        <span>Unauthorized Access in Restricted Yard</span>
                        <span className="font-mono font-semibold">17% (7)</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-purple-500 rounded-full" style={{ width: '17%' }} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* High-Risk Sector Hotspots */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Station Hotspots & Patrol Coverage
                  </h3>
                  <div className="space-y-2.5 text-xs">
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <div>
                        <span className="font-semibold text-slate-900 block">South Yard Shunting Line</span>
                        <span className="text-[11px] text-slate-500">CAM-22 · Tier 1 Restricted</span>
                      </div>
                      <Badge variant="destructive" className="text-[10px]">High Risk</Badge>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <div>
                        <span className="font-semibold text-slate-900 block">Platform 1-2 Express Track</span>
                        <span className="text-[11px] text-slate-500">CAM-01, CAM-02 · High Density</span>
                      </div>
                      <Badge variant="warning" className="text-[10px]">Medium Risk</Badge>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <div>
                        <span className="font-semibold text-slate-900 block">North Gate Entrance Portico</span>
                        <span className="text-[11px] text-slate-500">CAM-04 · Baggage Screening</span>
                      </div>
                      <Badge variant="default" className="text-[10px]">Normal</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* CATEGORY 2: DAILY BRIEF & SHIFT HANDOVER */}
          {/* ========================================================================= */}
          {activeCategory === 'daily_shift' && (
            <div className="space-y-6">
              {/* Shift Selector Strip */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-bold text-slate-800">Select Operating Shift:</span>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant={selectedShift === 'alpha' ? 'default' : 'outline'}
                    onClick={() => setSelectedShift('alpha')}
                    className={`text-xs h-8 cursor-pointer ${
                      selectedShift === 'alpha' ? 'bg-blue-600 text-white' : 'border-slate-200 text-slate-700'
                    }`}
                  >
                    Alpha (06:00 – 14:00)
                  </Button>
                  <Button
                    size="sm"
                    variant={selectedShift === 'bravo' ? 'default' : 'outline'}
                    onClick={() => setSelectedShift('bravo')}
                    className={`text-xs h-8 cursor-pointer ${
                      selectedShift === 'bravo' ? 'bg-blue-600 text-white' : 'border-slate-200 text-slate-700'
                    }`}
                  >
                    Bravo (14:00 – 22:00)
                  </Button>
                  <Button
                    size="sm"
                    variant={selectedShift === 'charlie' ? 'default' : 'outline'}
                    onClick={() => setSelectedShift('charlie')}
                    className={`text-xs h-8 cursor-pointer ${
                      selectedShift === 'charlie' ? 'bg-blue-600 text-white' : 'border-slate-200 text-slate-700'
                    }`}
                  >
                    Charlie (22:00 – 06:00)
                  </Button>
                </div>
              </div>

              {/* Shift Commander Dossier */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
                  <div>
                    <span className="text-[11px] font-mono font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                      SHIFT LOG: {selectedShift.toUpperCase()}-20260808
                    </span>
                    <h3 className="text-base font-bold text-slate-900 mt-1">
                      Commander: Inspector R. K. Sharma (RPF Post NDLS)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Duty Period: 06:00 – 14:00 IST · Station Security Desk Console 1
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => window.print()}
                      className="text-xs h-8 border-slate-200 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5 mr-1 text-slate-500" />
                      Print Handover
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 block text-[11px]">Officers On Duty</span>
                    <span className="text-lg font-bold font-mono text-slate-900 block mt-0.5">14 RPF Units</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 block text-[11px]">Handled in Shift</span>
                    <span className="text-lg font-bold font-mono text-slate-900 block mt-0.5">8 Incidents</span>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200">
                    <span className="text-emerald-800 block text-[11px]">Resolved & Cleared</span>
                    <span className="text-lg font-bold font-mono text-emerald-900 block mt-0.5">7 Cleared</span>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200">
                    <span className="text-amber-800 block text-[11px]">Pending Handover</span>
                    <span className="text-lg font-bold font-mono text-amber-900 block mt-0.5">1 Active</span>
                  </div>
                </div>

                {/* Interactive Verification Checklist */}
                <div className="pt-2 space-y-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block">
                    Shift Handover Verification Checklist
                  </span>

                  <div className="space-y-2 text-xs">
                    <div
                      onClick={() => handleToggleChecklist('cctv')}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between cursor-pointer hover:bg-slate-100/80 transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        {checklist.cctv ? (
                          <CheckSquare className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400" />
                        )}
                        <span className={`font-medium ${checklist.cctv ? 'text-slate-900' : 'text-slate-500'}`}>
                          All 30 CCTV streams inspected and telemetry verified online
                        </span>
                      </div>
                      <Badge variant="outline" className="text-[10px]">CCTV System</Badge>
                    </div>

                    <div
                      onClick={() => handleToggleChecklist('tripwires')}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between cursor-pointer hover:bg-slate-100/80 transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        {checklist.tripwires ? (
                          <CheckSquare className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400" />
                        )}
                        <span className={`font-medium ${checklist.tripwires ? 'text-slate-900' : 'text-slate-500'}`}>
                          South Yard perimeter intrusion tripwire sensors armed
                        </span>
                      </div>
                      <Badge variant="outline" className="text-[10px]">Perimeter</Badge>
                    </div>

                    <div
                      onClick={() => handleToggleChecklist('baggage')}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between cursor-pointer hover:bg-slate-100/80 transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        {checklist.baggage ? (
                          <CheckSquare className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400" />
                        )}
                        <span className={`font-medium ${checklist.baggage ? 'text-slate-900' : 'text-slate-500'}`}>
                          North Gate baggage scanning logs verified and cleared
                        </span>
                      </div>
                      <Badge variant="outline" className="text-[10px]">Screening</Badge>
                    </div>

                    <div
                      onClick={() => handleToggleChecklist('intercoms')}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between cursor-pointer hover:bg-slate-100/80 transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        {checklist.intercoms ? (
                          <CheckSquare className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400" />
                        )}
                        <span className={`font-medium ${checklist.intercoms ? 'text-slate-900' : 'text-slate-500'}`}>
                          Platform emergency call points and passenger announcement tested
                        </span>
                      </div>
                      <Badge variant="outline" className="text-[10px]">Emergency Comms</Badge>
                    </div>
                  </div>
                </div>

                {/* Digital Sign-off Banner */}
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    <div>
                      <span className="font-bold text-emerald-950 block">
                        Shift Handover Formally Verified
                      </span>
                      <span className="text-emerald-800 text-[11px]">
                        Digitally signed by Inspector R. K. Sharma · 08 Aug 2026, 13:58 IST
                      </span>
                    </div>
                  </div>
                  <Badge variant="default" className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px]">
                    Signed
                  </Badge>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* CATEGORY 3: CROWD & PASSENGER FLOW ANALYTICS */}
          {/* ========================================================================= */}
          {activeCategory === 'crowd' && (
            <div className="space-y-6">
              {/* Crowd Density KPI Ribbon */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
                  <span className="text-slate-500 block text-[11px]">Total Passenger Flow</span>
                  <span className="text-xl font-bold font-mono text-slate-900 block mt-1">48,920 pax</span>
                  <span className="text-[10px] text-emerald-600 block mt-0.5">↑ 4.2% vs yesterday</span>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
                  <span className="text-slate-500 block text-[11px]">Peak Crowd Hour</span>
                  <span className="text-xl font-bold font-mono text-slate-900 block mt-1">18:00 – 19:00</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">6,420 passengers/hr</span>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
                  <span className="text-slate-500 block text-[11px]">Surge Alarms Triggered</span>
                  <span className="text-xl font-bold font-mono text-amber-700 block mt-1">2 Alarms</span>
                  <span className="text-[10px] text-amber-600 block mt-0.5">FOB 1 & Platform 2</span>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
                  <span className="text-slate-500 block text-[11px]">Avg Platform Dwell</span>
                  <span className="text-xl font-bold font-mono text-slate-900 block mt-1">12.4 min</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Nominal standard</span>
                </div>
              </div>

              {/* Hourly Passenger Throughput Chart */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Hourly Passenger Inflow & Saturation Profile
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Aggregated AI head-count estimates across all entry porticos and platform bridges
                    </p>
                  </div>
                </div>

                <div className="h-64 w-full pt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={passengerDensityData}
                      margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                      <XAxis
                        dataKey="hour"
                        stroke="#94a3b8"
                        fontSize={11}
                        tickLine={false}
                        axisLine={{ stroke: '#e2e8f0' }}
                      />
                      <YAxis
                        stroke="#94a3b8"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#ffffff',
                          borderRadius: '12px',
                          border: '1px solid #e2e8f0',
                          fontSize: '12px',
                          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                        }}
                      />
                      <Bar
                        dataKey="passengers"
                        fill="#3b82f6"
                        radius={[4, 4, 0, 0]}
                        name="Passengers"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Platform & Concourse Saturation Meters */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Platform & Concourse Saturation Gauges
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-slate-900">Platform 1-2 (Express Trains)</span>
                      <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                        82% Surge
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-500 rounded-full" style={{ width: '82%' }} />
                    </div>
                    <span className="text-[11px] text-slate-500 block">4,100 / 5,000 passenger max limit</span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-slate-900">Main Concourse & Ticket Hall</span>
                      <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        64% Optimal
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600 rounded-full" style={{ width: '64%' }} />
                    </div>
                    <span className="text-[11px] text-slate-500 block">5,120 / 8,000 capacity</span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-slate-900">Foot Over Bridge (FOB 1)</span>
                      <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                        78% Caution
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-500 rounded-full" style={{ width: '78%' }} />
                    </div>
                    <span className="text-[11px] text-slate-500 block">1,560 / 2,000 capacity</span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-slate-900">North Gate Portico</span>
                      <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        45% Normal
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-600 rounded-full" style={{ width: '45%' }} />
                    </div>
                    <span className="text-[11px] text-slate-500 block">1,800 / 4,000 capacity</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* CATEGORY 4: CAMERA FLEET & AI TELEMETRY */}
          {/* ========================================================================= */}
          {activeCategory === 'cameras' && (
            <div className="space-y-6">
              {/* Fleet Health Overview Card */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Camera Fleet Health & Edge AI Models
                    </h3>
                    <p className="text-xs text-slate-500">
                      Real-time diagnostic telemetry for 30 high-definition PTZ and thermal RTSP nodes
                    </p>
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toast.success('Diagnostics ping sent to all 30 nodes')}
                    className="text-xs h-8 border-slate-200 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
                    Ping All Streams
                  </Button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 block text-[11px]">Total Sensors</span>
                    <span className="text-xl font-bold font-mono text-slate-900 block mt-0.5">30 Nodes</span>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200">
                    <span className="text-emerald-800 block text-[11px]">Streaming Online</span>
                    <span className="text-xl font-bold font-mono text-emerald-900 block mt-0.5">28 Active</span>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200">
                    <span className="text-amber-800 block text-[11px]">High Latency</span>
                    <span className="text-xl font-bold font-mono text-amber-900 block mt-0.5">2 Nodes</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 block text-[11px]">Avg AI Latency</span>
                    <span className="text-xl font-bold font-mono text-slate-900 block mt-0.5">22 ms</span>
                  </div>
                </div>

                {/* Fleet Register Table */}
                <div className="overflow-x-auto pt-2">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] border-y border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3">Camera Node</th>
                        <th className="py-2.5 px-3">Sector</th>
                        <th className="py-2.5 px-3">FPS</th>
                        <th className="py-2.5 px-3">Latency</th>
                        <th className="py-2.5 px-3">AI Edge Model</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {[
                        { code: 'CAM-01', sector: 'Platform 1-2 Main Track', fps: '30 FPS', latency: '18ms', model: 'Track-Intrusion-v8', status: 'Online' },
                        { code: 'CAM-02', sector: 'Platform 3-4 Overbridge', fps: '30 FPS', latency: '22ms', model: 'Crowd-Density-Net', status: 'Online' },
                        { code: 'CAM-03', sector: 'Main Concourse Gate 1', fps: '30 FPS', latency: '19ms', model: 'Object-Dwell-Engine', status: 'Online' },
                        { code: 'CAM-04', sector: 'North Gate Portico', fps: '30 FPS', latency: '24ms', model: 'Baggage-Scanner-AI', status: 'Online' },
                        { code: 'CAM-22', sector: 'South Yard Shunting Yard', fps: '25 FPS', latency: '38ms', model: 'Perimeter-Fence-IR', status: 'High Latency' },
                        { code: 'CAM-08', sector: 'Parcel Office Entry', fps: '30 FPS', latency: '21ms', model: 'Face-Recognition-SOC', status: 'Online' },
                      ].map((cam) => (
                        <tr key={cam.code} className="hover:bg-slate-50/80">
                          <td className="py-3 px-3 font-mono font-bold text-slate-800">{cam.code}</td>
                          <td className="py-3 px-3 text-slate-700 font-medium">{cam.sector}</td>
                          <td className="py-3 px-3 font-mono text-slate-600">{cam.fps}</td>
                          <td className="py-3 px-3 font-mono text-slate-600">{cam.latency}</td>
                          <td className="py-3 px-3">
                            <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                              {cam.model}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded border ${
                              cam.status === 'Online'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${cam.status === 'Online' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                              {cam.status}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handlePingCamera(cam.code)}
                              className="h-7 px-2 text-[11px] text-blue-600 hover:text-blue-700 hover:bg-blue-50 cursor-pointer"
                            >
                              Ping Test
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* CATEGORY 5: INCIDENT AUDIT LEDGER */}
          {/* ========================================================================= */}
          {activeCategory === 'incidents_ledger' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Master Incident Audit Ledger
                  </h3>
                  <p className="text-xs text-slate-500">
                    Showing {filteredIncidents.length} security detection logs
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <div className="relative w-48">
                    <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                    <Input
                      placeholder="Search ledger..."
                      value={incidentSearch}
                      onChange={(e) => {
                        setIncidentSearch(e.target.value);
                        setIncidentPage(1);
                      }}
                      className="pl-8 h-8 text-xs bg-slate-50 border-slate-200"
                    />
                  </div>

                  <Select
                    value={incidentSeverity}
                    onValueChange={(val) => {
                      setIncidentSeverity(val);
                      setIncidentPage(1);
                    }}
                  >
                    <SelectTrigger className="h-8 text-xs w-32 bg-slate-50 border-slate-200">
                      <SelectValue placeholder="Severity" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Severities</SelectItem>
                      <SelectItem value="Critical">Critical</SelectItem>
                      <SelectItem value="Warning">Warning</SelectItem>
                      <SelectItem value="Routine">Routine</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select
                    value={incidentStatus}
                    onValueChange={(val) => {
                      setIncidentStatus(val);
                      setIncidentPage(1);
                    }}
                  >
                    <SelectTrigger className="h-8 text-xs w-32 bg-slate-50 border-slate-200">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Investigating">Investigating</SelectItem>
                      <SelectItem value="Resolved">Resolved</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Incidents Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] border-y border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">Clearance ID</th>
                      <th className="py-2.5 px-3">Detection Event</th>
                      <th className="py-2.5 px-3">Sector & Node</th>
                      <th className="py-2.5 px-3">Severity</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Assigned Officer</th>
                      <th className="py-2.5 px-3 text-right">Inspect</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedIncidents.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-slate-400 text-xs">
                          No matching incidents found for current search filters.
                        </td>
                      </tr>
                    ) : (
                      paginatedIncidents.map((inc) => (
                        <tr
                          key={inc.id}
                          onClick={() => handleOpenIncident(inc)}
                          className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                        >
                          <td className="py-3 px-3 font-mono font-bold text-slate-800">
                            {inc.incidentId}
                          </td>
                          <td className="py-3 px-3">
                            <span className="font-semibold text-slate-900 block">{inc.eventTitle}</span>
                            <span className="text-[11px] text-slate-400 font-mono">
                              {format(parseISO(inc.detectionTime), 'HH:mm:ss')} IST
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <span className="font-medium text-slate-700 block">{inc.location}</span>
                            <span className="text-[11px] text-slate-400 font-mono">{inc.cameraCode}</span>
                          </td>
                          <td className="py-3 px-3">
                            {inc.severity === 'Critical' ? (
                              <Badge variant="destructive" className="text-[10px]">Critical</Badge>
                            ) : inc.severity === 'Warning' || inc.severity === 'High' ? (
                              <Badge variant="warning" className="text-[10px]">Warning</Badge>
                            ) : (
                              <Badge variant="default" className="text-[10px]">Routine</Badge>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded border ${
                                inc.status === 'Resolved'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : inc.status === 'Investigating'
                                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                                  : 'bg-red-50 text-red-700 border-red-200'
                              }`}
                            >
                              {inc.status}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-slate-600">
                            {inc.assignedOfficer || 'Inspector R. K. Sharma'}
                          </td>
                          <td className="py-3 px-3 text-right">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 px-2 text-[11px] text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                            >
                              <Eye className="w-3.5 h-3.5 mr-1" /> View
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500">
                <span>
                  Page {incidentPage} of {totalPages}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={incidentPage <= 1}
                    onClick={() => setIncidentPage((p) => Math.max(1, p - 1))}
                    className="h-7 px-2.5 text-xs border-slate-200"
                  >
                    Previous
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={incidentPage >= totalPages}
                    onClick={() => setIncidentPage((p) => Math.min(totalPages, p + 1))}
                    className="h-7 px-2.5 text-xs border-slate-200"
                  >
                    Next
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* CATEGORY 6: GENERATED REPORTS ARCHIVE */}
          {/* ========================================================================= */}
          {activeCategory === 'archive' && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Generated Security Audits Archive
                  </h3>
                  <p className="text-xs text-slate-500">
                    Historical compliance reports, crowd density analytics, and shift handover exports
                  </p>
                </div>

                <Button
                  size="sm"
                  onClick={() => setIsGenerateDialogOpen(true)}
                  className="h-8 px-3 text-xs bg-blue-600 hover:bg-blue-700 text-white font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  Generate New Report
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {generatedReports.map((rep) => (
                  <div
                    key={rep.id}
                    className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs hover:shadow-sm transition-all space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          {rep.reportNumber}
                        </span>
                        <Badge variant="outline" className="text-[10px]">
                          {rep.type}
                        </Badge>
                      </div>

                      <h4 className="text-sm font-bold text-slate-900">{rep.name}</h4>
                      <p className="text-xs text-slate-500">
                        {rep.period} · Author: {rep.author}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] text-slate-400 font-mono">
                        {format(parseISO(rep.generatedAt), 'dd MMM yyyy')}
                      </span>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={handleExportCSV}
                          className="h-7 px-2 text-[11px] text-slate-600 border-slate-200"
                        >
                          <Download className="w-3 h-3 mr-1" /> CSV
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleViewReport(rep)}
                          className="h-7 px-2.5 text-[11px] bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
                        >
                          <Eye className="w-3 h-3 mr-1" /> View Report
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Incident Detail Full-Screen White Modal */}
      <IncidentDetailSheet
        alert={selectedIncident}
        isOpen={isIncidentSheetOpen}
        onClose={() => setIsIncidentSheetOpen(false)}
        onAlertUpdated={(updated) => {
          setSelectedIncident(updated);
          refreshData();
        }}
      />

      {/* Printable Report Preview Dialog */}
      <ViewReportDialog
        report={selectedReportToView}
        isOpen={isViewReportOpen}
        onClose={() => setIsViewReportOpen(false)}
      />

      {/* Generate Custom Report Dialog */}
      <GenerateReportDialog
        isOpen={isGenerateDialogOpen}
        onClose={() => setIsGenerateDialogOpen(false)}
        onReportGenerated={(newReport) => {
          reportService.getGeneratedReports().then((data) => setGeneratedReports(data));
          setSelectedReportToView(newReport);
          setIsViewReportOpen(true);
        }}
      />
    </div>
  );
};
