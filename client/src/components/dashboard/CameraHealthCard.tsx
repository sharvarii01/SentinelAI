import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowUpRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CameraHealth } from '../../types/dashboard.types';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/components/ui/table';

interface CameraHealthCardProps {
  cameraHealth?: CameraHealth;
  cameraList?: CameraHealth[];
  className?: string;
  isTableMode?: boolean;
  onViewAll?: () => void;
}

export const CameraHealthCard: React.FC<CameraHealthCardProps> = ({
  cameraHealth,
  cameraList,
  className,
  isTableMode = false,
  onViewAll,
}) => {
  const navigate = useNavigate();

  // Full-width Table Mode
  if (isTableMode && cameraList) {
    const handleViewFleet = onViewAll || (() => navigate('/cameras'));

    return (
      <Card
        className={cn(
          'overflow-hidden bg-white border-slate-200 shadow-2xs hover:border-slate-300 transition-all duration-200 flex flex-col',
          className
        )}
      >
        {/* Header with Fleet Summary Telemetry */}
        <div className="p-5 sm:p-6 pb-4 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Camera Fleet Health & Diagnostics
              </h3>
              <Badge
                variant="outline"
                size="sm"
                className="bg-emerald-50 text-emerald-700 border-emerald-200 font-mono text-[10.5px] font-bold"
              >
                28 / 30 Online
              </Badge>
            </div>
            <p className="text-xs text-slate-500 font-normal mt-1">
              Live streaming bitrate, frame rate, sensor telemetry, and hardware uptime
            </p>
          </div>

          {/* Quick Metrics Bar & Action */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="hidden sm:flex items-center gap-3 text-xs font-mono bg-slate-50 border border-slate-200/80 px-3.5 py-1.5 rounded-xl">
              <div className="flex items-center gap-1.5 text-slate-600">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Avg Health: <strong className="text-slate-900 font-bold">96.8%</strong></span>
              </div>
              <span className="text-slate-300">·</span>
              <div className="flex items-center gap-1.5 text-slate-600">
                <Zap className="w-3.5 h-3.5 text-blue-600" />
                <span>Avg Latency: <strong className="text-slate-900 font-bold">18.2ms</strong></span>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleViewFleet}
              className="text-xs font-semibold text-blue-600 bg-blue-50/60 border-blue-200 hover:bg-blue-100 hover:text-blue-700 rounded-xl"
            >
              <span>Manage Fleet</span>
              <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </div>
        </div>

        {/* Diagnostics Table */}
        <div className="overflow-x-auto flex-1 min-h-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-slate-50/50 bg-slate-50/50 border-slate-100">
                <TableHead className="py-3 px-5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Camera / Sector
                </TableHead>
                <TableHead className="py-3 px-5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Optical Health
                </TableHead>
                <TableHead className="py-3 px-5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  FPS
                </TableHead>
                <TableHead className="py-3 px-5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Latency
                </TableHead>
                <TableHead className="py-3 px-5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Bitrate & Protocol
                </TableHead>
                <TableHead className="py-3 px-5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Uptime
                </TableHead>
                <TableHead className="py-3 px-5 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-right">
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cameraList.map((cam) => {
                const isGood = cam.healthPercentage >= 90;
                const isFair = cam.healthPercentage >= 80 && cam.healthPercentage < 90;

                return (
                  <TableRow
                    key={cam.id}
                    className="hover:bg-slate-50/80 transition-colors border-slate-100"
                  >
                    {/* Camera Code & Location */}
                    <TableCell className="py-3 px-5">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono font-bold text-xs bg-slate-100 border border-slate-200/90 text-slate-900 px-2 py-0.5 rounded-md">
                          {cam.cameraCode}
                        </span>
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 text-xs truncate max-w-[200px]">
                            {cam.name}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">
                            {cam.location}
                          </div>
                        </div>
                      </div>
                    </TableCell>

                    {/* Health Progress */}
                    <TableCell className="py-3 px-5">
                      <div className="flex items-center gap-2.5 min-w-[130px]">
                        <Progress
                          value={cam.healthPercentage}
                          className="h-2 w-20 bg-slate-100"
                        />
                        <span
                          className={cn(
                            'font-mono text-xs font-bold',
                            isGood
                              ? 'text-emerald-600'
                              : isFair
                              ? 'text-amber-600'
                              : 'text-rose-600'
                          )}
                        >
                          {cam.healthPercentage}%
                        </span>
                      </div>
                    </TableCell>

                    {/* Frame Rate */}
                    <TableCell className="py-3 px-5 font-mono text-xs text-slate-700 font-medium">
                      {cam.fps} FPS
                    </TableCell>

                    {/* Latency */}
                    <TableCell className="py-3 px-5">
                      <div className="flex items-center gap-1.5 font-mono text-xs text-slate-700">
                        <span
                          className={cn(
                            'w-1.5 h-1.5 rounded-full',
                            cam.latencyMs < 25 ? 'bg-emerald-500' : 'bg-amber-500'
                          )}
                        />
                        <span>{cam.latencyMs}ms</span>
                      </div>
                    </TableCell>

                    {/* Bitrate & Protocol */}
                    <TableCell className="py-3 px-5">
                      <div className="font-mono text-xs text-slate-700">
                        <span>{cam.bitrate}</span>
                        <span className="text-slate-400 text-[11px] ml-1.5 font-sans">
                          ({cam.streamProtocol || 'RTSP'})
                        </span>
                      </div>
                    </TableCell>

                    {/* Uptime */}
                    <TableCell className="py-3 px-5 font-mono text-xs text-slate-600 font-medium">
                      {cam.uptime || '99.9%'}
                    </TableCell>

                    {/* Connection Status Badge */}
                    <TableCell className="py-3 px-5 text-right">
                      <StatusBadge status={cam.connectionStatus} size="sm" />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        {/* Footer Summary */}
        <div className="p-3 px-5 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-blue-600" />
            <span>Telemetry refreshed automatically every 3 seconds</span>
          </span>
          <span className="font-mono text-[11px] text-slate-400">
            TOTAL CHANNELS: 30 SENSORS
          </span>
        </div>
      </Card>
    );
  }

  // Single card mode (if used elsewhere)
  if (!cameraHealth) return null;

  const isOffline = cameraHealth.connectionStatus === 'Offline';

  return (
    <Card
      className={cn(
        'p-5 bg-white border-slate-200 shadow-2xs hover:border-slate-300 hover:shadow-sm transition-all duration-200 flex flex-col justify-between',
        isOffline && 'opacity-70 bg-slate-50',
        className
      )}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="font-mono font-bold text-xs text-slate-900">
              {cameraHealth.cameraCode}
            </span>
            <span className="text-xs text-slate-500 truncate max-w-[130px]">
              · {cameraHealth.location}
            </span>
          </div>
          <p className="text-xs text-slate-500 truncate mt-0.5">
            {cameraHealth.name}
          </p>
        </div>
        <StatusBadge status={cameraHealth.connectionStatus} size="sm" />
      </div>

      {/* Progress */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="text-slate-500 text-[12px]">Optical Health</span>
          <span className="font-mono font-bold text-xs text-emerald-600">
            {cameraHealth.healthPercentage}%
          </span>
        </div>
        <Progress value={cameraHealth.healthPercentage} className="h-1.5 bg-slate-100" />
      </div>

      <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-slate-100 text-xs font-mono">
        <div className="bg-slate-50 p-2 rounded-xl border border-slate-200/90 text-center">
          <span className="text-slate-400 block text-[10px] uppercase font-sans font-medium">FPS</span>
          <span className="text-slate-900 font-bold text-xs">{cameraHealth.fps}</span>
        </div>
        <div className="bg-slate-50 p-2 rounded-xl border border-slate-200/90 text-center">
          <span className="text-slate-400 block text-[10px] uppercase font-sans font-medium">Latency</span>
          <span className="text-slate-900 font-bold text-xs">{cameraHealth.latencyMs}ms</span>
        </div>
        <div className="bg-slate-50 p-2 rounded-xl border border-slate-200/90 text-center">
          <span className="text-slate-400 block text-[10px] uppercase font-sans font-medium">Bitrate</span>
          <span className="text-slate-900 font-bold text-xs">{cameraHealth.bitrate.split(' ')[0]}M</span>
        </div>
      </div>
    </Card>
  );
};
