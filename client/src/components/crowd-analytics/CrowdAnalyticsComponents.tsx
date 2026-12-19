import React, { useState, useEffect, useMemo } from 'react';
import { socketService } from '../../services/socket.service';
import { alertService } from '../../services/alert.service';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import {
  Users, Activity, Clock, Search, Map, ShieldAlert, Cpu, Video, Filter,
  MapPin, Camera, ArrowUpRight, ArrowDownRight,
  TrendingUp, Radio, Eye
} from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/components/ui/table';
import toast from 'react-hot-toast';

// --- Types ---
export interface PlatformData {
  id: string;
  name: string;
  people: number;
  capacity: number;
  occupancy: number;
  status: 'Low' | 'Moderate' | 'Busy' | 'Critical';
  trend: 'up' | 'down' | 'neutral' | 'up-fast';
  camera: string;
  location?: string;
  officerAssigned?: string;
}

export interface Insight {
  id: string;
  message: string;
  confidence: number;
  time: string;
  actionRequired?: boolean;
  type?: string;
  title?: string;
  description?: string;
  location?: string;
}


const getStatusColor = (status: string) => {
  switch (status) {
    case 'Low': return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    case 'Moderate': return 'text-amber-600 bg-amber-50 border-amber-200';
    case 'Busy': return 'text-orange-600 bg-orange-50 border-orange-200';
    case 'Critical': return 'text-rose-600 bg-rose-50 border-rose-200 animate-pulse';
    default: return 'text-slate-600 bg-slate-50 border-slate-200';
  }
};

const getProgressBarColor = (status: string) => {
  switch (status) {
    case 'Low': return 'bg-emerald-500';
    case 'Moderate': return 'bg-amber-500';
    case 'Busy': return 'bg-orange-500';
    case 'Critical': return 'bg-rose-500';
    default: return 'bg-blue-500';
  }
};

