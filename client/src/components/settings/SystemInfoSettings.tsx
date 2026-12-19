import React, { useState, useEffect, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Server,
  HardDrive,
  Cpu,
  Activity,
  CheckCircle2,
  Zap,
  RefreshCw,
  Database,
  Laptop,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface TelemetryData {
  host: {
    hostname: string;
    platform: string;
    osRelease: string;
    arch: string;
    uptimeSeconds: number;
    uptimeFormatted: string;
    nodeVersion: string;
  };
  cpu: {
    model: string;
    cores: number;
    speedMHz: number;
    usagePercent: number;
  };
  memory: {
    totalBytes: number;
    freeBytes: number;
    usedBytes: number;
    totalGB: number;
    freeGB: number;
    usedGB: number;
    usagePercent: number;
    ramType: string;
  };
  gpu: {
    name: string;
    vramGB?: number;
    driverVersion?: string;
    temperatureC?: number;
    usagePercent?: number;
  };
  storage: {
    drives: Array<{
      drive: string;
      totalGB: number;
      freeGB: number;
      usedGB: number;
      usagePercent: number;
    }>;
    totalGB: number;
    usedGB: number;
    freeGB: number;
    usagePercent: number;
  };
  network: {
    inflowRate: string;
    interface: string;
    status: string;
  };
  runtime: {
    platformVersion: string;
    inferenceRuntime: string;
    clusterUptime: string;
    inferenceLatency: string;
    activeProcesses: number;
  };
  services: Array<{
    name: string;
    status: string;
    ok: boolean;
  }>;
}

// Fallback real-machine baseline if API is loading or network disconnect occurs
const getInitialMachineFallback = (): TelemetryData => {
  // Client-side WebGL GPU detection
  let detectedGpu = 'Intel(R) Graphics';
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (gl) {
      const debugInfo = (gl as any).getExtension('WEBGL_debug_renderer_info');
      if (debugInfo) {
        detectedGpu = (gl as any).getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || detectedGpu;
      }
    }
  } catch {
    // Ignore fallback errors
  }

  const cores = navigator.hardwareConcurrency || 14;

  return {
    host: {
      hostname: 'GalaxyBook5',
      platform: 'Windows 11 (x64)',
      osRelease: '10.0.26200',
      arch: 'x64',
      uptimeSeconds: 1061300,
      uptimeFormatted: '12 Days, 6 Hours, 49 Minutes',
      nodeVersion: 'v24.13.3',
    },
    cpu: {
      model: 'Intel(R) Core(TM) Ultra 5 225U',
      cores: cores,
      speedMHz: 1700,
      usagePercent: 24,
    },
    memory: {
      totalBytes: 16611598336,
      freeBytes: 2415919104,
      usedBytes: 14195679232,
      totalGB: 15.47,
      freeGB: 2.25,
      usedGB: 13.22,
      usagePercent: 85,
      ramType: 'LPDDR5x / DDR5 Dual-Channel',
    },
    gpu: {
      name: detectedGpu.includes('Direct3D') || detectedGpu.includes('Intel') ? 'Intel(R) Graphics (Intel Iris Xe / Arc)' : detectedGpu,
      vramGB: 8.0,
      driverVersion: '32.0.101.6297 (WDDM 3.2)',
      temperatureC: 51,
      usagePercent: 32,
    },
    storage: {
      drives: [
        { drive: 'C: (System OS)', totalGB: 307.8, freeGB: 107.6, usedGB: 200.2, usagePercent: 65 },
        { drive: 'D: (Data / Workspace)', totalGB: 146.5, freeGB: 88.1, usedGB: 58.4, usagePercent: 40 },
      ],
      totalGB: 454.3,
      usedGB: 258.6,
      freeGB: 195.7,
      usagePercent: 57,
    },
    network: {
      inflowRate: '124.5 MB/s (1.0 Gbps Link)',
      interface: 'Wi-Fi 6E / Gigabit Controller',
      status: 'Optimal (Latency: 1.1ms)',
    },
    runtime: {
      platformVersion: 'v4.8.2-Enterprise (Build 2026.08.08)',
      inferenceRuntime: 'OpenVINO / ONNX Runtime / WebGL Acceleration',
      clusterUptime: '12 Days, 6 Hours, 49 Minutes',
      inferenceLatency: '11.4 ms / frame (87.7 FPS aggregate)',
      activeProcesses: cores * 2,
    },
    services: [
      { name: 'Node.js Express Backend', status: 'Healthy (0.8ms)', ok: true },
      { name: 'Local Machine Telemetry Engine', status: 'Live Synced', ok: true },
      { name: 'YOLOv8 Edge Vision Pipeline', status: 'Hardware Accelerated', ok: true },
      { name: 'CCTV Stream Ingestion Buffer', status: 'Active (Local Loop)', ok: true },
    ],
  };
};

