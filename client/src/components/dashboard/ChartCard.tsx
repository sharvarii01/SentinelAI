import React from 'react';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  height?: number | string;
}

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  headerAction,
  children,
  className,
  height = 340,
}) => {
  return (
    <Card
      className={cn(
        'p-6 bg-white border-slate-200 shadow-2xs hover:border-slate-300 hover:shadow-sm transition-all duration-200 flex flex-col justify-between',
        className
      )}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-3 border-b border-slate-100">
        <div>
          <h3 className="text-[15px] font-bold text-slate-900 tracking-tight">
            {title}
          </h3>
          {subtitle && (
            <p className="text-[13px] text-slate-500 font-normal mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
        {headerAction && <div className="shrink-0">{headerAction}</div>}
      </div>

      {/* Chart Canvas Area */}
      <div className="w-full flex-1 min-h-0 min-w-0" style={{ height }}>
        {children}
      </div>
    </Card>
  );
};
