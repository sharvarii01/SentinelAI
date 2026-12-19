import React, { useState, useMemo } from 'react';
import {
  Search,
  CheckCircle2,
  ChevronRight,
  Shield,
  Clock,
  User,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { RecentAlert, AlertStatus } from '../../types/dashboard.types';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface AlertTableProps {
  alerts: RecentAlert[];
  onStatusChange?: (alertId: string, newStatus: AlertStatus) => void;
  className?: string;
  onViewAll?: () => void;
}

export const AlertTable: React.FC<AlertTableProps> = ({
  alerts,
  onStatusChange,
  className,
  onViewAll,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedAlert, setSelectedAlert] = useState<RecentAlert | null>(null);

  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      const matchesSearch =
        alert.event.toLowerCase().includes(searchTerm.toLowerCase()) ||
        alert.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        alert.cameraCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        alert.alertCode.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesSeverity =
        selectedSeverity === 'ALL' || alert.severity === selectedSeverity;

      const matchesStatus =
        selectedStatus === 'ALL' || alert.status === selectedStatus;

      return matchesSearch && matchesSeverity && matchesStatus;
    });
  }, [alerts, searchTerm, selectedSeverity, selectedStatus]);

  const activeAlertsCount = alerts.filter((a) => a.status !== 'Resolved').length;

  return (
    <Card
      className={cn(
        'w-full bg-white border-slate-200 shadow-2xs hover:border-slate-300 transition-all duration-200 overflow-hidden',
        className
      )}
    >
      {/* 28px Card Header Padding */}
      <div className="p-6 sm:p-7 border-b border-slate-100 bg-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Header Title & Subtitle */}
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                Recent Security Incidents
              </h2>
              <Badge
                variant="outline"
                size="sm"
                className="bg-red-50 text-red-700 border-red-200 text-xs font-semibold px-2.5 py-0.5"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-red-600 mr-1.5 animate-pulse" />
                {activeAlertsCount} Active Anomalies
              </Badge>
            </div>
            <p className="text-sm text-slate-500 font-normal mt-1">
              Comprehensive real-time incident log requiring investigation, operator review, or RPF field intervention
            </p>
          </div>

          {/* Clean Toolbar: Search + Severity Filter Chips + Status Select */}
          <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                type="text"
                placeholder="Search by event, location, camera..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 h-9 text-sm bg-slate-50 border-slate-200 focus:bg-white rounded-xl"
              />
            </div>

            {/* Severity Filter Toggle Buttons */}
            <div className="flex items-center bg-slate-100/90 p-1 rounded-xl text-xs">
              {['ALL', 'Critical', 'High', 'Medium'].map((sev) => (
                <button
                  key={sev}
                  onClick={() => setSelectedSeverity(sev)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg font-medium text-xs transition-all cursor-pointer',
                    selectedSeverity === sev
                      ? 'bg-white text-slate-900 shadow-2xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  )}
                >
                  {sev === 'ALL' ? 'All Severities' : sev}
                </button>
              ))}
            </div>

            {/* Status Select Filter */}
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-[130px] h-9 text-xs font-semibold border-slate-200 bg-white rounded-xl">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Investigating">Investigating</SelectItem>
                <SelectItem value="Resolved">Resolved</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Spacious Full-Width Table */}
      <div className="w-full overflow-x-auto">
        <Table className="w-full">
          <TableHeader className="bg-slate-50/90 border-b border-slate-200">
            <TableRow className="hover:bg-transparent">
              <TableHead className="py-3.5 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider w-[140px]">
                Time
              </TableHead>
              <TableHead className="py-3.5 px-5 text-xs font-bold text-slate-500 uppercase tracking-wider w-[220px]">
                Camera & Location
              </TableHead>
              <TableHead className="py-3.5 px-5 text-xs font-bold text-slate-500 uppercase tracking-wider">
                Incident & Event Description
              </TableHead>
              <TableHead className="py-3.5 px-5 text-xs font-bold text-slate-500 uppercase tracking-wider w-[130px]">
                Severity
              </TableHead>
              <TableHead className="py-3.5 px-5 text-xs font-bold text-slate-500 uppercase tracking-wider w-[140px]">
                Status
              </TableHead>
              <TableHead className="py-3.5 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider text-right w-[160px]">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAlerts.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-16 text-center text-slate-400 text-sm"
                >
                  No security incidents found matching your filter criteria.
                </TableCell>
              </TableRow>
            ) : (
              filteredAlerts.map((alert) => (
                <TableRow
                  key={alert.id}
                  className="hover:bg-slate-50/90 transition-colors border-slate-100 cursor-pointer group"
                  onClick={() => setSelectedAlert(alert)}
                >
                  {/* Time Column with 18-20px vertical padding */}
                  <TableCell className="py-5 px-6 whitespace-nowrap align-top">
                    <div className="font-semibold text-sm text-slate-900 font-mono">
                      {alert.timestamp}
                    </div>
                    <div className="text-xs text-slate-400 font-sans mt-0.5 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>{alert.timeAgo}</span>
                    </div>
                  </TableCell>

                  {/* Camera & Location Column */}
                  <TableCell className="py-5 px-5 align-top">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge
                        variant="outline"
                        size="sm"
                        className="font-mono text-xs font-bold px-2 py-0.5 bg-slate-50 text-slate-700 border-slate-200"
                      >
                        {alert.cameraCode}
                      </Badge>
                    </div>
                    <div
                      className="text-sm font-medium text-slate-800 leading-snug"
                      title={alert.location}
                    >
                      {alert.location}
                    </div>
                  </TableCell>

                  {/* Incident Event Column - Main generous width */}
                  <TableCell className="py-5 px-5 align-top">
                    <div className="text-[15px] font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                      {alert.event}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-400 font-mono mt-1.5 flex-wrap">
                      <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
                        Code: {alert.alertCode}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="text-emerald-600 font-semibold">
                        AI Confidence: {alert.confidence}%
                      </span>
                      {alert.assignedOfficer && (
                        <>
                          <span className="text-slate-300">·</span>
                          <span className="text-blue-600 font-sans">
                            Officer: {alert.assignedOfficer}
                          </span>
                        </>
                      )}
                    </div>
                  </TableCell>

                  {/* Severity Column */}
                  <TableCell className="py-5 px-5 whitespace-nowrap align-top">
                    <StatusBadge status={alert.severity} size="sm" />
                  </TableCell>

                  {/* Status Column */}
                  <TableCell className="py-5 px-5 whitespace-nowrap align-top">
                    <StatusBadge status={alert.status} size="sm" />
                  </TableCell>

                  {/* Action Column */}
                  <TableCell
                    className="py-5 px-6 text-right whitespace-nowrap align-top"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center justify-end gap-2">
                      {alert.status !== 'Resolved' ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onStatusChange?.(alert.id, 'Resolved')}
                          className="h-8 px-3 text-xs font-semibold bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800 cursor-pointer shadow-2xs"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mr-1.5" />
                          Resolve
                        </Button>
                      ) : (
                        <span className="text-xs text-slate-400 font-medium px-2 py-1 bg-slate-50 border border-slate-100 rounded-lg">
                          Resolved
                        </span>
                      )}
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setSelectedAlert(alert)}
                        className="h-8 w-8 text-slate-400 hover:text-slate-900 rounded-lg"
                        title="View Full Incident Details"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Footer Bar */}
      <div className="p-4 px-7 border-t border-slate-100 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-slate-500">
        <span>
          Showing <strong className="text-slate-900 font-mono">{filteredAlerts.length}</strong> of{' '}
          <strong className="text-slate-900 font-mono">{alerts.length}</strong> total incidents logged
        </span>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-600">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Telemetry Synchronized</span>
          </div>
          {onViewAll && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onViewAll}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 h-7 px-2.5"
            >
              Open Incident Management Center →
            </Button>
          )}
        </div>
      </div>

      {/* Incident Detail Modal with shadcn Dialog */}
      <Dialog
        open={!!selectedAlert}
        onOpenChange={(open) => !open && setSelectedAlert(null)}
      >
        {selectedAlert && (
          <DialogContent className="max-w-lg bg-white rounded-2xl p-6">
            <DialogHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <DialogTitle className="text-lg font-bold text-slate-900">
                    Incident Record #{selectedAlert.alertCode}
                  </DialogTitle>
                  <DialogDescription className="text-xs text-slate-500 mt-0.5">
                    Automated Neural Detection & Spatial Telemetry Log
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="my-4 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3.5 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-500 block text-xs font-medium">Camera Feed</span>
                  <span className="font-mono text-slate-900 font-bold text-sm">
                    {selectedAlert.cameraCode}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-xs font-medium">Recorded Time</span>
                  <span className="font-mono text-slate-900 font-medium text-xs">
                    {selectedAlert.timestamp} ({selectedAlert.timeAgo})
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-xs font-medium mb-1">Severity Level</span>
                  <StatusBadge status={selectedAlert.severity} size="sm" />
                </div>
                <div>
                  <span className="text-slate-500 block text-xs font-medium">AI Confidence</span>
                  <span className="font-mono text-emerald-600 font-bold text-sm">
                    {selectedAlert.confidence}%
                  </span>
                </div>
              </div>

              <div>
                <span className="text-slate-500 block text-xs font-medium">Location</span>
                <span className="text-slate-900 font-semibold text-sm">{selectedAlert.location}</span>
              </div>

              <div>
                <span className="text-slate-500 block text-xs font-medium">Event Description</span>
                <p className="text-slate-700 mt-1 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-sm font-normal">
                  {selectedAlert.event}
                </p>
              </div>

              {selectedAlert.assignedOfficer && (
                <div className="flex items-center gap-2 bg-blue-50/60 p-3 rounded-xl border border-blue-100 text-xs">
                  <User className="w-4 h-4 text-blue-600" />
                  <span className="text-slate-600 font-medium">Assigned Officer:</span>
                  <span className="text-blue-900 font-bold">{selectedAlert.assignedOfficer}</span>
                </div>
              )}
            </div>

            <DialogFooter className="gap-2 sm:gap-0 pt-3 border-t border-slate-100">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedAlert(null)}
              >
                Close
              </Button>
              {selectedAlert.status !== 'Resolved' && (
                <Button
                  size="sm"
                  onClick={() => {
                    onStatusChange?.(selectedAlert.id, 'Resolved');
                    setSelectedAlert(null);
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 mr-1.5" />
                  Resolve Incident
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </Card>
  );
};
