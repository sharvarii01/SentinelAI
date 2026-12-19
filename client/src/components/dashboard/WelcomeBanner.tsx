import React from 'react';
import {
  RefreshCw,
  Download,
} from 'lucide-react';
import type { RailwayStatus } from '../../types/dashboard.types';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface WelcomeBannerProps {
  status?: RailwayStatus;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  className?: string;
}

export const WelcomeBanner: React.FC<WelcomeBannerProps> = ({
  status,
  onRefresh,
  isRefreshing = false,
  className,
}) => {
  if (!status) return null;

  const isElevated =
    status.socStatus === 'ELEVATED' || status.socStatus === 'HIGH_ALERT';
  const division = status.division || 'Delhi Division';
  const zone = status.zone || 'Northern Railway (NR)';

  return (
    <Card
      className={cn(
        'bg-white border-slate-200 shadow-2xs hover:border-slate-300 transition-all duration-200 p-6 sm:p-7',
        className
      )}
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        {/* Left: Station Identity & SOC Header */}
        <div className="flex items-start gap-4.5">
          <div>
            {/* Title & Status Pills */}
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 font-sans">
                {status.stationName}
              </h1>

              <Badge
                variant="outline"
                className={cn(
                  'px-2.5 py-0.5 text-[11px] font-bold border rounded-lg',
                  isElevated
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                )}
              >
                <span
                  className={cn(
                    'w-1.5 h-1.5 rounded-full mr-1.5 inline-block',
                    isElevated ? 'bg-amber-500 animate-ping' : 'bg-emerald-500'
                  )}
                />
                {status.socStatus === 'NORMAL'
                  ? 'All Systems Normal'
                  : status.socStatus}
              </Badge>

              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                {status.stationCode}
              </span>
            </div>

            {/* Division & Subtitle */}
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium mt-1.5 flex-wrap">
              <span className="text-slate-700 font-semibold">{zone}</span>
              <span className="text-slate-300">·</span>
              <span>{division}</span>
              <span className="text-slate-300">·</span>
              <span className="text-slate-400 font-mono">Security Operations Center (SOC-01)</span>
            </div>
          </div>
        </div>

        {/* Right: Quick Action Controls & Live Sync */}
        <div className="flex items-center gap-3 shrink-0 self-start lg:self-center border-t lg:border-t-0 pt-4 lg:pt-0 border-slate-100 w-full lg:w-auto justify-between lg:justify-end">
          {onRefresh && (
            <Button
              onClick={onRefresh}
              disabled={isRefreshing}
              variant="outline"
              size="sm"
              className="h-9 px-3.5 gap-2 font-semibold text-slate-700 bg-white hover:bg-slate-50 border-slate-200 shadow-2xs text-xs cursor-pointer rounded-xl"
              title="Sync all live telemetry streams"
            >
              <RefreshCw
                className={cn(
                  'w-3.5 h-3.5 text-slate-500',
                  isRefreshing && 'animate-spin text-blue-600'
                )}
              />
              <span>Sync Telemetry</span>
            </Button>
          )}

          <Button
            size="sm"
            className="h-9 px-4 gap-2 font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-2xs text-xs cursor-pointer rounded-xl"
            title="Generate comprehensive shift incident briefing"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Shift Dossier</span>
          </Button>
        </div>
      </div>
    </Card>
  );
};
