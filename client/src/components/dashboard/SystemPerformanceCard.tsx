import React from 'react';
import { cn } from '@/lib/utils';
import type { SystemPerformance } from '../../types/dashboard.types';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

interface SystemPerformanceCardProps {
  performance: SystemPerformance;
  className?: string;
  isCompact?: boolean;
}

export const SystemPerformanceCard: React.FC<SystemPerformanceCardProps> = ({
  performance,
  className,
  isCompact = false,
}) => {
  if (isCompact) {
    return (
      <Card
        className={cn(
          'p-6 bg-white border-slate-200 shadow-2xs hover:border-slate-300 hover:shadow-sm transition-all duration-200 flex flex-col justify-between',
          className
        )}
      >
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-[15px] font-bold text-slate-900 tracking-tight">
              Edge Compute Telemetry
            </h3>
            <p className="text-[13px] text-slate-500 font-normal mt-0.5">
              Host load & AI inference pipeline
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* CPU Usage */}
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 flex flex-col justify-between">
            <span className="text-[12px] font-semibold text-slate-500">CPU Usage</span>
            <div className="flex items-end justify-between mt-2">
              <span className="text-xl font-bold text-slate-900 font-sans">
                {performance.cpu.usagePercent}%
              </span>
              <span className="text-xs text-slate-400 font-mono">{performance.cpu.cores} Cores</span>
            </div>
          </div>

          {/* Memory Usage */}
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 flex flex-col justify-between">
            <span className="text-[12px] font-semibold text-slate-500">Memory</span>
            <div className="flex items-end justify-between mt-2">
              <span className="text-xl font-bold text-slate-900 font-sans">
                {performance.memory.usagePercent}%
              </span>
              <span className="text-xs text-slate-400 font-mono">{performance.memory.usedGb}GB</span>
            </div>
          </div>

          {/* Storage Usage */}
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 flex flex-col justify-between">
            <span className="text-[12px] font-semibold text-slate-500">Storage</span>
            <div className="flex items-end justify-between mt-2">
              <span className="text-xl font-bold text-slate-900 font-sans">
                {performance.storage.usagePercent}%
              </span>
              <span className="text-xs text-slate-400 font-mono">{performance.storage.usedTb}TB</span>
            </div>
          </div>

          {/* Inference Time */}
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 flex flex-col justify-between">
            <span className="text-[12px] font-semibold text-slate-500">AI Latency</span>
            <div className="flex items-end justify-between mt-2">
              <span className="text-xl font-bold text-emerald-600 font-sans">
                {performance.inference.avgLatencyMs}<span className="text-xs font-normal text-slate-500 ml-0.5">ms</span>
              </span>
              <span className="text-xs text-emerald-600 font-mono font-semibold">{performance.inference.framesProcessedSec} FPS</span>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  // Full detailed hardware 5-card grid
  return (
    <div className={cn('grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6', className)}>
      {/* 1. CPU Card */}
      <Card className="p-6 bg-white border-slate-200 shadow-2xs hover:border-slate-300 hover:shadow-sm transition-all duration-200 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              CPU Host
            </span>
            <Badge variant="outline" size="sm" className="font-mono bg-blue-50 text-blue-700 border-blue-200 text-[10px]">
              {performance.cpu.cores} Cores
            </Badge>
          </div>
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-[28px] font-bold font-sans text-slate-900 leading-none">
              {performance.cpu.usagePercent}%
            </span>
          </div>
          <Progress value={performance.cpu.usagePercent} className="h-1.5 mb-3 bg-slate-100" />
        </div>
        <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
          <span className="truncate max-w-[110px]">Xeon Gold 6430</span>
          <span className="text-amber-600 font-semibold font-mono">{performance.cpu.temperature}°C</span>
        </div>
      </Card>

      {/* 2. Memory Card */}
      <Card className="p-6 bg-white border-slate-200 shadow-2xs hover:border-slate-300 hover:shadow-sm transition-all duration-200 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              System RAM
            </span>
            <Badge variant="outline" size="sm" className="font-mono bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]">
              ECC DDR5
            </Badge>
          </div>
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-[28px] font-bold font-sans text-slate-900 leading-none">
              {performance.memory.usagePercent}%
            </span>
          </div>
          <Progress value={performance.memory.usagePercent} className="h-1.5 mb-3 bg-slate-100" />
        </div>
        <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
          <span>{performance.memory.usedGb} / {performance.memory.totalGb} GB</span>
          <span className="text-emerald-600 font-semibold">Optimal</span>
        </div>
      </Card>

      {/* 3. Storage Card */}
      <Card className="p-6 bg-white border-slate-200 shadow-2xs hover:border-slate-300 hover:shadow-sm transition-all duration-200 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              NVMe Storage
            </span>
            <Badge variant="outline" size="sm" className="font-mono bg-purple-50 text-purple-700 border-purple-200 text-[10px]">
              RAID-6
            </Badge>
          </div>
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-[28px] font-bold font-sans text-slate-900 leading-none">
              {performance.storage.usagePercent}%
            </span>
          </div>
          <Progress value={performance.storage.usagePercent} className="h-1.5 mb-3 bg-slate-100" />
        </div>
        <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
          <span>{performance.storage.usedTb} / {performance.storage.totalTb} TB</span>
          <span className="text-slate-700 font-medium">30d Loop</span>
        </div>
      </Card>

      {/* 4. GPU Engine */}
      <Card className="p-6 bg-white border-slate-200 shadow-2xs hover:border-slate-300 hover:shadow-sm transition-all duration-200 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              GPU Engine
            </span>
            <Badge variant="outline" size="sm" className="font-mono bg-rose-50 text-rose-700 border-rose-200 text-[10px]">
              RTX 6000 (x2)
            </Badge>
          </div>
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-[28px] font-bold font-sans text-slate-900 leading-none">
              {performance.gpu.loadPercent}%
            </span>
          </div>
          <Progress value={performance.gpu.loadPercent} className="h-1.5 mb-3 bg-slate-100" />
        </div>
        <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
          <span>{performance.gpu.vramUsedGb} / {performance.gpu.vramTotalGb} GB</span>
          <span className="text-amber-600 font-semibold font-mono">{performance.gpu.tempC}°C</span>
        </div>
      </Card>

      {/* 5. Inference Speed */}
      <Card className="p-6 bg-white border-slate-200 shadow-2xs hover:border-slate-300 hover:shadow-sm transition-all duration-200 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              AI Latency
            </span>
            <Badge variant="outline" size="sm" className="font-mono bg-cyan-50 text-cyan-800 border-cyan-200 text-[10px]">
              {performance.inference.framesProcessedSec} FPS
            </Badge>
          </div>
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-[28px] font-bold font-sans text-emerald-600 leading-none">
              {performance.inference.avgLatencyMs}
              <span className="text-sm font-normal text-slate-500 ml-1">ms</span>
            </span>
          </div>
          <Progress value={35} className="h-1.5 mb-3 bg-slate-100" />
        </div>
        <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
          <span>P99: {performance.inference.p99LatencyMs}ms</span>
          <span className="text-emerald-600 font-semibold">Real-time</span>
        </div>
      </Card>
    </div>
  );
};