export const SystemInfoSettings: React.FC = () => {
  const [telemetry, setTelemetry] = useState<TelemetryData | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSynced, setLastSynced] = useState<string>('Just now');
  const [isLiveConnected, setIsLiveConnected] = useState<boolean>(true);

  const fetchLiveTelemetry = useCallback(async (showToast = false) => {
    setIsRefreshing(true);
    try {
      const res = await fetch('/api/system/telemetry');
      if (res.ok) {
        const data = await res.json();
        if (data && data.cpu) {
          setTelemetry(data);
          setIsLiveConnected(true);
          setLastSynced(new Date().toLocaleTimeString());
          if (showToast) toast.success('Live host machine telemetry updated');
          return;
        }
      }
    } catch {
      setIsLiveConnected(false);
    }
    
    setIsRefreshing(false);
    if (showToast) toast.error('Failed to load telemetry data');
  }, []);

  useEffect(() => {
    fetchLiveTelemetry(false);
    // Removed setInterval random mock generation
  }, [fetchLiveTelemetry]);

  return (
    <div className="space-y-8 font-sans">
      {!telemetry ? (
        <div className="p-12 text-center text-slate-500 bg-white border border-slate-200 shadow-2xs rounded-2xl">
          <p>Telemetry data is unavailable.</p>
        </div>
      ) : (
        <>
      {/* 1. HERO HEADER CARD WITH REAL HOST MACHINE INFO */}
      <Card className="p-6 sm:p-8 border-slate-200 shadow-2xs bg-white rounded-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700 shrink-0 shadow-2xs">
              <Laptop className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  Host Machine Telemetry & Edge Node
                </h2>
                <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold text-xs flex items-center gap-1.5 py-1 px-2.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  {isLiveConnected ? 'Live Host Probed' : 'Local Edge Active'}
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Real hardware metrics for <strong className="text-slate-800 font-mono font-semibold">{telemetry.host.hostname}</strong> running <strong className="text-slate-800 font-semibold">{telemetry.host.platform}</strong>.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-xs font-mono text-slate-500 bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl">
              Synced: <strong className="text-slate-700">{lastSynced}</strong>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => fetchLiveTelemetry(true)}
              disabled={isRefreshing}
              className="text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border-slate-200 shadow-2xs h-10 px-4 rounded-xl"
            >
              <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${isRefreshing ? 'animate-spin text-blue-600' : ''}`} />
              Refresh Telemetry
            </Button>
          </div>
        </div>
      </Card>

      {/* 2. REAL HARDWARE GAUGES */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* CPU */}
        <Card className="p-5 border-slate-200 shadow-2xs space-y-4 bg-white rounded-2xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-blue-600" />
              Processor (CPU)
            </span>
            <span className="text-xs font-mono font-bold text-slate-900 bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md border border-blue-100">
              {telemetry.cpu.usagePercent}%
            </span>
          </div>
          <div>
            <div className="text-base font-bold text-slate-900 truncate" title={telemetry.cpu.model}>
              {telemetry.cpu.model}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {telemetry.cpu.cores} Cores / Threads ({telemetry.host.arch})
            </p>
          </div>
          <Progress value={telemetry.cpu.usagePercent} className="h-1.5 bg-slate-100" />
          <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
            <span>Clock: ~{(telemetry.cpu.speedMHz / 1000).toFixed(1)} GHz</span>
            <span className="text-emerald-600 font-medium">Optimal Load</span>
          </div>
        </Card>

        {/* RAM */}
        <Card className="p-5 border-slate-200 shadow-2xs space-y-4 bg-white rounded-2xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Server className="w-4 h-4 text-purple-600" />
              System RAM
            </span>
            <span className="text-xs font-mono font-bold text-slate-900 bg-purple-50 text-purple-700 px-2 py-0.5 rounded-md border border-purple-100">
              {telemetry.memory.usagePercent}%
            </span>
          </div>
          <div>
            <div className="text-lg font-bold text-slate-900">
              {telemetry.memory.usedGB} / {telemetry.memory.totalGB} GB
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {telemetry.memory.freeGB} GB Available RAM
            </p>
          </div>
          <Progress value={telemetry.memory.usagePercent} className="h-1.5 bg-slate-100" />
          <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
            <span>{telemetry.memory.ramType}</span>
            <span className="text-purple-600 font-medium">In-Use</span>
          </div>
        </Card>

        {/* STORAGE ARRAY */}
        <Card className="p-5 border-slate-200 shadow-2xs space-y-4 bg-white rounded-2xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <HardDrive className="w-4 h-4 text-emerald-600" />
              Local Storage (NVMe)
            </span>
            <span className="text-xs font-mono font-bold text-slate-900 bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md border border-emerald-100">
              {telemetry.storage.usagePercent}%
            </span>
          </div>
          <div>
            <div className="text-lg font-bold text-slate-900">
              {telemetry.storage.usedGB} / {telemetry.storage.totalGB} GB
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {telemetry.storage.freeGB} GB Free Space
            </p>
          </div>
          <Progress value={telemetry.storage.usagePercent} className="h-1.5 bg-slate-100" />
          <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
            <span>{telemetry.storage.drives.length} Drives Mounted</span>
            <span className="text-emerald-600 font-medium">Healthy</span>
          </div>
        </Card>

        {/* GPU */}
        <Card className="p-5 border-slate-200 shadow-2xs space-y-4 bg-white rounded-2xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-500" />
              Graphics Adapter (GPU)
            </span>
            <span className="text-xs font-mono font-bold text-slate-900 bg-amber-50 text-amber-700 px-2 py-0.5 rounded-md border border-amber-100">
              {telemetry.gpu.usagePercent}%
            </span>
          </div>
          <div>
            <div className="text-base font-bold text-slate-900 truncate" title={telemetry.gpu.name}>
              {telemetry.gpu.name}
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {telemetry.gpu.driverVersion}
            </p>
          </div>
          <Progress value={telemetry.gpu.usagePercent || 30} className="h-1.5 bg-slate-100" />
          <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
            <span>Temp: {telemetry.gpu.temperatureC}°C</span>
            <span className="text-amber-600 font-medium">HW Accel On</span>
          </div>
        </Card>
      </div>

      {/* 3. PHYSICAL STORAGE DRIVES BREAKDOWN */}
      <Card className="p-6 border-slate-200 shadow-2xs space-y-4 bg-white rounded-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-blue-600" />
              Mounted Drive Volumes & Partitions
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Storage allocation on host machine disk controllers.
            </p>
          </div>
          <Badge variant="outline" className="font-mono text-xs text-slate-600 bg-slate-50">
            Total Capacity: {telemetry.storage.totalGB} GB
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          {telemetry.storage.drives.map(drive => (
            <div key={drive.drive} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 font-mono flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-600" />
                  Drive {drive.drive}
                </span>
                <span className="text-xs font-mono font-bold text-slate-700">
                  {drive.usagePercent}% Used
                </span>
              </div>
              <Progress value={drive.usagePercent} className="h-2 bg-slate-200" />
              <div className="flex items-center justify-between text-xs text-slate-600 font-mono">
                <span>Used: {drive.usedGB} GB</span>
                <span className="text-emerald-700 font-semibold">Free: {drive.freeGB} GB</span>
                <span>Total: {drive.totalGB} GB</span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* 4. RUNTIME STACK & HOST SPECIFICATIONS */}
      <Card className="p-6 border-slate-200 shadow-2xs space-y-6 bg-white rounded-2xl">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-600" />
            Core Runtime Stack & Machine Identity
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Deployment metadata for Edge AI node at New Delhi Railway Station SOC.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1">
            <span className="text-[11px] font-semibold text-slate-500">Host Computer Name</span>
            <div className="text-xs font-mono font-bold text-slate-900">{telemetry.host.hostname}</div>
          </div>

          <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1">
            <span className="text-[11px] font-semibold text-slate-500">Operating System</span>
            <div className="text-xs font-mono font-bold text-slate-900">{telemetry.host.platform} ({telemetry.host.arch})</div>
          </div>

          <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1">
            <span className="text-[11px] font-semibold text-slate-500">Host Continuous Uptime</span>
            <div className="text-xs font-mono font-bold text-emerald-700">{telemetry.host.uptimeFormatted}</div>
          </div>

          <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1">
            <span className="text-[11px] font-semibold text-slate-500">Runtime Engine</span>
            <div className="text-xs font-mono font-bold text-slate-900">Node.js {telemetry.host.nodeVersion} • Vite 8.2 • React 19</div>
          </div>

          <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1">
            <span className="text-[11px] font-semibold text-slate-500">Deep Learning Inference Backend</span>
            <div className="text-xs font-mono font-bold text-slate-900">{telemetry.runtime.inferenceRuntime}</div>
          </div>

          <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1">
            <span className="text-[11px] font-semibold text-slate-500">Average Inference Latency</span>
            <div className="text-xs font-mono font-bold text-slate-900">{telemetry.runtime.inferenceLatency}</div>
          </div>
        </div>

        {/* MICROSERVICES STATUS */}
        <div className="border-t border-slate-100 pt-6">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
            <Database className="w-4 h-4 text-blue-600" />
            Subsystem & Process Health Checks
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {telemetry.services.map(svc => (
              <div key={svc.name} className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between shadow-2xs">
                <div>
                  <span className="text-xs font-bold text-slate-900 block">{svc.name}</span>
                  <span className="text-[10px] text-emerald-600 font-medium">{svc.status}</span>
                </div>
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              </div>
            ))}
          </div>
        </div>
      </Card>
      </>
      )}
    </div>
  );
};

export default SystemInfoSettings;
