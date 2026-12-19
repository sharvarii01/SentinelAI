import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { ScrollArea } from '../ui/scroll-area';
import type { IncidentAlert, IncidentStatus } from '../../types/timeline.types';
import { incidentStore } from '../../services/incidentStore';
import { format, parseISO } from 'date-fns';
import {
  Clock,
  ShieldCheck,
  CheckCircle2,
  Maximize2,
  Minimize2,
  X,
  Play,
  Pause,
  Camera,
  Eye,
  EyeOff,
  ZoomIn,
  UserCheck,
  Send,
  Printer,
  MapPin,
  Sparkles,
  AlertCircle,
  Clock3,
} from 'lucide-react';
import { toast } from 'sonner';

interface IncidentDetailSheetProps {
  alert: IncidentAlert | null;
  isOpen: boolean;
  onClose: () => void;
  onAlertUpdated?: (updatedAlert: IncidentAlert) => void;
}

export const IncidentDetailSheet: React.FC<IncidentDetailSheetProps> = ({
  alert,
  isOpen,
  onClose,
  onAlertUpdated,
}) => {
  const [isResolveDialogOpen, setIsResolveDialogOpen] = useState(false);
  const [actionTaken, setActionTaken] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [resolvingOfficer, setResolvingOfficer] = useState('Inspector R. K. Sharma (RPF)');
  const [resolutionStatus, setResolutionStatus] = useState<'Resolved' | 'False Positive' | 'Escalated to RPF' | 'Cleared'>('Resolved');

  // Video Controls State
  const [isPlaying, setIsPlaying] = useState(true);
  const [showAiBoxes, setShowAiBoxes] = useState(true);
  const [zoomLevel, setZoomLevel] = useState<1 | 2 | 4>(1);
  const [isMaximized, setIsMaximized] = useState(false);
  const [newNoteText, setNewNoteText] = useState('');
  const [currentTimeMs, setCurrentTimeMs] = useState(Date.now());

  useEffect(() => {
    if (!isOpen) return;
    const timer = setInterval(() => {
      setCurrentTimeMs(Date.now());
    }, 200);
    return () => clearInterval(timer);
  }, [isOpen]);

  if (!alert) return null;

  const detectionDate = parseISO(alert.detectionTime);
  const isResolved = alert.status === 'Resolved';

  const handleOpenResolveDialog = () => {
    setActionTaken(alert.actionTaken || 'Perimeter inspected and secured by on-duty RPF unit.');
    setResolutionNotes(alert.resolutionNote || 'All clear verified; no active safety threat remaining.');
    setResolvingOfficer(alert.resolvedBy || alert.assignedOfficer || 'Inspector R. K. Sharma (RPF)');
    setResolutionStatus((alert.resolutionStatus as any) || 'Resolved');
    setIsResolveDialogOpen(true);
  };

  const handleConfirmResolve = async () => {
    if (!actionTaken.trim()) {
      toast.error('Please specify the action taken');
      return;
    }

    const updated = incidentStore.resolveIncident(alert.id, {
      actionTaken: actionTaken.trim(),
      resolutionNotes: resolutionNotes.trim(),
      officer: resolvingOfficer.trim(),
      resolutionStatus,
    });

    if (updated) {
      toast.success(`Incident ${alert.incidentId} marked as ${resolutionStatus}`);
      if (onAlertUpdated) onAlertUpdated(updated);
      setIsResolveDialogOpen(false);
    }
  };

  const handleQuickStatusChange = async (status: IncidentStatus) => {
    const updated = incidentStore.updateIncidentStatus(
      alert.id,
      status,
      alert.assignedOfficer || 'Inspector R. K. Sharma'
    );
    if (updated) {
      toast.success(`Incident status updated to ${status}`);
      if (onAlertUpdated) onAlertUpdated(updated);
    }
  };

  const handleCaptureSnapshot = () => {
    toast.success(`CCTV keyframe snapshot archived for ${alert.incidentId}`);
  };

  const handleCycleZoom = () => {
    setZoomLevel((prev) => (prev === 1 ? 2 : prev === 2 ? 4 : 1));
  };

  const handleAddNote = () => {
    if (!newNoteText.trim()) return;
    toast.success('Field observation added to incident record');
    setNewNoteText('');
  };

  const handlePrintDossier = () => {
    window.print();
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent
          className={`
            p-0 flex flex-col bg-white border border-slate-200 text-slate-900 shadow-2xl transition-all duration-200 overflow-hidden
            ${
              isMaximized
                ? 'w-screen h-screen max-w-none max-h-none rounded-none'
                : 'w-[96vw] max-w-[1360px] h-[90vh] max-h-[92vh] rounded-2xl'
            }
          `}
        >
          {/* Top Clean Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between px-6 py-4 border-b border-slate-200 bg-white gap-3">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
                  {alert.incidentId}
                </span>
                <span className="font-mono text-xs text-slate-400">
                  Ref: {alert.id}
                </span>
              </div>

              {alert.severity === 'Critical' ? (
                <Badge variant="destructive" className="text-xs font-semibold px-2.5 py-0.5">
                  Critical Priority
                </Badge>
              ) : alert.severity === 'Warning' || alert.severity === 'High' ? (
                <Badge variant="warning" className="text-xs font-semibold px-2.5 py-0.5">
                  Warning / High
                </Badge>
              ) : (
                <Badge variant="default" className="text-xs font-semibold px-2.5 py-0.5">
                  Routine Event
                </Badge>
              )}

              {alert.status === 'Resolved' ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Resolved
                </span>
              ) : alert.status === 'Investigating' ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                  <Clock3 className="w-3.5 h-3.5" /> Investigating
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700 bg-red-50 border border-red-200 px-2.5 py-0.5 rounded-full">
                  <AlertCircle className="w-3.5 h-3.5" /> Active Threat
                </span>
              )}

              <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight ml-1">
                {alert.eventTitle}
              </h2>
            </div>

            {/* Header Action Buttons */}
            <div className="flex items-center gap-2 self-end sm:self-auto">
              {!isResolved ? (
                <Button
                  size="sm"
                  onClick={handleOpenResolveDialog}
                  className="h-8 px-3 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-2xs cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                  Resolve Incident
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleOpenResolveDialog}
                  className="h-8 px-3 text-xs font-medium text-emerald-700 border-emerald-200 bg-emerald-50/60 hover:bg-emerald-100/60 rounded-lg cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
                  Resolution Details
                </Button>
              )}

              <Button
                variant="outline"
                size="sm"
                onClick={handlePrintDossier}
                className="h-8 px-2.5 text-xs text-slate-600 border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
                title="Print / Export Dossier"
              >
                <Printer className="w-3.5 h-3.5 mr-1 text-slate-500" />
                <span className="hidden sm:inline">Export</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsMaximized(!isMaximized)}
                className="h-8 px-2 text-xs text-slate-600 border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
                title={isMaximized ? 'Restore View' : 'Maximize Window'}
              >
                {isMaximized ? (
                  <Minimize2 className="w-3.5 h-3.5" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" />
                )}
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="h-8 w-8 p-0 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                title="Close (ESC)"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Sub-Header Metadata Strip */}
          <div className="flex flex-wrap items-center justify-between px-6 py-2.5 border-b border-slate-100 bg-slate-50/80 text-xs text-slate-600 gap-y-1">
            <div className="flex items-center gap-4 flex-wrap">
              <span className="flex items-center gap-1.5 font-medium text-slate-700">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {format(detectionDate, 'dd MMMM yyyy, HH:mm:ss')} IST
              </span>
              <span className="text-slate-300">•</span>
              <span className="flex items-center gap-1 text-slate-600">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                Sector: <strong className="text-slate-800 font-semibold">{alert.location}</strong>
              </span>
              <span className="text-slate-300">•</span>
              <span>
                Category: <strong className="text-slate-800 font-semibold">{alert.category}</strong>
              </span>
              <span className="text-slate-300">•</span>
              <span>
                Duration: <strong className="text-slate-800 font-semibold">{alert.duration}</strong>
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <span className="text-slate-500 font-mono">
                Camera: <strong className="text-slate-800 font-semibold">{alert.cameraCode}</strong> ({alert.cameraName})
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Live 30 FPS
              </span>
            </div>
          </div>

          {/* Modal Body: 2 Clean White Columns */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden bg-slate-50/40">
            {/* Left 7 Columns: Video Surveillance Player & Chronology */}
            <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-200 overflow-y-auto space-y-4 bg-white">
              {/* Clean CCTV Video Monitor Frame */}
              <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-slate-900 border border-slate-800 shadow-md flex flex-col justify-between select-none">
                {/* Clean Top Video OSD */}
                <div className="relative z-10 flex items-center justify-between p-3 text-[11px] font-mono text-white/90 drop-shadow-sm bg-gradient-to-b from-black/60 to-transparent">
                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-bold tracking-wider">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      REC ● LIVE
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-800/90 text-slate-200 text-[10px] border border-slate-700">
                      {alert.cameraCode} · {alert.zone}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-300 font-mono">
                    {format(new Date(currentTimeMs), 'yyyy-MM-dd HH:mm:ss')} IST
                  </div>
                </div>

                {/* Center Bounding Box */}
                {showAiBoxes && (
                  <div
                    className={`
                      relative z-10 mx-auto transition-transform duration-150
                      ${zoomLevel === 2 ? 'scale-125' : zoomLevel === 4 ? 'scale-150' : 'scale-100'}
                    `}
                  >
                    <div
                      className={`
                        p-3.5 sm:p-4 border-2 rounded-lg backdrop-blur-xs flex flex-col items-center justify-center text-center shadow-lg
                        ${
                          alert.severity === 'Critical'
                            ? 'border-red-500 bg-red-950/30 text-white'
                            : 'border-amber-500 bg-amber-950/30 text-white'
                        }
                      `}
                    >
                      <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-red-600 text-white font-mono text-[10px] font-bold tracking-wide mb-1">
                        <span>{alert.detectionType} ({alert.confidence}%)</span>
                      </div>
                      <p className="text-xs font-semibold text-white drop-shadow-sm">
                        {alert.location}
                      </p>
                      <p className="text-[10px] font-mono text-slate-300 mt-0.5">
                        Track ID: #TRK-{alert.incidentId.slice(-4)} · AI Confidence: {alert.confidence}%
                      </p>
                    </div>
                  </div>
                )}

                {/* Clean Bottom Video OSD */}
                <div className="relative z-10 flex items-center justify-between p-2.5 text-[10px] font-mono text-slate-300 bg-gradient-to-t from-black/80 to-transparent">
                  <span className="text-slate-300">
                    Engine: <strong className="text-white font-normal">{alert.detectionSource}</strong>
                  </span>
                  <span className="text-emerald-400 font-medium">
                    1080p @ {alert.fps} FPS · H.265 RTSP
                  </span>
                </div>
              </div>

              {/* Clean Media Control Bar */}
              <div className="flex flex-wrap items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200 gap-2">
                <div className="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="h-8 px-2.5 text-xs text-slate-700 bg-white hover:bg-slate-100 border-slate-200 cursor-pointer shadow-2xs"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5 mr-1 text-slate-600" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                        Play
                      </>
                    )}
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowAiBoxes(!showAiBoxes)}
                    className="h-8 px-2.5 text-xs text-slate-700 bg-white hover:bg-slate-100 border-slate-200 cursor-pointer shadow-2xs"
                  >
                    {showAiBoxes ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5 mr-1 text-slate-500" />
                        Hide Bounding Box
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5 mr-1 text-blue-600" />
                        Show Bounding Box
                      </>
                    )}
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleCycleZoom}
                    className="h-8 px-2.5 text-xs text-slate-700 bg-white hover:bg-slate-100 border-slate-200 cursor-pointer shadow-2xs"
                  >
                    <ZoomIn className="w-3.5 h-3.5 mr-1 text-slate-500" />
                    Zoom ({zoomLevel}x)
                  </Button>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleCaptureSnapshot}
                    className="h-8 px-3 text-xs bg-white text-slate-700 border-slate-200 hover:bg-slate-100 rounded-lg cursor-pointer shadow-2xs"
                  >
                    <Camera className="w-3.5 h-3.5 mr-1.5 text-slate-600" />
                    Save Snapshot
                  </Button>
                </div>
              </div>

              {/* Event Chronology Stepper Timeline */}
              <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200 text-xs space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    Incident Action & Investigation Log
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">IST</span>
                </div>

                <div className="space-y-2.5 pl-2 border-l-2 border-slate-200 ml-1.5 text-xs">
                  <div className="relative pl-3">
                    <span className="absolute -left-[17px] top-1 w-2 h-2 rounded-full bg-slate-400" />
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-slate-400 text-[11px]">T-00:30</span>
                      <span className="text-slate-600">Standard surveillance routine in progress</span>
                    </div>
                  </div>

                  <div className="relative pl-3">
                    <span className="absolute -left-[17px] top-1 w-2 h-2 rounded-full bg-red-500 ring-2 ring-red-100" />
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-red-700 text-[11px]">{format(detectionDate, 'HH:mm:ss')}</span>
                      <span className="font-semibold text-slate-900">AI Detection Trigger: {alert.eventTitle} ({alert.confidence}% conf)</span>
                    </div>
                  </div>

                  <div className="relative pl-3">
                    <span className="absolute -left-[17px] top-1 w-2 h-2 rounded-full bg-amber-500" />
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-amber-800 text-[11px]">T+00:45</span>
                      <span className="text-slate-700">Automated alarm transmitted to RPF Security Desk</span>
                    </div>
                  </div>

                  <div className="relative pl-3">
                    <span className="absolute -left-[17px] top-1 w-2 h-2 rounded-full bg-blue-500" />
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-blue-700 text-[11px]">T+02:15</span>
                      <span className="text-slate-700">Patrol 3 Unit on-site; inspection conducted</span>
                    </div>
                  </div>

                  {isResolved && (
                    <div className="relative pl-3">
                      <span className="absolute -left-[17px] top-1 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-emerald-100" />
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-emerald-700 text-[11px]">Resolved</span>
                        <span className="font-semibold text-emerald-900">
                          Perimeter cleared & secured by {alert.resolvedBy || 'Inspector R. K. Sharma'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right 5 Columns: Operations Dossier & Resolution Form */}
            <div className="lg:col-span-5 flex flex-col bg-slate-50/50 overflow-hidden">
              <ScrollArea className="flex-1 p-5 sm:p-6 space-y-4">
                <div className="space-y-4">
                  {/* Field Unit Assignment Card */}
                  <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-blue-600" />
                        Assigned Field Response Unit
                      </span>
                      <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                        RPF QRT CH-4
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                        <span className="text-slate-500 text-[11px] block">Responding Officer</span>
                        <span className="font-semibold text-slate-900 block truncate mt-0.5">
                          {alert.assignedOfficer || 'Inspector R. K. Sharma (RPF)'}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                        <span className="text-slate-500 text-[11px] block">Average Response Time</span>
                        <span className="font-semibold text-slate-900 font-mono block mt-0.5">
                          3.8 minutes
                        </span>
                      </div>
                    </div>

                    {/* Quick Status Buttons */}
                    <div className="pt-2 flex items-center gap-2 border-t border-slate-100">
                      <span className="text-[11px] text-slate-500">Update Status:</span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleQuickStatusChange('Investigating')}
                        className={`h-7 px-2.5 text-[11px] cursor-pointer ${
                          alert.status === 'Investigating'
                            ? 'bg-amber-50 text-amber-800 border-amber-300 font-semibold'
                            : 'text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        Investigating
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleQuickStatusChange('Active')}
                        className={`h-7 px-2.5 text-[11px] cursor-pointer ${
                          alert.status === 'Active'
                            ? 'bg-red-50 text-red-800 border-red-300 font-semibold'
                            : 'text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        Active Threat
                      </Button>
                    </div>
                  </div>

                  {/* Surveillance & Anomaly Telemetry Card */}
                  <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                      Detection Telemetry & Zone Profile
                    </span>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                        <span className="text-slate-500 text-[11px] block">AI Confidence Score</span>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-600 rounded-full"
                              style={{ width: `${alert.confidence}%` }}
                            />
                          </div>
                          <span className="font-mono font-bold text-slate-800">
                            {alert.confidence}%
                          </span>
                        </div>
                      </div>

                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                        <span className="text-slate-500 text-[11px] block">Zone Tier</span>
                        <span className="font-semibold text-slate-800 block mt-0.5">
                          {alert.zone}
                        </span>
                      </div>

                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                        <span className="text-slate-500 text-[11px] block">Camera Model</span>
                        <span className="font-medium text-slate-700 block mt-0.5">
                          Axis Q6075-E PTZ
                        </span>
                      </div>

                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                        <span className="text-slate-500 text-[11px] block">Security Protocol</span>
                        <span className="font-medium text-slate-700 block mt-0.5">
                          NR-SOP §4.2 Safety
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Incident Summary & Observation Notes */}
                  <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
                      Incident Summary & Field Observations
                    </span>

                    <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200">
                      {alert.timelineEvents?.[0]?.description ||
                        `${alert.eventTitle} registered in sector ${alert.location} by ${alert.detectionSource}. AI confidence measured at ${alert.confidence}%.`}
                    </p>

                    {alert.actionTaken && (
                      <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs space-y-1">
                        <span className="font-bold text-emerald-800 block flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Action Record:
                        </span>
                        <p className="text-emerald-950">{alert.actionTaken}</p>
                      </div>
                    )}

                    {/* Add Field Observation Input */}
                    <div className="pt-2 space-y-2 border-t border-slate-100">
                      <Label className="text-[11px] text-slate-500 font-medium">
                        Append Field Observation:
                      </Label>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Type field note..."
                          value={newNoteText}
                          onChange={(e) => setNewNoteText(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleAddNote()}
                          className="h-8 text-xs bg-white border-slate-200 text-slate-900 placeholder:text-slate-400"
                        />
                        <Button
                          size="sm"
                          onClick={handleAddNote}
                          className="h-8 px-3 text-xs bg-blue-600 hover:bg-blue-700 text-white cursor-pointer shadow-2xs"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Resolution Card */}
                  <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs flex items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">
                        SOC Incident Resolution
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {isResolved
                          ? `Resolved by ${alert.resolvedBy || 'RPF Inspector'}`
                          : 'Sign off anomaly and record action log'}
                      </span>
                    </div>
                    <Button
                      size="sm"
                      onClick={handleOpenResolveDialog}
                      className="text-xs h-8 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer shadow-2xs"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                      {isResolved ? 'Edit Resolution' : 'Resolve Incident'}
                    </Button>
                  </div>
                </div>
              </ScrollArea>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Resolve Incident Sub-Modal Dialog */}
      <Dialog open={isResolveDialogOpen} onOpenChange={setIsResolveDialogOpen}>
        <DialogContent className="sm:max-w-md bg-white border border-slate-200 text-slate-900 shadow-xl rounded-2xl">
          <DialogHeader>
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <DialogTitle className="text-base font-bold text-slate-900">
                  Resolve Security Incident
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-500">
                  Sign off on incident {alert.incidentId} with official operational remarks.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                Resolution Classification
              </Label>
              <Select
                value={resolutionStatus}
                onValueChange={(val: any) => setResolutionStatus(val)}
              >
                <SelectTrigger className="h-9 text-xs bg-white border-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Resolved">Resolved — Perimeter Secured / Cleared</SelectItem>
                  <SelectItem value="False Positive">False Positive — Verified Normal Activity</SelectItem>
                  <SelectItem value="Escalated to RPF">Escalated — Handed Over to RPF Police Station</SelectItem>
                  <SelectItem value="Cleared">Cleared — Queue / Crowd Bottleneck Dispersed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                Action Taken by Responding Team <span className="text-red-500">*</span>
              </Label>
              <Input
                value={actionTaken}
                onChange={(e) => setActionTaken(e.target.value)}
                placeholder="e.g. QRT inspected sector, passenger warned and guided to concourse"
                className="h-9 text-xs bg-white border-slate-200"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                Resolution & Handover Notes
              </Label>
              <Textarea
                rows={3}
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                placeholder="Additional audit remarks for shift handover report..."
                className="text-xs bg-white border-slate-200 resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                Signing Officer / SOC Operator
              </Label>
              <Input
                value={resolvingOfficer}
                onChange={(e) => setResolvingOfficer(e.target.value)}
                className="h-9 text-xs bg-white border-slate-200"
              />
            </div>
          </div>

          <DialogFooter className="pt-3 border-t border-slate-100 gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsResolveDialogOpen(false)}
              className="text-xs h-8 cursor-pointer border-slate-200"
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleConfirmResolve}
              className="text-xs h-8 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer shadow-2xs"
            >
              <ShieldCheck className="w-3.5 h-3.5 mr-1" />
              Sign & Resolve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
