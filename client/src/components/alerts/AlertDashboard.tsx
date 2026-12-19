import React from 'react';
import {
  Bell,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  Camera,
  Clock,
  RefreshCw,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface MetricData {
  title: string;
  value: string | number;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  description: string;
  icon: React.ComponentType<any>;
  color: 'blue' | 'red' | 'orange' | 'emerald' | 'purple' | 'slate';
}

interface AlertDashboardProps {
  metrics: {
    total: number;
    active: number;
    critical: number;
    resolvedToday: number;
    camerasWithAlerts: number;
    avgResponseTime: string;
  };
  lastUpdated: Date;
  onRefresh: () => void;
  isRefreshing: boolean;
  newAlertsCount: number;
  onLoadNewAlerts: () => void;
}

export const AlertDashboard: React.FC<AlertDashboardProps> = ({
  metrics,
  lastUpdated,
  onRefresh,
  isRefreshing,
  newAlertsCount,
  onLoadNewAlerts,
}) => {
  const metricCards: MetricData[] = [
    {
      title: 'Total Alerts',
      value: metrics.total,
      change: '+14% vs avg shift',
      trend: 'up',
      description: 'Historical alert count (this shift)',
      icon: Bell,
      color: 'blue',
    },
    {
      title: 'Active Alerts',
      value: metrics.active,
      change: '-12% in last hour',
      trend: 'down',
      description: 'Alerts currently unresolved',
      icon: AlertTriangle,
      color: 'orange',
    },
    {
      title: 'Critical Alerts',
      value: metrics.critical,
      change: 'Requires dispatch',
      trend: 'neutral',
      description: 'Severe threats & breaches',
      icon: ShieldAlert,
      color: 'red',
    },
    {
      title: 'Resolved Today',
      value: metrics.resolvedToday,
      change: '94.2% resolution rate',
      trend: 'up',
      description: 'Handled & closed by officers',
      icon: CheckCircle2,
      color: 'emerald',
    },
    {
      title: 'Cameras with Alerts',
      value: metrics.camerasWithAlerts,
      change: '2 offline sensors',
      trend: 'down',
      description: 'CCTV hardware with issues',
      icon: Camera,
      color: 'purple',
    },
    {
      title: 'Avg Response Time',
      value: metrics.avgResponseTime,
      change: '45s vs target standard',
      trend: 'down',
      description: 'Time from AI flag to RPF dispatch',
      icon: Clock,
      color: 'slate',
    },
  ];

  const colorStyles = {
    blue: { iconBg: 'bg-blue-50 text-blue-600 border-blue-100', trendText: 'text-blue-600' },
    orange: { iconBg: 'bg-amber-50 text-amber-600 border-amber-100', trendText: 'text-amber-600' },
    red: { iconBg: 'bg-rose-50 text-rose-600 border-rose-100', trendText: 'text-rose-600' },
    emerald: { iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-100', trendText: 'text-emerald-600' },
    purple: { iconBg: 'bg-purple-50 text-purple-600 border-purple-100', trendText: 'text-purple-600' },
    slate: { iconBg: 'bg-slate-50 text-slate-600 border-slate-200', trendText: 'text-slate-600' },
  };

  return (
    <div className="space-y-4">
      {/* Real-Time Status Header Banner */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-white border border-[#E5E7EB] rounded-xl p-3.5 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="relative flex h-3 w-3 items-center justify-center">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900">Real-Time Threat Status: Active</span>
              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md font-semibold">
                <Activity className="w-3 h-3 text-emerald-600" />
                Live Sync Active
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Auto-refreshes every 10s &middot; Last Sync: <span className="font-mono text-slate-700">{lastUpdated.toLocaleTimeString()}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {newAlertsCount > 0 && (
            <button
              onClick={onLoadNewAlerts}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-blue-700 transition cursor-pointer"
            >
              <span className="w-2 h-2 bg-white rounded-full animate-ping" />
              <span>Load {newAlertsCount} New Alert{newAlertsCount > 1 ? 's' : ''}</span>
            </button>
          )}

          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={cn("h-3.5 w-3.5 text-slate-500", isRefreshing && "animate-spin")} />
            <span>Sync Feeds</span>
          </button>
        </div>
      </div>

      {/* 6 Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        {metricCards.map((card, idx) => {
          const IconComponent = card.icon;
          const styles = colorStyles[card.color];

          return (
            <div
              key={idx}
              className="bg-white border border-[#E5E7EB] rounded-xl p-3.5 shadow-2xs hover:shadow-xs transition-all duration-150 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold text-slate-500 truncate">{card.title}</span>
                <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border", styles.iconBg)}>
                  <IconComponent className="w-3.5 h-3.5" />
                </div>
              </div>

              <div className="my-0.5">
                <span className="text-xl sm:text-2xl font-bold font-sans text-slate-900 tracking-tight">
                  {card.value}
                </span>
              </div>

              <div className="mt-1 flex flex-col gap-0.5">
                <div className="flex items-center gap-1 text-[11px] font-semibold">
                  {card.trend === 'up' && <ArrowUpRight className="w-3 h-3 text-emerald-500" />}
                  {card.trend === 'down' && <ArrowDownRight className="w-3 h-3 text-emerald-500" />}
                  <span className={styles.trendText}>{card.change}</span>
                </div>
                <span className="text-[10px] text-slate-400 truncate">{card.description}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
