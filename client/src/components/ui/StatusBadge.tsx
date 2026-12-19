import React from 'react';
import { Badge } from './badge';
import { cn } from '@/lib/utils';
import {
  ShieldAlert,
  AlertTriangle,
  Info,
  CheckCircle2,
  Clock,
  Radio,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { SeverityLevel, AlertStatus, CameraStatus, ConnectionStatus } from '../../types/dashboard.types';

type BadgeType =
  | SeverityLevel
  | AlertStatus
  | CameraStatus
  | ConnectionStatus
  | 'NORMAL'
  | 'ELEVATED'
  | 'HIGH_ALERT'
  | 'Dispatched'
  | 'Acknowledged'
  | 'Escalated'
  | string;

interface StatusBadgeProps {
  status: BadgeType;
  className?: string;
  size?: 'sm' | 'default' | 'lg';
  showIcon?: boolean;
  showDot?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  className,
  size = 'default',
  showIcon = false,
  showDot = true,
}) => {
  const getBadgeConfig = () => {
    switch (status) {
      // Severity Levels
      case 'Critical':
      case 'HIGH_ALERT':
        return {
          variant: 'destructive' as const,
          dotColor: 'bg-red-500 animate-pulse',
          icon: ShieldAlert,
          label: status === 'HIGH_ALERT' ? 'HIGH ALERT' : 'Critical',
        };
      case 'High':
      case 'ELEVATED':
      case 'Escalated':
        return {
          variant: 'warning' as const,
          dotColor: 'bg-amber-500',
          icon: AlertTriangle,
          label: status === 'ELEVATED' ? 'ELEVATED' : status,
        };
      case 'Medium':
      case 'Investigating':
      case 'Dispatched':
        return {
          variant: 'warning' as const,
          dotColor: 'bg-amber-500',
          icon: Clock,
          label: status,
        };
      case 'Low':
      case 'Acknowledged':
        return {
          variant: 'default' as const,
          dotColor: 'bg-blue-500',
          icon: Info,
          label: status,
        };

      // General Statuses
      case 'Active':
        return {
          variant: 'destructive' as const,
          dotColor: 'bg-red-500 animate-pulse',
          icon: Radio,
          label: 'Active',
        };
      case 'Resolved':
      case 'NORMAL':
      case 'Online':
      case 'Stable':
        return {
          variant: 'success' as const,
          dotColor: 'bg-emerald-500',
          icon: status === 'Stable' ? Wifi : CheckCircle2,
          label: status === 'NORMAL' ? 'NORMAL OPS' : status,
        };
      case 'Offline':
        return {
          variant: 'secondary' as const,
          dotColor: 'bg-slate-400',
          icon: WifiOff,
          label: 'Offline',
        };
      case 'Degraded':
        return {
          variant: 'warning' as const,
          dotColor: 'bg-amber-500',
          icon: AlertTriangle,
          label: 'Degraded',
        };
      case 'Recording':
        return {
          variant: 'destructive' as const,
          dotColor: 'bg-red-500 animate-pulse',
          icon: Radio,
          label: 'REC',
        };

      default:
        return {
          variant: 'secondary' as const,
          dotColor: 'bg-slate-400',
          icon: Info,
          label: status,
        };
    }
  };

  const config = getBadgeConfig();
  const Icon = config.icon;

  return (
    <Badge
      variant={config.variant}
      size={size}
      className={cn('font-medium tracking-tight whitespace-nowrap', className)}
    >
      {showDot && (
        <span
          className={cn(
            'rounded-full shrink-0',
            size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2',
            config.dotColor
          )}
        />
      )}
      {showIcon && <Icon className={cn(size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5')} />}
      <span>{config.label}</span>
    </Badge>
  );
};
