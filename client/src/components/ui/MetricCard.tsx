import React from 'react';
import {
  Camera,
  Video,
  Users,
  Bell,
  AlertTriangle,
  ShieldCheck,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { KPIMetric } from '../../types/dashboard.types';
import { Card } from './card';

interface MetricCardProps {
  metric: KPIMetric;
  className?: string;
  onClick?: () => void;
}

const iconMap = {
  Camera: Camera,
  Video: Video,
  Users: Users,
  Bell: Bell,
  AlertTriangle: AlertTriangle,
  ShieldCheck: ShieldCheck,
  Activity: Activity,
};

export const MetricCard: React.FC<MetricCardProps> = ({
  metric,
  className,
  onClick,
}) => {
  const Icon = iconMap[metric.iconName] || Activity;

  const getColorClasses = (color: KPIMetric['statusColor']) => {
    switch (color) {
      case 'blue':
        return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'emerald':
        return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'purple':
        return 'bg-purple-50 text-purple-600 border-purple-100';
      case 'amber':
        return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'rose':
        return 'bg-rose-50 text-rose-600 border-rose-100';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  // Clean secondary label by stripping duplicate leading "+X%" or "-X%" if present
  const cleanLabel = metric.trendLabel
    ? metric.trendLabel.replace(/^([+-]?\d+(\.\d+)?%?\s*)/, '').trim() || metric.trendLabel
    : '';

  // Elegant value renderer for standalone numbers vs ratio values (e.g. 28 / 30)
  const renderValue = () => {
    const rawVal = metric.formattedValue || String(metric.value);
    if (rawVal.includes('/')) {
      const [current, total] = rawVal.split('/').map((s) => s.trim());
      return (
        <div className="flex items-baseline gap-1 font-sans">
          <span className="text-2xl sm:text-[26px] font-bold text-slate-900 tracking-tight tabular-nums">
            {current}
          </span>
          <span className="text-xs sm:text-sm font-semibold text-slate-400">
            / {total}
          </span>
        </div>
      );
    }

    return (
      <div className="text-2xl sm:text-[26px] font-bold text-slate-900 tracking-tight tabular-nums font-sans">
        {rawVal}
      </div>
    );
  };

  return (
    <Card
      onClick={onClick}
      className={cn(
        'p-4 sm:p-4.5 bg-white border-slate-200/90 shadow-2xs hover:border-slate-300 hover:shadow-xs transition-all duration-200 flex flex-col justify-between group select-none min-h-[148px] rounded-2xl',
        onClick ? 'cursor-pointer' : '',
        className
      )}
    >
      {/* Top Row: Metric Title & Icon */}
      <div className="flex items-start justify-between gap-2">
        <span className="text-[12px] font-semibold text-slate-600 leading-snug tracking-tight">
          {metric.title}
        </span>
        <div
          className={cn(
            'w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 shadow-2xs',
            getColorClasses(metric.statusColor)
          )}
        >
          <Icon className="w-4 h-4" />
        </div>
      </div>

      {/* Middle Row: Refined Metric Number */}
      <div className="my-1.5">
        {renderValue()}
      </div>

      {/* Bottom Row: Trend Pill & Full Label */}
      <div className="flex items-center gap-1.5 pt-2 border-t border-slate-100 text-xs">
        {metric.trend === 'up' && (
          <span className="inline-flex items-center font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-1.5 py-0.5 rounded-md text-[10.5px] shrink-0 font-mono">
            <ArrowUpRight className="w-3 h-3 mr-0.5" />
            {metric.change > 0 ? `+${metric.change}%` : `${metric.change}%`}
          </span>
        )}
        {metric.trend === 'down' && (
          <span className="inline-flex items-center font-bold text-rose-700 bg-rose-50 border border-rose-200/80 px-1.5 py-0.5 rounded-md text-[10.5px] shrink-0 font-mono">
            <ArrowDownRight className="w-3 h-3 mr-0.5" />
            {metric.change}%
          </span>
        )}
        {metric.trend === 'neutral' && (
          <span className="inline-flex items-center font-semibold text-slate-600 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded-md text-[10.5px] shrink-0 font-mono">
            <Minus className="w-3 h-3 mr-0.5" />
            0%
          </span>
        )}

        <span
          className="text-slate-500 text-[11px] font-medium leading-tight line-clamp-2"
          title={metric.trendLabel}
        >
          {cleanLabel || metric.trendLabel}
        </span>
      </div>
    </Card>
  );
};
