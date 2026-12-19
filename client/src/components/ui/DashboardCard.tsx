import React from 'react';
import { cn } from '@/lib/utils';
import { Card } from './card';

interface DashboardCardProps {
  children: React.ReactNode;
  className?: string;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  noPadding?: boolean;
}

export const DashboardCard: React.FC<DashboardCardProps> = ({
  children,
  className,
  header,
  footer,
  title,
  subtitle,
  action,
  noPadding = false,
}) => {
  return (
    <Card
      className={cn(
        'hover:border-slate-300 hover:shadow-sm transition-all duration-200 flex flex-col',
        className
      )}
    >
      {/* Header if passed via props */}
      {(title || header) && (
        <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between gap-4">
          {header || (
            <div>
              {title && (
                <h3 className="text-sm font-semibold text-slate-900 tracking-tight">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="text-xs text-slate-500 font-normal mt-0.5">
                  {subtitle}
                </p>
              )}
            </div>
          )}
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}

      {/* Body */}
      <div className={cn('flex-1', noPadding ? 'p-0' : 'p-6')}>
        {children}
      </div>

      {/* Footer */}
      {footer && (
        <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/50 rounded-b-2xl">
          {footer}
        </div>
      )}
    </Card>
  );
};
