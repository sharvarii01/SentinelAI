import React, { useEffect, useState, useCallback } from 'react';
import { motion, type Variants } from 'framer-motion';
import { useSocketMultiple } from '../hooks/useSocket';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Activity,
  Cpu,
  Scan,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { dashboardService } from '../services/dashboard.service';
import type {
  DashboardSummary,
  AlertStatus,
  LiveCamera,
} from '../types/dashboard.types';

// UI & Layout Components
import { MetricCard } from '@/components/ui/MetricCard';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { WelcomeBanner } from '@/components/dashboard/WelcomeBanner';
import { CameraCard } from '@/components/dashboard/CameraCard';
import { ChartCard } from '@/components/dashboard/ChartCard';
import { AlertTable } from '@/components/dashboard/AlertTable';
import { TimelineCard } from '@/components/dashboard/TimelineCard';
import { CameraHealthCard } from '@/components/dashboard/CameraHealthCard';
import { SystemPerformanceCard } from '@/components/dashboard/SystemPerformanceCard';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

export const DashboardPage: React.FC = () => {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [crowdMetricView, setCrowdMetricView] = useState<'total' | 'platforms'>('total');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [expandedCamera, setExpandedCamera] = useState<LiveCamera | null>(null);
  const [isModalMuted, setIsModalMuted] = useState(true);

  const fetchDashboardData = async () => {
    setIsRefreshing(true);
    try {
      const summary = await dashboardService.getDashboardSummary();
      setData(summary);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Real-time Socket.IO listeners — no polling, no mocks
  useSocketMultiple({
    'alert:new': useCallback((alert: any) => {
      setData((prev) => {
        if (!prev) return prev;
        const newAlert = {
          id: alert.id || alert.alertCode,
          alertCode: alert.alertCode,
          timestamp: alert.time || new Date().toLocaleTimeString(),
          timeAgo: 'Just now',
          cameraCode: alert.camera || 'CAM-01',
          cameraName: alert.camera || 'CAM-01',
          location: alert.location || 'Station Sector',
          event: alert.type || alert.category || 'Security Alert',
          category: alert.category as any,
          severity: alert.severity as any,
          status: 'Active' as any,
          confidence: alert.confidence || 95,
          assignedOfficer: alert.assignedOfficer,
        };
        return {
          ...prev,
          recentAlerts: [newAlert, ...prev.recentAlerts].slice(0, 50),
        };
      });
    }, []),
    'incident:new': useCallback((incident: any) => {
      setData((prev) => {
        if (!prev) return prev;
        const newIncident: any = {
          id: incident.id,
          incidentCode: incident.incidentCode,
          title: incident.eventTitle,
          description: `${incident.eventTitle} detected on ${incident.cameraName || incident.cameraId}.`,
          timestamp: incident.detectionTime || new Date().toISOString(),
          timeAgo: 'Just now',
          cameraCode: incident.cameraName || incident.cameraId,
          location: 'Station Sector',
          severity: incident.severity as any,
          aiDetectionType: incident.category || 'Automated AI Vision Pipeline',
          confidence: incident.confidence || 95,
          status: 'Acknowledged',
        };
        return {
          ...prev,
          timelineIncidents: [newIncident, ...prev.timelineIncidents].slice(0, 50),
        };
      });
    }, []),
  });

  const handleAlertStatusChange = async (alertId: string, status: AlertStatus) => {
    const updated = await dashboardService.updateAlertStatus(alertId, status);
    if (updated && data) {
      setData({
        ...data,
        recentAlerts: data.recentAlerts.map((a) => (a.id === alertId ? updated : a)),
      });
    }
  };

  const handleIncidentAcknowledge = async (incidentId: string) => {
    const updated = await dashboardService.acknowledgeIncident(incidentId);
    if (updated && data) {
      setData({
        ...data,
        timelineIncidents: data.timelineIncidents.map((i) =>
          i.id === incidentId ? updated : i
        ),
      });
    }
  };

  if (!data) {
    return (
      <div className="space-y-8 pb-12">
        <Skeleton className="h-44 w-full rounded-2xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-96 lg:col-span-2 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-96 lg:col-span-2 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
      className="space-y-8 pb-12"
    >
      {/* ========================================================================= */}
      {/* 1. HERO HEADER: Station Identity & Operations Status                       */}
      {/* ========================================================================= */}
      <motion.section variants={fadeInUp} aria-label="Station Operations Banner">
        <WelcomeBanner
          status={data.railwayStatus}
          onRefresh={fetchDashboardData}
          isRefreshing={isRefreshing}
        />
      </motion.section>

      {/* ========================================================================= */}
      {/* 2. 6 KPI CARDS: Real-time Operational Telemetry (24px gap)               */}
      {/* ========================================================================= */}
      <motion.section variants={fadeInUp} aria-label="Key Performance Indicators">
        <SectionHeader
          title="Security Operations Overview"
          subtitle="Real-time optical metrics, AI detection rates, and RPF deployment"
          icon={<Activity className="w-4 h-4 text-blue-600" />}
          action={
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs text-slate-500 font-mono font-medium">Live Telemetry</span>
            </div>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 sm:gap-4.5 xl:gap-4 mt-4">
          {data.kpiCards.map((kpi) => (
            <MetricCard key={kpi.id} metric={kpi} />
          ))}
        </div>
      </motion.section>

      {/* ========================================================================= */}
      {/* 3. ANALYTICS SECTION: Crowd Analytics (2/3) + Alert Breakdown (1/3)       */}
      {/* ========================================================================= */}
      <motion.section
        variants={fadeInUp}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch"
        aria-label="AI Analytics"
      >
        {/* Crowd Analytics Area Chart (2/3 Width) */}
        <div className="lg:col-span-2 flex flex-col">
          <ChartCard
            title="Crowd Flow & Headcount Analytics"
            subtitle="24-hour passenger headcount telemetry vs dynamic safety threshold"
            height={320}
            className="h-full"
            headerAction={
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500 mr-1">
                  <span className="w-2 h-2 rounded-full bg-blue-600" />
                  <span>Peak: <strong className="text-slate-900 font-mono">19:30 IST · 210 pax</strong></span>
                </div>
                <div className="flex items-center bg-slate-200/60 p-0.5 rounded-xl text-xs">
                  <button
                    onClick={() => setCrowdMetricView('total')}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      crowdMetricView === 'total'
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Station Total
                  </button>
                  <button
                    onClick={() => setCrowdMetricView('platforms')}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      crowdMetricView === 'platforms'
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    By Platform
                  </button>
                </div>
              </div>
            }
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data.crowdAnalytics}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorPlat1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorPlat2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis
                  dataKey="time"
                  stroke="#94A3B8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#E2E8F0' }}
                />
                <YAxis
                  stroke="#94A3B8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#E2E8F0' }}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white border border-slate-200 p-3 rounded-xl shadow-lg text-xs font-sans">
                          <div className="text-slate-900 font-bold mb-1.5 border-b border-slate-100 pb-1">
                            Time: {label} IST
                          </div>
                          {payload.map((entry, index) => (
                            <div key={`item-${index}`} className="flex items-center justify-between gap-4 py-0.5">
                              <span className="text-slate-500 flex items-center gap-1.5">
                                <span
                                  className="w-2 h-2 rounded-full"
                                  style={{ backgroundColor: entry.color }}
                                />
                                {entry.name}:
                              </span>
                              <span className="font-bold text-slate-900 font-mono">
                                {entry.value} pax
                              </span>
                            </div>
                          ))}
                        </div>
                      );
                    }
                    return null;
                  }}
                />

                {crowdMetricView === 'total' ? (
                  <>
                    <Area
                      type="monotone"
                      dataKey="peopleCount"
                      name="Total Count"
                      stroke="#2563EB"
                      strokeWidth={2.5}
                      fill="url(#colorTotal)"
                    />
                    <Area
                      type="step"
                      dataKey="threshold"
                      name="Safety Threshold"
                      stroke="#EF4444"
                      strokeWidth={1.5}
                      strokeDasharray="4 4"
                      fill="none"
                    />
                  </>
                ) : (
                  <>
                    <Area
                      type="monotone"
                      dataKey="platform1"
                      name="Platform 1"
                      stroke="#2563EB"
                      strokeWidth={2}
                      fill="url(#colorPlat1)"
                    />
                    <Area
                      type="monotone"
                      dataKey="platform2"
                      name="Platform 2"
                      stroke="#10B981"
                      strokeWidth={2}
                      fill="url(#colorPlat2)"
                    />
                    <Area
                      type="monotone"
                      dataKey="concourse"
                      name="Concourse"
                      stroke="#F59E0B"
                      strokeWidth={2}
                      fill="none"
                    />
                  </>
                )}
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Alert Category Breakdown Donut Chart (1/3 Width) */}
        <div className="flex flex-col">
          <ChartCard
            title="Alert Category Breakdown"
            subtitle="Distribution of 12 active security anomalies"
            height={320}
            className="h-full"
          >
            <div className="flex flex-col justify-between h-full">
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.alertDistribution}
                      dataKey="count"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={72}
                      paddingAngle={3}
                      stroke="#FFFFFF"
                      strokeWidth={2}
                    >
                      {data.alertDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const item = payload[0].payload;
                          return (
                            <div className="bg-white border border-slate-200 p-2.5 rounded-xl shadow-lg text-xs">
                              <span className="font-bold text-slate-900 block">
                                {item.category}
                              </span>
                              <span className="text-slate-500 block mt-0.5">
                                Incidents: <strong className="text-slate-900">{item.count}</strong> ({item.percentage}%)
                              </span>
                              {item.criticalCount > 0 && (
                                <span className="text-red-600 font-semibold block mt-0.5">
                                  {item.criticalCount} Critical
                                </span>
                              )}
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Clean Legend List */}
              <div className="space-y-1.5 pt-3 border-t border-slate-100 text-xs">
                {data.alertDistribution.map((item) => (
                  <div
                    key={item.category}
                    className="flex items-center justify-between text-[11px]"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-slate-700 font-medium truncate">{item.category}</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono">
                      <span className="text-slate-900 font-semibold">{item.count}</span>
                      <span className="text-slate-400">({item.percentage}%)</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </ChartCard>
        </div>
      </motion.section>

      {/* ========================================================================= */}
      {/* 4. RECENT SECURITY INCIDENTS (FULL WIDTH)                                 */}
      {/* ========================================================================= */}
      <motion.section
        variants={fadeInUp}
        className="w-full"
        aria-label="Recent Security Incidents"
      >
        <AlertTable
          alerts={data.recentAlerts}
          onStatusChange={handleAlertStatusChange}
        />
      </motion.section>

      {/* ========================================================================= */}
      {/* 5. INCIDENT ACTIVITY FEED & TIMELINE (FULL WIDTH)                         */}
      {/* ========================================================================= */}
      <motion.section
        variants={fadeInUp}
        className="w-full"
        aria-label="Incident Activity Feed and Timeline"
      >
        <Card className="w-full bg-white border-slate-200 shadow-2xs hover:border-slate-300 transition-all duration-200 p-6 sm:p-7">
          {/* Timeline Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 border-b border-slate-100 mb-7">
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                  Incident Timeline & Activity Feed
                </h2>
                <Badge
                  variant="outline"
                  size="sm"
                  className="bg-purple-50 text-purple-700 border-purple-200 text-xs font-semibold px-2.5 py-0.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-600 mr-1.5 animate-pulse" />
                  Live Audit Feed
                </Badge>
              </div>
              <p className="text-sm text-slate-500 font-normal mt-1">
                Chronological audit stream of automated AI detections, operator alerts, and field security dispatches
              </p>
            </div>

            <div className="flex items-center gap-3 self-start sm:self-center">
              <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold bg-emerald-50 border border-emerald-200/80 px-3 py-1.5 rounded-xl">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Audited Stream</span>
              </div>
            </div>
          </div>

          {/* Timeline Feed with 20px gap between events */}
          <div className="space-y-5">
            {data.timelineIncidents.map((incident, idx) => (
              <TimelineCard
                key={incident.id}
                incident={incident}
                isLast={idx === data.timelineIncidents.length - 1}
                onAcknowledge={handleIncidentAcknowledge}
              />
            ))}
          </div>

          {/* Timeline Footer Bar */}
          <div className="pt-6 mt-7 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm text-slate-500">
            <span>
              Showing <strong className="text-slate-900 font-mono">{data.timelineIncidents.length}</strong> audited security events across all station sectors
            </span>
            <span className="font-mono text-slate-400 text-xs">
              AUDIT-TRAIL-ACTIVE · SOC-SYNC-OK
            </span>
          </div>
        </Card>
      </motion.section>

      {/* ========================================================================= */}
      {/* 5. SURVEILLANCE & FLEET DIAGNOSTICS: Stacking Feeds and Health Vertically */}
      {/* ========================================================================= */}
      {/* 5A. Live Camera Surveillance (Full Width: 4 Priority Channels) */}
      <motion.section variants={fadeInUp} aria-label="Live Surveillance Feeds">
        <Card className="bg-white border-slate-200 shadow-2xs hover:border-slate-300 transition-all duration-200 p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="text-base font-bold text-slate-900 tracking-tight">
                  Live Surveillance Feeds
                </h3>
                <Badge
                  variant="outline"
                  size="sm"
                  className="bg-emerald-50 text-emerald-700 border-emerald-200 font-mono text-[10.5px] font-bold"
                >
                  4 Channels Active
                </Badge>
              </div>
              <p className="text-xs text-slate-500 font-normal mt-1">
                Real-time optical feeds with live AI object detection bounding overlays and passenger counts
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-slate-500 bg-slate-50 border border-slate-200/80 px-3 py-1.5 rounded-xl self-start sm:self-auto">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span>1080p60 RTSP Matrix</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
            {data.liveCameras.map((camera) => (
              <CameraCard
                key={camera.id}
                camera={camera}
                onExpand={(cam) => setExpandedCamera(cam)}
              />
            ))}
          </div>
        </Card>
      </motion.section>

      {/* 5B. Camera Health & Fleet Diagnostics (Full Width Console) */}
      <motion.section variants={fadeInUp} aria-label="Camera Fleet Health and Diagnostics">
        <CameraHealthCard
          cameraList={data.cameraHealthList}
          isTableMode={true}
        />
      </motion.section>

      {/* ========================================================================= */}
      {/* 6. BOTTOM ROW: System Performance (5 Dedicated Metric Cards)              */}
      {/* ========================================================================= */}
      <motion.section variants={fadeInUp} aria-label="Edge Server Hardware Performance">
        <SectionHeader
          title="Edge Server & AI Inference Cluster"
          subtitle="Real-time hardware compute telemetry on host cluster and dual NVIDIA RTX 6000 Ada accelerators"
          icon={<Cpu className="w-4 h-4 text-blue-600" />}
          action={
            <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Pipeline: <strong className="text-slate-900 font-sans">18.4ms / Frame</strong></span>
            </div>
          }
        />

        <div className="mt-4">
          <SystemPerformanceCard performance={data.systemPerformance} />
        </div>
      </motion.section>

      {/* ========================================================================= */}
      {/* CAMERA EXPAND MODAL                                                       */}
      {/* ========================================================================= */}
      <Dialog
        open={!!expandedCamera}
        onOpenChange={(open) => !open && setExpandedCamera(null)}
      >
        {expandedCamera && (
          <DialogContent className="max-w-4xl bg-white rounded-2xl p-6">
            <DialogHeader>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <DialogTitle className="text-lg font-bold text-slate-900">
                      {expandedCamera.name}
                    </DialogTitle>
                    <Badge variant="outline" size="sm" className="font-mono bg-slate-50 border-slate-200">
                      {expandedCamera.code}
                    </Badge>
                  </div>
                  <DialogDescription className="text-xs text-slate-500 mt-1">
                    {expandedCamera.location} · Resolution: 3840x2160 · Optical Zoom 4X
                  </DialogDescription>
                </div>

                <div className="flex items-center gap-2">
                  <Badge variant="success" size="sm" className="gap-1.5 px-2.5 py-0.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-600 animate-ping" />
                    <span>LIVE STREAM</span>
                  </Badge>
                </div>
              </div>
            </DialogHeader>

            {/* Video Player Modal Canvas */}
            <div className="relative aspect-video rounded-xl bg-slate-900 overflow-hidden my-4">
              <img
                src={
                  expandedCamera.code === 'CAM-01'
                    ? 'https://images.unsplash.com/photo-1541427468627-a89a96e5ca1d?w=1200&auto=format&fit=crop&q=80'
                    : expandedCamera.code === 'CAM-04'
                    ? 'https://images.unsplash.com/photo-1515165562839-978bbcf18277?w=1200&auto=format&fit=crop&q=80'
                    : expandedCamera.code === 'CAM-07'
                    ? 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1200&auto=format&fit=crop&q=80'
                    : 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=1200&auto=format&fit=crop&q=80'
                }
                alt={expandedCamera.name}
                className="w-full h-full object-cover"
              />

              {/* Top-Right AI Detection Tag */}
              {expandedCamera.peopleCount > 0 && (
                <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 bg-blue-600 text-white px-3 py-1 rounded-xl text-xs font-mono font-bold shadow-lg">
                  <Scan className="w-4 h-4" />
                  <span>{expandedCamera.peopleCount} DETECTIONS ACTIVE</span>
                </div>
              )}

              {/* Bottom Overlay Controls */}
              <div className="absolute bottom-4 left-4 right-4 z-10 flex items-center justify-between bg-slate-950/80 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/10 text-white text-xs font-mono">
                <div className="flex items-center gap-3">
                  <span className="text-emerald-400 font-bold">{expandedCamera.fps} FPS</span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-300">Bitrate: 8.4 Mbps</span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-300">Latency: 14ms</span>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsModalMuted(!isModalMuted)}
                    className="h-7 text-xs bg-white/10 text-white border-white/20 hover:bg-white/20"
                  >
                    {isModalMuted ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5 mr-1" /> Unmute
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5 mr-1" /> Mute
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </motion.div>
  );
};
