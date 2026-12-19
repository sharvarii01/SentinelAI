import React, { useState, useEffect } from 'react';
import { 
  RefreshCw, 
  Download, 
  Map, 
  TrendingUp, 
  Activity, 
  Cpu, 
  ShieldCheck, 
  Layers, 
  Clock, 
} from 'lucide-react';
import { MetricCard } from '../components/ui/MetricCard';
import type { KPIMetric } from '../types/dashboard.types';
import {
  LiveStationOverview,
  LiveHeatmap,
  ChartsSection,
  PlatformAnalyticsTable,
  AIInsightsPanel,
  LiveAlertsPanel,
  CameraStatusPanel,
  IncidentTimeline,
  SmartFilters,
} from '../components/crowd-analytics/CrowdAnalyticsComponents';
import type {
  PlatformData,
  Insight,
} from '../components/crowd-analytics/CrowdAnalyticsComponents';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { SectionHeader } from '../components/ui/SectionHeader';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';
import { crowdService } from '../services/crowd.service';
import { reportService } from '../services/report.service';
import { socketService } from '../services/socket.service';

export const CrowdAnalyticsPage: React.FC = () => {
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString('en-US', { hour12: false }));
  const [kpis, setKpis] = useState<KPIMetric[]>([]);
  const [platforms, setPlatforms] = useState<PlatformData[]>([]);
  const [densityData, setDensityData] = useState<{ time: string; passengers: number }[]>([]);
  const [flowData, setFlowData] = useState<{ period: string; flow: number }[]>([]);
  const [zoneData, setZoneData] = useState<{ name: string; value: number; color: string }[]>([]);
  const [trendData, setTrendData] = useState<{ day: string; crowd: number }[]>([]);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'spatial' | 'flows' | 'platforms' | 'intelligence'>('overview');

  const loadData = async () => {
    setIsRefreshing(true);
    try {
      const data = await crowdService.getCrowdSummary();
      if (data) {
        if (Array.isArray(data.kpis)) {
          setKpis(data.kpis);
        }
        if (Array.isArray(data.platforms)) {
          setPlatforms(data.platforms);
        }
        if (Array.isArray(data.density24h || data.hourlyDensity)) {
          setDensityData(data.density24h || data.hourlyDensity);
        }
        if (Array.isArray(data.flowData)) {
          setFlowData(data.flowData);
        }
        if (Array.isArray(data.zoneData || data.zoneDistribution)) {
          setZoneData(data.zoneData || data.zoneDistribution);
        }
        if (Array.isArray(data.weeklyTrend || data.trendData)) {
          setTrendData(data.weeklyTrend || data.trendData);
        }
        if (Array.isArray(data.aiInsights || data.insights)) {
          setInsights(data.aiInsights || data.insights);
        }
      }
    } catch (err) {
      console.error('Error fetching crowd analytics:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();

    // Real-time socket listener for live camera telemetry
    // Updates platform table directly in React state — no DB round-trip
    const unsubTelemetry = socketService.subscribe('camera:telemetry', (data: any) => {
      if (data && data.cameraId && typeof data.peopleCount === 'number') {
        const camId = (data.cameraId || '').toUpperCase();
        setPlatforms(prevPlatforms => {
          return prevPlatforms.map(p => {
            if (p.id.toUpperCase() === camId || p.camera.toUpperCase() === camId) {
              const people = data.peopleCount;
              const capacity = p.capacity || 120;
              const occupancy = capacity > 0 ? Math.min(100, Math.round((people / capacity) * 100)) : 0;
              let status: any = 'Low';
              if (occupancy > 80 || people >= 15) status = 'Critical';
              else if (occupancy > 50 || people >= 10) status = 'Busy';
              else if (occupancy > 30 || people >= 5) status = 'Moderate';

              return {
                ...p,
                people,
                occupancy,
                status,
                trend: people >= 12 ? 'up-fast' : people > 5 ? 'up' : 'neutral',
                lastUpdate: new Date().toLocaleTimeString('en-US', { hour12: false }),
              };
            }
            return p;
          });
        });
      }
    });

    // NOTE: crowd:updated intentionally NOT subscribed here.
    // Previously it triggered loadData() (4+ DB queries) on every telemetry cycle.
    // Platform state is now maintained directly via camera:telemetry above.

    const timeInterval = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString('en-US', { hour12: false }));
    }, 1000);
    
    return () => {
      unsubTelemetry();
      clearInterval(timeInterval);
    };
  }, []);

  const handleExport = async () => {
    try {
      await reportService.exportReports('crowd-analytics', 'csv');
      toast.success('Crowd analytics telemetry report exported (CSV)');
    } catch (err) {
      toast.error('Failed exporting crowd report');
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 pb-16 font-sans">
      {/* 1. HERO HEADER CARD */}
      <Card className="p-6 sm:p-7 border-slate-200 shadow-2xs rounded-2xl bg-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight">
              Crowd Density Analytics & Spatial Heatmap
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 max-w-3xl leading-relaxed">
              Real-time YOLOv8 neural pedestrian headcount, capacity threshold warnings, and GIS density projection across all station sectors.
            </p>
          </div>

          {/* Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <div className="text-xs font-mono text-slate-700 font-bold bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-center shadow-2xs flex items-center justify-center gap-2">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              {currentTime}
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline"
                size="sm"
                onClick={loadData}
                disabled={isRefreshing}
                className="font-semibold bg-white text-xs text-slate-700 border-slate-200 hover:bg-slate-50 h-10 px-4 rounded-xl shadow-2xs cursor-pointer"
              >
                <RefreshCw className={cn("w-3.5 h-3.5 mr-1.5", isRefreshing && "animate-spin text-blue-600")} />
                Refresh
              </Button>
              <Button
                size="sm"
                onClick={handleExport}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs h-10 px-4 rounded-xl shadow-2xs cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 mr-1.5" />
                Export Report
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* 2. SMART FILTERS TOOLBAR */}
      <SmartFilters />

      {/* 3. TOP KPI SUMMARY CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
        {kpis.map(kpi => (
          <MetricCard key={kpi.id} metric={kpi} />
        ))}
      </div>

      {/* 4. MODULAR VIEW NAVIGATION TABS */}
      <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val as any)} className="w-full space-y-6 sm:space-y-8">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <TabsList className="bg-slate-100 p-1 rounded-xl h-auto gap-1">
            <TabsTrigger value="overview" className="text-xs font-semibold px-3.5 py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-2xs">
              <Layers className="w-3.5 h-3.5 mr-1.5" />
              All Overview
            </TabsTrigger>
            <TabsTrigger value="spatial" className="text-xs font-semibold px-3.5 py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-2xs">
              <Map className="w-3.5 h-3.5 mr-1.5" />
              Spatial Heatmap
            </TabsTrigger>
            <TabsTrigger value="flows" className="text-xs font-semibold px-3.5 py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-2xs">
              <TrendingUp className="w-3.5 h-3.5 mr-1.5" />
              Passenger Flows
            </TabsTrigger>
            <TabsTrigger value="platforms" className="text-xs font-semibold px-3.5 py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-2xs">
              <Activity className="w-3.5 h-3.5 mr-1.5" />
              Platform Fleet
            </TabsTrigger>
            <TabsTrigger value="intelligence" className="text-xs font-semibold px-3.5 py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-2xs">
              <Cpu className="w-3.5 h-3.5 mr-1.5" />
              AI & Alerts
            </TabsTrigger>
          </TabsList>

          <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-slate-500 font-medium font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Active Feed: Platform 1-6
          </span>
        </div>

        {/* TAB 1: ALL OVERVIEW */}
        <TabsContent value="overview" className="space-y-8 mt-0 focus-visible:outline-none">
          {/* Section 1: Live Station Dynamics & Heatmap */}
          <div className="space-y-4">
            <SectionHeader
              title="Spatial Density & Real-Time GIS Heatmap"
              subtitle="Live camera-synced headcount distribution and GIS heatmap projection"
              icon={<Map className="w-4 h-4 text-blue-600" />}
            />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <LiveStationOverview platforms={platforms} />
              <LiveHeatmap platforms={platforms} />
            </div>
          </div>

          {/* Section 2: Flow Dynamics & Trends */}
          <div className="space-y-4">
            <SectionHeader
              title="Longitudinal Flow Dynamics & Surge Curves"
              subtitle="Multi-period passenger ingress, outflow, and weekly footfall comparison"
              icon={<TrendingUp className="w-4 h-4 text-emerald-600" />}
            />
            <ChartsSection 
              densityData={densityData} 
              flowData={flowData} 
              zoneData={zoneData} 
              trendData={trendData} 
            />
          </div>

          {/* Section 3: Platform Telemetry Details */}
          <div className="space-y-4">
            <PlatformAnalyticsTable platforms={platforms} />
          </div>

          {/* Section 4: AI Insights & Security Alerts */}
          <div className="space-y-4">
            <SectionHeader
              title="AI Intelligence & Immediate Operations"
              subtitle="Predictive capacity alerts and automated security dispatch notifications"
              icon={<ShieldCheck className="w-4 h-4 text-purple-600" />}
            />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <AIInsightsPanel insights={insights} />
              <LiveAlertsPanel />
            </div>
          </div>

          {/* Section 5: Fleet Health & Chronological Audit */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <IncidentTimeline />
              <CameraStatusPanel />
            </div>
          </div>
        </TabsContent>

        {/* TAB 2: SPATIAL HEATMAP DEDICATED */}
        <TabsContent value="spatial" className="space-y-6 mt-0 focus-visible:outline-none">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5">
              <LiveStationOverview platforms={platforms} />
            </div>
            <div className="lg:col-span-7">
              <LiveHeatmap platforms={platforms} />
            </div>
          </div>
        </TabsContent>

        {/* TAB 3: PASSENGER FLOW DEDICATED */}
        <TabsContent value="flows" className="space-y-6 mt-0 focus-visible:outline-none">
          <ChartsSection 
            densityData={densityData} 
            flowData={flowData} 
            zoneData={zoneData} 
            trendData={trendData} 
          />
        </TabsContent>

        {/* TAB 4: PLATFORM FLEET DEDICATED */}
        <TabsContent value="platforms" className="space-y-6 mt-0 focus-visible:outline-none">
          <PlatformAnalyticsTable platforms={platforms} />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <CameraStatusPanel />
            <IncidentTimeline />
          </div>
        </TabsContent>

        {/* TAB 5: AI INTELLIGENCE & ALERTS DEDICATED */}
        <TabsContent value="intelligence" className="space-y-6 mt-0 focus-visible:outline-none">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AIInsightsPanel insights={insights} />
            <LiveAlertsPanel />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CrowdAnalyticsPage;
