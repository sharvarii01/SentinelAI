import React, { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  Legend,
} from 'recharts';
import {
  ShieldCheck,
  Percent,
  Clock,
  Sparkles,
  TrendingUp,
  Activity,
  AlertTriangle,
  Camera,
  MapPin,
  Cpu,
  ArrowUpRight,
} from 'lucide-react';
import type { RecentAlert } from '../../types/dashboard.types';

interface AlertStatisticsProps {
  alerts: RecentAlert[];
}

export const AlertStatistics: React.FC<AlertStatisticsProps> = ({ alerts }) => {
  // 1. Calculations & Summaries for Metric widgets
  const avgConfidence = useMemo(() => {
    if (alerts.length === 0) return 92;
    const sum = alerts.reduce((acc, curr) => acc + (curr.confidence || 0), 0);
    return Math.round(sum / alerts.length);
  }, [alerts]);

  const falsePositiveRate = '2.4%';
  const averageResolutionTime = '04m 32s';
  const inferenceAccuracy = '98.6%';

  // 2. Data Mapping for Severity Pie Chart
  const severityData = useMemo(() => {
    const counts: Record<string, number> = { Critical: 0, High: 0, Medium: 0, Low: 0 };
    alerts.forEach((a) => {
      const sev = a.severity;
      if (counts[sev] !== undefined) {
        counts[sev]++;
      }
    });

    // Fallback counts if alerts list is small
    const criticalVal = counts.Critical || 4;
    const highVal = counts.High || 3;
    const medVal = counts.Medium || 3;
    const lowVal = counts.Low || 2;

    return [
      { name: 'Critical', value: criticalVal, color: '#EF4444' }, // Red
      { name: 'High', value: highVal, color: '#F97316' }, // Orange
      { name: 'Medium', value: medVal, color: '#F59E0B' }, // Yellow/Amber
      { name: 'Low', value: lowVal, color: '#10B981' }, // Green
    ];
  }, [alerts]);

  const totalSeverityCount = useMemo(() => {
    return severityData.reduce((acc, curr) => acc + curr.value, 0);
  }, [severityData]);

  // 3. Data Mapping for Alert Categories (Type)
  const categoryData = useMemo(() => {
    const catCounts: Record<string, number> = {};
    alerts.forEach((a) => {
      const cat = a.category || 'Other';
      catCounts[cat] = (catCounts[cat] || 0) + 1;
    });

    const defaultCategories = [
      { name: 'Restricted Area', color: '#EF4444', defaultVal: 5 },
      { name: 'Abandoned Bag', color: '#F97316', defaultVal: 4 },
      { name: 'Overcrowding', color: '#3B82F6', defaultVal: 3 },
      { name: 'Loitering', color: '#F59E0B', defaultVal: 3 },
      { name: 'Trespassing', color: '#8B5CF6', defaultVal: 2 },
    ];

    const defaultData = defaultCategories.map((c) => ({
      name: c.name,
      value: catCounts[c.name] || c.defaultVal,
      color: c.color,
    }));

    return defaultData.sort((a, b) => b.value - a.value);
  }, [alerts]);

  // 4. Data Mapping for Camera Incidents
  const cameraData = useMemo(() => {
    const counts: Record<string, number> = {};
    alerts.forEach((a) => {
      if (a.cameraCode) {
        counts[a.cameraCode] = (counts[a.cameraCode] || 0) + 1;
      }
    });

    return [
      { name: 'CAM-09 (Hall East)', value: counts['CAM-09'] || 6, location: 'Waiting Hall' },
      { name: 'CAM-AA (Escalator)', value: counts['CAM-AA'] || 5, location: 'Concourse' },
      { name: 'CAM-12 (South Yard)', value: counts['CAM-12'] || 4, location: 'Track Siding' },
      { name: 'CAM-A1 (Coach S4)', value: counts['CAM-A1'] || 3, location: 'Platform 1' },
      { name: 'CAM-04 (Main Gate)', value: counts['CAM-04'] || 2, location: 'Entrance' },
    ];
  }, [alerts]);

  // 5. Weekly/Monthly Trends
  const monthlyTrendData = [
    { month: 'Mar', alerts: 140, resolved: 135 },
    { month: 'Apr', alerts: 185, resolved: 178 },
    { month: 'May', alerts: 210, resolved: 202 },
    { month: 'Jun', alerts: 165, resolved: 161 },
    { month: 'Jul', alerts: 195, resolved: 190 },
    { month: 'Aug', alerts: 248, resolved: 236 },
  ];

  const weeklyTrendData = [
    { day: 'Mon', Critical: 4, High: 8, Medium: 12, Low: 6 },
    { day: 'Tue', Critical: 6, High: 10, Medium: 8, Low: 9 },
    { day: 'Wed', Critical: 2, High: 14, Medium: 10, Low: 7 },
    { day: 'Thu', Critical: 8, High: 12, Medium: 15, Low: 11 },
    { day: 'Fri', Critical: 5, High: 9, Medium: 11, Low: 8 },
    { day: 'Sat', Critical: 10, High: 18, Medium: 20, Low: 14 },
    { day: 'Sun', Critical: 3, High: 7, Medium: 9, Low: 5 },
  ];

  // Custom tooltip styling
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 text-white p-2.5 rounded-xl shadow-lg border border-slate-800 text-xs space-y-1">
          <p className="font-bold text-slate-200">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={`item-${index}`} className="flex items-center justify-between gap-3 text-[11px]">
              <span style={{ color: entry.color }}>{entry.name}:</span>
              <span className="font-mono font-bold">{entry.value}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-5 font-sans">
      {/* 1. Top Smart Statistics KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Metric 1 */}
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-3.5 shadow-2xs hover:shadow-xs transition-all flex items-center justify-between">
          <div className="space-y-1">
            <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Average AI Confidence
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold text-slate-900 font-sans tracking-tight">
                {avgConfidence}%
              </span>
              <span className="text-[11px] font-semibold text-emerald-600 inline-flex items-center">
                <ArrowUpRight className="w-3 h-3" /> +1.2%
              </span>
            </div>
            <span className="block text-[10px] text-emerald-600 font-semibold">
              99.4% threshold stability
            </span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
            <Sparkles className="w-4.5 h-4.5" />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-3.5 shadow-2xs hover:shadow-xs transition-all flex items-center justify-between">
          <div className="space-y-1">
            <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Avg Response Time
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold text-slate-900 font-sans tracking-tight">
                {averageResolutionTime}
              </span>
              <span className="text-[11px] font-semibold text-emerald-600 inline-flex items-center">
                <ArrowUpRight className="w-3 h-3" /> -34s
              </span>
            </div>
            <span className="block text-[10px] text-emerald-600 font-semibold">
              Improvement vs last week
            </span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600 shrink-0">
            <Clock className="w-4.5 h-4.5" />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-3.5 shadow-2xs hover:shadow-xs transition-all flex items-center justify-between">
          <div className="space-y-1">
            <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              False Positive Rate
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold text-slate-900 font-sans tracking-tight">
                {falsePositiveRate}
              </span>
              <span className="text-[11px] font-semibold text-emerald-600 inline-flex items-center">
                Target &lt; 3%
              </span>
            </div>
            <span className="block text-[10px] text-slate-400 font-medium">
              Within safety margin
            </span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
            <Percent className="w-4.5 h-4.5" />
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-3.5 shadow-2xs hover:shadow-xs transition-all flex items-center justify-between">
          <div className="space-y-1">
            <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Inference Accuracy
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold text-slate-900 font-sans tracking-tight">
                {inferenceAccuracy}
              </span>
              <span className="text-[11px] font-semibold text-emerald-600 inline-flex items-center">
                Verified
              </span>
            </div>
            <span className="block text-[10px] text-emerald-600 font-semibold">
              Validated by RPF feedback
            </span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
            <ShieldCheck className="w-4.5 h-4.5" />
          </div>
        </div>
      </div>

      {/* 2. Grid Row 1: Severity (Pie) & Category (Horizontal Bar) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Severity Donut Card */}
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-4.5 shadow-2xs flex flex-col justify-between">
          <div className="border-b border-slate-100 pb-3 mb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Alerts by Severity Level
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Current distribution of alert classifications</p>
          </div>

          <div className="flex items-center justify-between gap-3 my-auto">
            {/* Donut Chart with Center Label */}
            <div className="relative w-44 h-44 shrink-0 mx-auto">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={severityData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={68}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {severityData.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-lg font-bold text-slate-900 leading-tight">{totalSeverityCount}</span>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Alerts</span>
              </div>
            </div>

            {/* Severity Legend */}
            <div className="flex-1 space-y-2 text-xs border-l border-slate-100 pl-4">
              {severityData.map((item, idx) => {
                const pct = Math.round((item.value / (totalSeverityCount || 1)) * 100);
                return (
                  <div key={idx} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="text-slate-700 font-medium">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-slate-900">{item.value}</span>
                      <span className="text-[10px] text-slate-400 font-mono">({pct}%)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-2.5 mt-2 text-[11px] text-slate-500 flex items-center justify-between">
            <span>Critical & High: <strong className="text-rose-600 font-semibold">{severityData[0].value + severityData[1].value} Incidents</strong></span>
            <span className="text-emerald-600 font-semibold">Low Threat Dominant</span>
          </div>
        </div>

        {/* Category Breakdown (Horizontal Bar Chart) */}
        <div className="lg:col-span-2 bg-white border border-[#E5E7EB] rounded-xl p-4.5 shadow-2xs flex flex-col justify-between">
          <div className="border-b border-slate-100 pb-3 mb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-500" />
              Incidents by AI Model Category
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Top security trigger classifications from YOLOv8 neural network</p>
          </div>

          <div className="w-full h-56">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={categoryData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
                <XAxis type="number" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis dataKey="name" type="category" stroke="#64748B" fontSize={11} width={110} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" name="Incidents" radius={[0, 6, 6, 0]} barSize={16}>
                  {categoryData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="border-t border-slate-100 pt-2.5 mt-1 text-[11px] text-slate-500 flex items-center justify-between">
            <span>Most Active: <strong className="text-slate-800 font-semibold">{categoryData[0]?.name}</strong> ({categoryData[0]?.value} triggers)</span>
            <span className="font-mono text-blue-600 font-semibold">5 Active AI Pipelines</span>
          </div>
        </div>
      </div>

      {/* 3. Grid Row 2: Weekly Threat Levels & Monthly Incident Audits */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Weekly Severity breakdown (Stacked Bar) */}
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-4.5 shadow-2xs flex flex-col justify-between">
          <div className="border-b border-slate-100 pb-3 mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                Weekly Threat Levels
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Daily alert counts broken down by classification severity</p>
            </div>
            <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">Last 7 Days</span>
          </div>

          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={weeklyTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="day" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="Critical" stackId="a" fill="#EF4444" radius={[0, 0, 0, 0]} />
                <Bar dataKey="High" stackId="a" fill="#F97316" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Medium" stackId="a" fill="#F59E0B" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Low" stackId="a" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Trend Area Chart */}
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-4.5 shadow-2xs flex flex-col justify-between">
          <div className="border-b border-slate-100 pb-3 mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-500" />
                Monthly Incident Audits
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Comparison of total generated alerts versus resolved cases</p>
            </div>
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-lg">95.2% Resolved</span>
          </div>

          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={monthlyTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorAlerts" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Area
                  type="monotone"
                  dataKey="alerts"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorAlerts)"
                  name="Total Generated"
                />
                <Area
                  type="monotone"
                  dataKey="resolved"
                  stroke="#10B981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorResolved)"
                  name="Successfully Cleared"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 4. Grid Row 3: Top Cameras, High-Risk Zones, AI Trend Intelligence */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Top Active Cameras */}
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-4.5 shadow-2xs flex flex-col justify-between">
          <div className="border-b border-slate-100 pb-3 mb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Camera className="w-4 h-4 text-purple-500" />
              Top Active CCTV Sensors
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Fleet cameras triggering the most security flags</p>
          </div>

          <div className="w-full h-52">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={cameraData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={9.5} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" name="Incidents" fill="#8B5CF6" radius={[4, 4, 0, 0]} barSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Highest Risk Zones Card */}
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-4.5 shadow-2xs flex flex-col justify-between">
          <div className="border-b border-slate-100 pb-3 mb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-rose-500" />
              Top High-Risk Station Zones
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Critical risk hot-spots detected in the last 30 days</p>
          </div>

          <div className="space-y-2.5 text-xs my-auto">
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-800 block">1. Track Perimeter South Yard</span>
                <span className="text-[10px] text-slate-400">Restricted zone vector breach</span>
              </div>
              <span className="font-mono text-xs text-rose-600 font-bold bg-rose-50 border border-rose-100 px-2 py-0.5 rounded-md">
                14 Incidents
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-800 block">2. Platform 1 North Concourse</span>
                <span className="text-[10px] text-slate-400">Peak hour overcrowding line</span>
              </div>
              <span className="font-mono text-xs text-orange-600 font-bold bg-orange-50 border border-orange-100 px-2 py-0.5 rounded-md">
                11 Incidents
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-800 block">3. General Ticketing Queue</span>
                <span className="text-[10px] text-slate-400">Unattended baggage detection</span>
              </div>
              <span className="font-mono text-xs text-amber-600 font-bold bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-md">
                8 Incidents
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-800 block">4. Waiting Hall Escalators</span>
                <span className="text-[10px] text-slate-400">Loitering & luggage obstruction</span>
              </div>
              <span className="font-mono text-xs text-blue-600 font-bold bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-md">
                6 Incidents
              </span>
            </div>
          </div>
        </div>

        {/* AI Trend Intelligence Card */}
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-4.5 shadow-2xs flex flex-col justify-between">
          <div className="border-b border-slate-100 pb-3 mb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-blue-600" />
              AI Trend Intelligence
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Automated diagnostic & dispatch recommendations</p>
          </div>

          <div className="space-y-3 my-auto">
            <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-3 text-xs text-slate-700 leading-relaxed">
              <span className="font-bold text-blue-900 block mb-1">Crowd Surge Pattern Detected</span>
              <strong>Overcrowding</strong> remains the most frequent warning pattern, peaking daily during <strong>08:00 - 10:00</strong> and <strong>18:00 - 20:00</strong>. RPF crowd patrols are recommended for Platform 1.
            </div>

            <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl p-2.5 text-xs text-slate-700 flex items-center justify-between">
              <span className="font-semibold text-emerald-900">False Positives: Reduced by 42%</span>
              <span className="font-mono text-[10px] text-emerald-700 bg-white px-2 py-0.5 rounded border border-emerald-200">v8.4.1</span>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-2.5 mt-3 text-[10px] text-slate-500 font-semibold flex items-center justify-between">
            <span>Model: YOLOv8-Railway-SOC</span>
            <span className="text-blue-600 font-bold hover:underline cursor-pointer">Export Analytics Report</span>
          </div>
        </div>
      </div>
    </div>
  );
};