// --- Live Station Crowd Overview ---
export const LiveStationOverview: React.FC<{ platforms: PlatformData[] }> = ({ platforms }) => {
  const totalOccupants = useMemo(() => platforms.reduce((acc, p) => acc + p.people, 0), [platforms]);
  const totalCapacity = useMemo(() => platforms.reduce((acc, p) => acc + p.capacity, 0), [platforms]);
  const overallOccupancyPct = Math.round((totalOccupants / (totalCapacity || 1)) * 100);

  const criticalPlatforms = platforms.filter(p => p.status === 'Critical' || p.status === 'Busy');

  return (
    <Card className="p-5 sm:p-6 rounded-2xl h-full flex flex-col justify-between border-slate-200 shadow-2xs bg-white">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-4">
          <SectionHeader
            title="Live Station Crowd Overview"
            subtitle="Real-time occupancy metrics across all platforms"
            icon={<Users className="w-4 h-4 text-blue-600" />}
          />
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 font-mono">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-ping" />
              {overallOccupancyPct}% Capacity
            </span>
          </div>
        </div>

        {/* Quick Summary Telemetry Bar */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Platform Headcount</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-base sm:text-lg font-bold text-slate-900 font-mono">{totalOccupants}</span>
              <span className="text-xs text-slate-400 font-mono">/ {totalCapacity}</span>
            </div>
          </div>
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Congested Zones</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-base sm:text-lg font-bold text-rose-600 font-mono">{criticalPlatforms.length}</span>
              <span className="text-xs text-slate-500 font-medium ml-1">Platforms</span>
            </div>
          </div>
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">RPF Deployment</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-base sm:text-lg font-bold text-emerald-600 font-mono">6 Units</span>
              <span className="text-xs text-emerald-600 font-medium ml-1">Active</span>
            </div>
          </div>
        </div>

        {/* Platform List */}
        <div className="space-y-3">
          {platforms.map(platform => {
            const isCritical = platform.status === 'Critical';
            return (
              <div 
                key={platform.id} 
                className={cn(
                  "p-3.5 rounded-xl border transition-all duration-200 hover:shadow-xs",
                  isCritical ? "bg-rose-50/40 border-rose-200" : "bg-white border-slate-200 hover:border-slate-300"
                )}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs sm:text-sm text-slate-900">{platform.name}</span>
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                      <Camera className="w-3 h-3 text-slate-400" />
                      {platform.camera}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Trend indicator */}
                    <div className="flex items-center text-xs font-mono font-semibold">
                      {platform.trend === 'up' && (
                        <span className="text-amber-600 inline-flex items-center"><ArrowUpRight className="w-3.5 h-3.5" /> Surge</span>
                      )}
                      {platform.trend === 'up-fast' && (
                        <span className="text-rose-600 inline-flex items-center font-bold"><ArrowUpRight className="w-3.5 h-3.5" /> Critical</span>
                      )}
                      {platform.trend === 'down' && (
                        <span className="text-emerald-600 inline-flex items-center"><ArrowDownRight className="w-3.5 h-3.5" /> Clearing</span>
                      )}
                      {platform.trend === 'neutral' && (
                        <span className="text-slate-400 inline-flex items-center">Stable</span>
                      )}
                    </div>

                    {/* Status Badge */}
                    <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full border", getStatusColor(platform.status))}>
                      {platform.status}
                    </span>
                  </div>
                </div>

                {/* Progress Bar & Metrics */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">Occupancy Load</span>
                    <div className="font-mono text-slate-700">
                      <strong className="text-slate-900">{platform.people}</strong>
                      <span className="text-slate-400"> / {platform.capacity} max</span>
                      <span className="ml-2 font-bold text-slate-900">({platform.occupancy}%)</span>
                    </div>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className={cn('h-full rounded-full transition-all duration-700', getProgressBarColor(platform.status))} 
                      style={{ width: `${Math.min(platform.occupancy, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Alert Note */}
      <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span className="flex items-center gap-1.5 text-slate-600">
          <Radio className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
          AI Neural Model: YOLOv8-Crowd-Density
        </span>
        <button 
          onClick={() => toast.success('RPF Crowd Control Protocol Triggered for Platform 3')}
          className="text-blue-600 font-bold hover:underline cursor-pointer"
        >
          Dispatch Patrols →
        </button>
      </div>
    </Card>
  );
};

// --- Live Heatmap ---
const STATION_COORDS: Record<string, [number, number]> = {
  'New Delhi Railway Station (NDLS)': [28.6429, 77.2191],
  'Mumbai Central (MMCT)': [18.9712, 72.8197],
  'Howrah Junction (HWH)': [22.5843, 88.3433],
  'Chennai Central (MAS)': [13.0827, 80.2707],
  'Secunderabad Junction (SC)': [17.4337, 78.5016],
  'Bengaluru City Junction (SBC)': [12.9779, 77.5662],
  'Ahmedabad Junction (ADI)': [23.0253, 72.5993]
};
const STATION_NAMES = Object.keys(STATION_COORDS);

interface Hotspot {
  id: string;
  zone: string;
  lat: number;
  lng: number;
  baseSize: number;
  people: number;
  density: number;
  camera: string;
}

const getGradient = (density: number) => {
  if (density >= 90) return 'radial-gradient(circle, rgba(239, 68, 68, 0.95) 0%, rgba(220, 38, 38, 0.5) 45%, transparent 70%)';
  if (density >= 75) return 'radial-gradient(circle, rgba(249, 115, 22, 0.9) 0%, rgba(234, 88, 12, 0.45) 45%, transparent 70%)';
  if (density >= 60) return 'radial-gradient(circle, rgba(245, 158, 11, 0.85) 0%, rgba(217, 119, 6, 0.4) 45%, transparent 70%)';
  if (density >= 40) return 'radial-gradient(circle, rgba(59, 130, 246, 0.8) 0%, rgba(37, 99, 235, 0.35) 45%, transparent 70%)';
  return 'radial-gradient(circle, rgba(16, 185, 129, 0.75) 0%, rgba(5, 150, 105, 0.3) 45%, transparent 70%)';
};

const getRiskLevel = (density: number) => {
  if (density >= 90) return { label: 'Critical', color: 'text-rose-700 bg-rose-100' };
  if (density >= 75) return { label: 'Very High', color: 'text-red-700 bg-red-100' };
  if (density >= 60) return { label: 'High', color: 'text-orange-700 bg-orange-100' };
  if (density >= 40) return { label: 'Moderate', color: 'text-amber-700 bg-amber-100' };
  return { label: 'Low', color: 'text-emerald-700 bg-emerald-100' };
};

const generateHotspotsFromPlatforms = (platformsList: PlatformData[], stationCenter: [number, number]): Hotspot[] => {
  if (!platformsList || platformsList.length === 0) return [];
  const coordsOffset: [number, number][] = [
    [0.0005, -0.0004],  // CAM-01 (Main Concourse North)
    [0.0003, 0.0005],   // CAM-02 (Platform 1 North End)
    [-0.0002, -0.0002], // CAM-03 (Main Concourse Central)
    [-0.0005, 0.0006],  // CAM-04 (Platform 2 West)
  ];

  return platformsList.map((p, i) => {
    const offset = coordsOffset[i % coordsOffset.length];
    return {
      id: p.id,
      zone: p.name,
      lat: stationCenter[0] + offset[0],
      lng: stationCenter[1] + offset[1],
      baseSize: 45,
      people: p.people || 0,
      density: p.occupancy || 0,
      camera: p.camera,
    };
  });
};

const MapUpdater: React.FC<{ center: [number, number] }> = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, 16, { duration: 1.5 });
  }, [center, map]);
  return null;
};

const HotspotsLayer: React.FC<{ map: L.Map, hotspots: Hotspot[], setHovered: (h: Hotspot | null) => void }> = ({ map, hotspots, setHovered }) => {
  const [positions, setPositions] = useState<Record<string, { x: number, y: number }>>({});
  
  useEffect(() => {
    const updatePos = () => {
      const pos: Record<string, {x:number, y:number}> = {};
      hotspots.forEach(h => {
        const pt = map.latLngToContainerPoint([h.lat, h.lng]);
        pos[h.id] = { x: pt.x, y: pt.y };
      });
      setPositions(pos);
    };
    updatePos();
    map.on('move', updatePos);
    map.on('zoom', updatePos);
    return () => {
      map.off('move', updatePos);
      map.off('zoom', updatePos);
    };
  }, [map, hotspots]);

  return (
    <div className="absolute inset-0 pointer-events-none z-[500] overflow-hidden">
      {hotspots.map(h => {
        const p = positions[h.id];
        if (!p) return null;
        return (
          <div
            key={h.id}
            onMouseEnter={() => setHovered(h)}
            onMouseLeave={() => setHovered(null)}
            className="absolute transition-all duration-1000 ease-in-out mix-blend-screen"
            style={{
              left: `${p.x}px`,
              top: `${p.y}px`,
              transform: 'translate(-50%, -50%)',
              width: `${h.baseSize + (h.density * 0.5)}px`,
              height: `${h.baseSize + (h.density * 0.5)}px`,
              background: getGradient(h.density),
              filter: 'blur(10px)',
              pointerEvents: 'auto',
              cursor: 'crosshair'
            }}
          />
        );
      })}
    </div>
  );
};

export const LiveHeatmap: React.FC<{ platforms?: PlatformData[] }> = ({ platforms = [] }) => {
  const [stationName, setStationName] = useState(STATION_NAMES[0]);
  const center = STATION_COORDS[stationName];
  const [hovered, setHovered] = useState<Hotspot | null>(null);
  const [lastUpdated, setLastUpdated] = useState('');
  const [map, setMap] = useState<L.Map | null>(null);
  const [viewMode, setViewMode] = useState<'heatmap' | 'satellite' | 'thermal'>('heatmap');

  const hotspots = useMemo(() => {
    return generateHotspotsFromPlatforms(platforms, center);
  }, [platforms, center]);

  useEffect(() => {
    setLastUpdated(new Date().toLocaleTimeString('en-US', { hour12: false }));
  }, [center, platforms]);

  const handleStationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStationName(e.target.value);
    setHovered(null);
  };

  const totalPeople = useMemo(() => {
    if (platforms && platforms.length > 0) {
      return platforms.reduce((acc, p) => acc + (p.people || 0), 0);
    }
    return 0;
  }, [platforms]);

  const activeCameraCount = useMemo(() => {
    return platforms ? platforms.length : 0;
  }, [platforms]);

  const avgDensity = useMemo(() => {
    if (platforms && platforms.length > 0) {
      const totalP = platforms.reduce((acc, p) => acc + (p.people || 0), 0);
      const totalC = platforms.reduce((acc, p) => acc + (p.capacity || 120), 0);
      return totalC > 0 ? Math.min(100, Math.round((totalP / totalC) * 100)) : 0;
    }
    return 0;
  }, [platforms]);

  return (
    <Card className="p-5 sm:p-6 rounded-2xl h-full flex flex-col relative overflow-hidden border-slate-200 shadow-2xs bg-white">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-3 gap-3 border-b border-slate-100 pb-3">
        <SectionHeader
          title="Live Geographic Heatmap"
          subtitle="Real-world spatial density distribution overlay"
          icon={<Map className="w-4 h-4 text-purple-600" />}
        />
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 shadow-2xs">
            <MapPin className="w-3.5 h-3.5 text-blue-600" />
            <select 
              value={stationName} 
              onChange={handleStationChange}
              className="bg-transparent text-xs font-bold text-slate-900 outline-none cursor-pointer max-w-[200px] truncate"
            >
              {STATION_NAMES.map(st => <option key={st} value={st}>{st}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Live Info Telemetry Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-center">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total People</div>
          <div className="text-base font-bold text-slate-900 font-mono mt-0.5">{totalPeople}</div>
        </div>
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-center">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Active Cameras</div>
          <div className="text-base font-bold text-purple-700 font-mono mt-0.5">{activeCameraCount} Feeds</div>
        </div>
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-center">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Avg Density</div>
          <div className="text-base font-bold text-blue-700 font-mono mt-0.5">{avgDensity}%</div>
        </div>
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-center">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Last Sync</div>
          <div className="text-base font-bold text-emerald-700 font-mono mt-0.5">{lastUpdated}</div>
        </div>
      </div>

      {/* Map Viewport */}
      <div className="relative flex-1 rounded-xl overflow-hidden min-h-[380px] shadow-inner border border-slate-200 z-0">
        <MapContainer
          center={center}
          zoom={16}
          ref={setMap}
          zoomControl={true}
          className="w-full h-full"
        >
          <TileLayer 
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" 
            attribution='&copy; CARTO'
          />
          <MapUpdater center={center} />
        </MapContainer>

        {map && <HotspotsLayer map={map} hotspots={hotspots} setHovered={setHovered} />}

        {/* View Mode Switcher floating pill */}
        <div className="absolute top-3 right-3 z-[600] bg-slate-900/90 backdrop-blur-md border border-slate-700 rounded-xl p-1 flex items-center gap-1 shadow-lg text-[10px]">
          <button 
            onClick={() => setViewMode('heatmap')}
            className={cn("px-2.5 py-1 rounded-lg font-bold transition", viewMode === 'heatmap' ? "bg-blue-600 text-white" : "text-slate-300 hover:text-white")}
          >
            Heatmap
          </button>
          <button 
            onClick={() => setViewMode('satellite')}
            className={cn("px-2.5 py-1 rounded-lg font-bold transition", viewMode === 'satellite' ? "bg-blue-600 text-white" : "text-slate-300 hover:text-white")}
          >
            GIS Map
          </button>
        </div>

        {/* Hovered Zone Inspection Overlay */}
        {hovered && (
          <div className="absolute bottom-4 left-4 z-[600] bg-white/95 backdrop-blur-md border border-slate-200 rounded-xl p-3 shadow-xl pointer-events-none transition-all w-56">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-slate-900">{hovered.zone}</span>
              <span className={cn('px-1.5 py-0.5 rounded text-[9px] font-bold uppercase', getRiskLevel(hovered.density).color)}>
                {getRiskLevel(hovered.density).label}
              </span>
            </div>
            <div className="space-y-1.5 mt-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">People Count:</span>
                <span className="font-mono font-bold text-slate-900">{hovered.people}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Density Index:</span>
                <span className="font-mono font-bold text-slate-900">{hovered.density}%</span>
              </div>
              <div className="flex items-center gap-1 mt-2 text-[10px] font-semibold text-slate-500 border-t border-slate-100 pt-1.5">
                <Camera className="w-3 h-3 text-blue-600" /> Sensor: {hovered.camera}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Legend Footer */}
      <div className="mt-3 flex items-center justify-between flex-wrap gap-2 text-[11px] font-semibold text-slate-600 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Low (&lt;40%)</div>
        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span> Moderate (40-60%)</div>
        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> High (60-75%)</div>
        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span> Very High (75-90%)</div>
        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span> Critical (&gt;90%)</div>
      </div>
    </Card>
  );
};

// --- Charts Section ---
export const ChartsSection: React.FC<{
  densityData: any[];
  flowData: any[];
  zoneData: any[];
  trendData: any[];
}> = ({ densityData, flowData, zoneData, trendData }) => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
    {/* 24h Density Curve */}
    <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-2xs">
      <div className="border-b border-slate-100 pb-3.5 mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-600" />
            24-Hour Passenger Headcount Curve
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">Real-time computer vision headcount tracking across 24h cycle</p>
        </div>
        <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200 font-mono">
          Peak: 09:30 AM
        </span>
      </div>

      <div className="w-full h-64">
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={densityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorDensity" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
            <XAxis dataKey="time" stroke="#94A3B8" fontSize={11} tickLine={false} />
            <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            <Area type="monotone" dataKey="passengers" stroke="#2563EB" strokeWidth={2.5} fillOpacity={1} fill="url(#colorDensity)" name="Passengers" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>

    {/* Hourly Flow Multi-Area */}
    <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-2xs">
      <div className="border-b border-slate-100 pb-3.5 mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            Passenger Inflow vs Outflow
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">Bi-directional passenger dynamics throughout peak periods</p>
        </div>
        <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
          Positive Inflow (+12%)
        </span>
      </div>

      <div className="w-full h-64">
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={flowData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorFlow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
            <XAxis dataKey="period" stroke="#94A3B8" fontSize={11} tickLine={false} />
            <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            <Area type="monotone" dataKey="flow" stroke="#10B981" fillOpacity={1} fill="url(#colorFlow)" strokeWidth={2.5} name="Total Ingress" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>

    {/* Zone Distribution Donut */}
    <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-2xs">
      <div className="border-b border-slate-100 pb-3.5 mb-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <MapPin className="w-4 h-4 text-purple-600" />
          Passenger Distribution by Station Zone
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">Real-time breakdown across concourses, platforms, and ticketing</p>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="w-48 h-48 relative shrink-0 mx-auto">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={zoneData} cx="50%" cy="50%" innerRadius={55} outerRadius={75} paddingAngle={3} dataKey="value">
                {zoneData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-lg font-bold text-slate-900">1,900</span>
            <span className="text-[9px] uppercase font-bold text-slate-400">Total Pax</span>
          </div>
        </div>

        <div className="w-full sm:flex-1 space-y-2 text-xs sm:border-l sm:border-slate-100 sm:pl-6">
          {zoneData.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between py-1 border-b border-slate-50 last:border-0">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-slate-700 font-medium">{item.name}</span>
              </div>
              <span className="font-mono font-bold text-slate-900">{item.value} pax</span>
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* Weekly Trend Bar */}
    <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-2xs">
      <div className="border-b border-slate-100 pb-3.5 mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-600" />
            7-Day Aggregate Station Footfall
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">Day-by-day footfall comparisons and weekend surge analysis</p>
        </div>
        <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
          Weekly: 10,000+
        </span>
      </div>

      <div className="w-full h-48">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
            <XAxis dataKey="day" stroke="#94A3B8" fontSize={11} tickLine={false} />
            <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
            <Tooltip cursor={{ fill: '#F8FAFC' }} contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0' }} />
            <Bar dataKey="crowd" fill="#3B82F6" radius={[6, 6, 0, 0]} barSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  </div>
);

// --- Platform Analytics Table ---
export const PlatformAnalyticsTable: React.FC<{ platforms: PlatformData[] }> = ({ platforms }) => (
  <Card className="overflow-hidden border-slate-200 shadow-2xs rounded-2xl bg-white">
    <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <SectionHeader
        title="Platform Analytics Details"
        subtitle="Granular telemetry and real-time load distribution for every platform"
        icon={<Activity className="w-4 h-4 text-blue-600" />}
      />
      <span className="text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl self-start sm:self-auto font-mono">
        6 Active Platforms Monitored
      </span>
    </div>
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="bg-slate-50/80 border-slate-100">
            <TableHead className="py-3.5 px-5 text-xs font-bold text-slate-600">Platform</TableHead>
            <TableHead className="py-3.5 px-5 text-xs font-bold text-slate-600">Current Load</TableHead>
            <TableHead className="py-3.5 px-5 text-xs font-bold text-slate-600">Capacity</TableHead>
            <TableHead className="py-3.5 px-5 text-xs font-bold text-slate-600 min-w-[160px]">Occupancy Gauge</TableHead>
            <TableHead className="py-3.5 px-5 text-xs font-bold text-slate-600">Risk Level</TableHead>
            <TableHead className="py-3.5 px-5 text-xs font-bold text-slate-600">Trend</TableHead>
            <TableHead className="py-3.5 px-5 text-xs font-bold text-slate-600">Sensor</TableHead>
            <TableHead className="py-3.5 px-5 text-xs font-bold text-slate-600 text-right pr-6">Quick Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {platforms.map(p => (
            <TableRow key={p.id} className="hover:bg-slate-50/80 transition-colors border-slate-100">
              <TableCell className="py-4 px-5 font-bold text-slate-900 whitespace-nowrap text-xs sm:text-sm">{p.name}</TableCell>
              <TableCell className="py-4 px-5 whitespace-nowrap font-mono text-xs sm:text-sm text-slate-800 font-bold">{p.people} pax</TableCell>
              <TableCell className="py-4 px-5 text-slate-500 whitespace-nowrap font-mono text-xs">{p.capacity} max</TableCell>
              <TableCell className="py-4 px-5 whitespace-nowrap">
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className={cn("h-full rounded-full transition-all duration-500", getProgressBarColor(p.status))} 
                      style={{ width: `${Math.min(p.occupancy, 100)}%` }}
                    />
                  </div>
                  <span className="font-mono text-xs font-bold text-slate-800 w-10 text-right">{p.occupancy}%</span>
                </div>
              </TableCell>
              <TableCell className="py-4 px-5 whitespace-nowrap">
                <span className={cn("text-[10px] font-bold px-2.5 py-0.5 rounded-full border", getStatusColor(p.status))}>
                  {p.status}
                </span>
              </TableCell>
              <TableCell className="py-4 px-5 whitespace-nowrap font-mono text-xs">
                {p.trend === 'up' && <span className="text-amber-600 font-bold inline-flex items-center"><ArrowUpRight className="w-3.5 h-3.5" /> Surge</span>}
                {p.trend === 'up-fast' && <span className="text-rose-600 font-bold inline-flex items-center"><ArrowUpRight className="w-3.5 h-3.5" /> Critical</span>}
                {p.trend === 'down' && <span className="text-emerald-600 font-bold inline-flex items-center"><ArrowDownRight className="w-3.5 h-3.5" /> Clearing</span>}
                {p.trend === 'neutral' && <span className="text-slate-400 font-medium">Stable</span>}
              </TableCell>
              <TableCell className="py-4 px-5 text-xs font-mono text-slate-500 whitespace-nowrap">{p.camera}</TableCell>
              <TableCell className="py-4 px-5 text-right pr-6">
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => toast.success(`Inspecting live stream on ${p.camera}`)}
                  className="text-xs h-8 px-3 text-blue-600 border-blue-200 hover:bg-blue-50 font-semibold"
                >
                  <Eye className="w-3.5 h-3.5 mr-1.5" /> View Feed
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  </Card>
);

// --- AI Insights ---
export const AIInsightsPanel: React.FC<{ insights: Insight[] }> = ({ insights }) => (
  <Card className="p-5 sm:p-6 rounded-2xl h-full border-slate-200 shadow-2xs bg-white flex flex-col justify-between">
    <div>
      <SectionHeader
        title="AI Intelligent Insights"
        subtitle="Predictive analysis and automated crowd recommendations"
        icon={<Cpu className="w-4 h-4 text-purple-600" />}
      />
      <div className="mt-4 space-y-3">
        {insights.map(insight => (
          <div key={insight.id} className="p-4 rounded-xl border border-purple-100 bg-purple-50/40 flex gap-3.5 items-start hover:bg-purple-50/70 transition-colors">
            <div className="w-8 h-8 rounded-lg bg-purple-100 border border-purple-200 flex items-center justify-center text-purple-600 shrink-0 mt-0.5">
              <Cpu className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <p className="text-xs sm:text-sm text-slate-900 font-semibold leading-relaxed">{insight.message}</p>
              <div className="flex items-center justify-between mt-2.5 text-xs text-slate-500">
                <span className="font-mono text-purple-700 bg-purple-100/80 px-2.5 py-0.5 rounded-full border border-purple-200 font-bold text-[10px]">
                  Confidence: {insight.confidence}%
                </span>
                <span className="font-mono text-[11px]">{insight.time}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </Card>
);

// --- Live Alerts ---
export const LiveAlertsPanel: React.FC = () => {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load real alerts from backend
    alertService.getAlerts().then((data) => {
      const recent = data.slice(0, 5).map((a: any) => ({
        id: a.id,
        message: a.message || a.event || a.eventTitle || 'Security Alert',
        time: a.timestamp ? new Date(a.timestamp).toLocaleTimeString() : 'Just now',
        priority: a.severity || 'Medium',
        camera: a.cameraCode || a.cameraId || 'CAM-01',
      }));
      setAlerts(recent);
    }).catch(() => {
      // Keep empty — no mocks
    }).finally(() => {
      setIsLoading(false);
    });

    // Subscribe to real-time new alerts
    const unsub = socketService.subscribe('alert:new', (newAlert: any) => {
      setAlerts((prev) => [
        {
          id: newAlert.id || newAlert.alertCode,
          message: newAlert.message || newAlert.category || 'Security Alert',
          time: 'Just now',
          priority: newAlert.severity || 'Medium',
          camera: newAlert.camera || 'CAM-01',
        },
        ...prev,
      ].slice(0, 5));
    });

    return () => { unsub(); };
  }, []);

  return (
    <Card className="p-5 sm:p-6 rounded-2xl h-full border-slate-200 shadow-2xs bg-white flex flex-col justify-between">
      <div>
        <SectionHeader
          title="Recent Crowd Security Alerts"
          subtitle="Real-time AI trigger notifications & threshold warnings"
          icon={<ShieldAlert className="w-4 h-4 text-rose-600" />}
        />
        <div className="mt-4 space-y-3">
          {isLoading && (
            <div className="text-xs text-slate-400 text-center py-6">Loading alerts...</div>
          )}
          {!isLoading && alerts.length === 0 && (
            <div className="text-xs text-slate-400 text-center py-6">No active security alerts.</div>
          )}
          {alerts.map(alert => (
            <div key={alert.id} className="flex items-center justify-between p-3.5 border border-slate-200 rounded-xl hover:border-slate-300 transition-colors bg-white">
              <div className="flex flex-col gap-1">
                <span className="text-xs sm:text-sm font-bold text-slate-900">{alert.message}</span>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-medium">{alert.time}</span>
                  <span>•</span>
                  <span className="font-mono text-blue-600 font-semibold">{alert.camera}</span>
                </div>
              </div>
              <span className={cn(
                "text-[10px] font-bold px-2.5 py-0.5 rounded-full border shrink-0 ml-3",
                alert.priority === 'Critical' || alert.priority === 'CRITICAL' ? 'text-rose-700 bg-rose-50 border-rose-200 animate-pulse' :
                alert.priority === 'High' || alert.priority === 'HIGH' ? 'text-orange-700 bg-orange-50 border-orange-200' :
                alert.priority === 'Medium' || alert.priority === 'MEDIUM' ? 'text-amber-700 bg-amber-50 border-amber-200' :
                'text-emerald-700 bg-emerald-50 border-emerald-200'
              )}>
                {alert.priority}
              </span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};

// --- Camera Status ---
export const CameraStatusPanel: React.FC = () => (
  <Card className="p-5 sm:p-6 rounded-2xl h-full flex flex-col border-slate-200 shadow-2xs bg-white">
    <SectionHeader
      title="CCTV Camera Fleet Telemetry"
      subtitle="Sensors connectivity and neural stream health"
      icon={<Video className="w-4 h-4 text-emerald-600" />}
    />
    <div className="mt-5 space-y-4 flex-1 flex flex-col justify-center">
      {[
        { label: 'Online AI Stream Nodes', value: 28, total: 30, color: 'bg-emerald-500' },
        { label: 'Offline / Disconnected', value: 1, total: 30, color: 'bg-rose-500' },
        { label: 'Calibration In-Progress', value: 1, total: 30, color: 'bg-amber-500' },
        { label: 'Crowd Vision Inference Active', value: 25, total: 30, color: 'bg-blue-500' },
      ].map(stat => (
        <div key={stat.label}>
          <div className="flex justify-between items-end mb-1.5 text-xs font-semibold">
            <span className="text-slate-700">{stat.label}</span>
            <span className="text-slate-500 font-mono">{stat.value} / {stat.total}</span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className={cn('h-full rounded-full', stat.color)} style={{ width: `${(stat.value/stat.total)*100}%` }} />
          </div>
        </div>
      ))}
    </div>
  </Card>
);

// --- Incident Timeline ---
export const IncidentTimeline: React.FC = () => (
  <Card className="p-5 sm:p-6 rounded-2xl h-full border-slate-200 shadow-2xs bg-white">
    <SectionHeader
      title="Chronological Crowd Audit Timeline"
      subtitle="Audit of congestion shifts and dispatched units"
      icon={<Clock className="w-4 h-4 text-blue-600" />}
    />
    <div className="mt-5 relative border-l-2 border-slate-200 ml-3 space-y-5">
      {[
        { time: '09:10', event: 'Crowd Volume increase detected on Platform 3', color: 'bg-amber-500' },
        { time: '09:25', event: 'Platform 3 reached 88% capacity warning', color: 'bg-rose-500' },
        { time: '09:40', event: 'RPF Crowd Control Squad dispatched', color: 'bg-blue-500' },
        { time: '09:55', event: 'Passenger dispersion protocol activated', color: 'bg-emerald-500' },
        { time: '10:10', event: 'Normal station operations normalized', color: 'bg-slate-400' },
      ].map((item, idx) => (
        <div key={idx} className="relative pl-5">
          <span className="absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-white flex items-center justify-center shadow-xs">
            <span className={cn('w-2 h-2 rounded-full', item.color)} />
          </span>
          <div className="flex flex-col">
            <span className="text-[10px] font-bold font-mono text-slate-400">{item.time}</span>
            <span className="text-xs font-semibold text-slate-800 mt-0.5">{item.event}</span>
          </div>
        </div>
      ))}
    </div>
  </Card>
);

// --- Smart Filters ---
export const SmartFilters: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  return (
    <Card className="p-4 sm:p-5 rounded-2xl flex flex-wrap items-center justify-between gap-3 border-slate-200 shadow-2xs bg-white">
      <div className="flex-1 flex flex-wrap items-center gap-3 min-w-[280px]">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search platform, camera, or zone..." 
            className="pl-9 bg-white text-xs h-9.5 rounded-xl border-slate-200"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select className="text-xs border border-slate-200 rounded-xl px-3.5 py-2 text-slate-700 bg-white hover:border-slate-300 transition-colors outline-none cursor-pointer font-medium h-9.5">
            <option>All Stations</option>
            <option>New Delhi Railway Station (NDLS)</option>
            <option>Mumbai Central (MMCT)</option>
            <option>Howrah Junction (HWH)</option>
          </select>
          <select className="text-xs border border-slate-200 rounded-xl px-3.5 py-2 text-slate-700 bg-white hover:border-slate-300 transition-colors outline-none cursor-pointer font-medium h-9.5">
            <option>All Platforms</option>
            <option>Platform 1</option>
            <option>Platform 2</option>
            <option>Platform 3 (Critical)</option>
            <option>Platform 4</option>
            <option>Platform 5</option>
            <option>Platform 6</option>
          </select>
          <select className="text-xs border border-slate-200 rounded-xl px-3.5 py-2 text-slate-700 bg-white hover:border-slate-300 transition-colors outline-none cursor-pointer font-medium h-9.5">
            <option>Interval: Live (5s sync)</option>
            <option>Last 1 Hour</option>
            <option>Today (24h)</option>
          </select>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button 
          size="sm" 
          onClick={() => toast.success('Telemetry filters updated')}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs h-9.5 rounded-xl px-4"
        >
          <Filter className="w-3.5 h-3.5 mr-1.5" /> Apply Filter
        </Button>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => {
            setSearchTerm('');
            toast.success('Filters reset to default');
          }}
          className="font-semibold text-slate-600 text-xs h-9.5 rounded-xl px-3.5"
        >
          Reset
        </Button>
      </div>
    </Card>
  );
};

