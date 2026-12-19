import React from 'react';
import { cn } from '@/lib/utils';
import { Card } from './card';

interface StatCardProps {
  label: string;
  value: string | number;
  subvalue?: string;
  icon?: React.ReactNode;
  statusColor?: 'emerald' | 'blue' | 'amber' | 'rose' | 'slate';
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subvalue,
  icon,
  statusColor = 'slate',
  className,
}) => {
  const getBorderAccent = (color: typeof statusColor) => {
    switch (color) {
      case 'emerald':
        return 'border-l-emerald-500';
      case 'blue':
        return 'border-l-blue-600';
      case 'amber':
        return 'border-l-amber-500';
      case 'rose':
        return 'border-l-rose-500';
      default:
        return 'border-l-slate-400';
    }
  };

  const getIconBg = (color: typeof statusColor) => {
    switch (color) {
      case 'emerald':
        return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'blue':
        return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'amber':
        return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'rose':
        return 'bg-rose-50 text-rose-600 border-rose-100';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  return (
    <Card
      className={cn(
        'border-l-4 p-4.5 shadow-2xs hover:shadow-xs flex items-center justify-between gap-3',
        getBorderAccent(statusColor),
        className
      )}
    >
      <div className="min-w-0">
        <span className="text-xs font-semibold text-slate-500 block truncate">
          {label}
        </span>
        <div className="text-xl font-bold text-slate-900 font-sans mt-0.5 tracking-tight">
          {value}
        </div>
        {subvalue && (
          <span className="text-[11px] text-slate-500 block truncate mt-0.5 font-normal">
            {subvalue}
          </span>
        )}
      </div>
      {icon && (
        <div
          className={cn(
            'w-10 h-10 rounded-xl border flex items-center justify-center shrink-0',
            getIconBg(statusColor)
          )}
        >
          {icon}
        </div>
      )}
    </Card>
  );
};
