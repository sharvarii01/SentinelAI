import React, { useState } from 'react';
import {
  ArrowLeft,
  Download,
  Video,
  User,
  FileText,
  Activity,
  Cpu,
  Bookmark,
  Camera,
  MapPin,
  CheckCircle2,
  UserCheck,
} from 'lucide-react';
import { StatusBadge } from '../ui/StatusBadge';
import { AlertTimeline } from './AlertTimeline';
import type { TimelineStep } from './AlertTimeline';
import type { RecentAlert } from '../../types/dashboard.types';

interface AlertDossierProps {
  alert: RecentAlert & {
    duration?: string;
    stationName?: string;
    platformNo?: string;
    zoneName?: string;
    detectedObjects?: string[];
  };
  onBack: () => void;
  onAcknowledge: (id: string) => void;
  onAssignOfficer: (id: string) => void;
  onResolve: (id: string) => void;
  onDownloadSnapshot: (id: string) => void;
}

export const AlertDossier: React.FC<AlertDossierProps> = ({
  alert,
  onBack,
  onAcknowledge,
  onAssignOfficer,
  onResolve,
  onDownloadSnapshot,
}) => {
  const [officerNotes, setOfficerNotes] = useState(
    alert.status === 'Resolved'
      ? 'Patrol unit deployed to site. Verified area clear of threat. Bypassed and restored network synchronization.'
      : ''
  );
  const [isEditingNotes, setIsEditingNotes] = useState(false);

  // Mapped steps matching the incident workflow states
  const timelineSteps: TimelineStep[] = [
    {
      label: 'Alert Generated',
      description: `AI Model YOLOv8 flagged a potential ${alert.category} threat.`,
      timestamp: alert.timestamp,
      status: 'completed',
    },
    {
      label: 'AI Detection Completed',
      description: `Bounding boxes locked with ${alert.confidence}% confidence scoring.`,
      timestamp: alert.timestamp,
      status: 'completed',
    },
    {
      label: 'SOC Notification',
      description: 'System alert broadcasted to SentinelAI Command center.',
      timestamp: alert.timestamp,
      status: 'completed',
    },
    {
      label: 'Officer Assigned',
      description: alert.assignedOfficer
        ? `Duty assigned to RPF Officer: ${alert.assignedOfficer}`
        : 'Pending RPF officer deployment dispatch.',
      timestamp: alert.assignedOfficer ? '15:13:02' : undefined,
      status: alert.assignedOfficer ? 'completed' : 'active',
    },
    {
      label: 'Officer Acknowledged',
      description: alert.assignedOfficer
        ? 'Officer received spatial vector coordinates and acknowledged task.'
        : 'Awaiting officer response.',
      timestamp: alert.assignedOfficer ? '15:13:45' : undefined,
      status: alert.assignedOfficer
        ? alert.status === 'Resolved' || alert.status === 'Investigating'
          ? 'completed'
          : 'active'
        : 'pending',
    },
    {
      label: 'Investigation Started',
      description: 'Officer reached site area and initiated security investigation.',
      timestamp: alert.status === 'Resolved' || alert.status === 'Investigating' ? '15:15:20' : undefined,
      status:
        alert.status === 'Resolved' || alert.status === 'Investigating'
          ? alert.status === 'Resolved'
            ? 'completed'
            : 'active'
          : 'pending',
    },
    {
      label: 'Evidence Uploaded',
      description: alert.status === 'Resolved' ? 'Incident frame proof captured and logs finalized.' : 'Awaiting evidence logs.',
      timestamp: alert.status === 'Resolved' ? '15:18:10' : undefined,
      status: alert.status === 'Resolved' ? 'completed' : 'pending',
    },
    {
      label: 'Resolved & Closed',
      description: alert.status === 'Resolved' ? 'Security alarm cleared. SentinelAI returned to stable status.' : 'Awaiting resolution clearance.',
      timestamp: alert.status === 'Resolved' ? '15:20:10' : undefined,
      status: alert.status === 'Resolved' ? 'completed' : 'pending',
    },
  ];

  // Mock Related alerts
  const relatedAlerts: any[] = [];

  // Technical system logs
  const systemLogs: any[] = [];

  return (
    <div className="space-y-5 pb-12 font-sans">
      {/* Top Navigation & Header Toolbar */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 shadow-2xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Highly Prominent Back Button */}
            <button
              onClick={onBack}
              className="inline-flex items-center gap-2 px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-900 rounded-xl text-xs font-semibold transition cursor-pointer shrink-0 shadow-2xs group"
              title="Return to Alerts Feed"
            >
              <ArrowLeft className="w-4 h-4 text-slate-500 group-hover:-translate-x-0.5 transition-transform" />
              <span>Back to Feed</span>
            </button>

            <div className="h-6 w-px bg-slate-200 hidden sm:block" />

            {/* Dossier Title & Breadcrumbs */}
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base font-bold text-slate-900 leading-tight">{alert.event}</h1>
                <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-md">
                  Dossier #{alert.alertCode}
                </span>
                <StatusBadge status={alert.severity} size="sm" />
                <StatusBadge status={alert.status} size="sm" />
              </div>
              <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1 flex-wrap">
                <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                <span>{alert.location}</span>
                <span className="text-slate-300">&middot;</span>
                <span>Camera: <strong className="text-slate-700">{alert.cameraName}</strong> ({alert.cameraCode})</span>
                <span className="text-slate-300">&middot;</span>
                <span>Detected: <span className="font-mono text-slate-600">{alert.timestamp}</span></span>
              </p>
            </div>
          </div>

          {/* Action button row */}
          <div className="flex items-center gap-2 flex-wrap">
            {alert.status !== 'Resolved' && (
              <>
                <button
                  onClick={() => onAcknowledge(alert.id)}
                  disabled={alert.status === 'Investigating'}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#E5E7EB] text-slate-700 hover:text-slate-900 rounded-xl text-xs font-semibold hover:bg-slate-50 transition cursor-pointer disabled:opacity-50 shadow-2xs"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-slate-500" />
                  <span>Acknowledge</span>
                </button>
                <button
                  onClick={() => onAssignOfficer(alert.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold transition cursor-pointer shadow-2xs"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Assign Officer</span>
                </button>
                <button
                  onClick={() => onResolve(alert.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold transition cursor-pointer shadow-2xs"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Mark Resolved</span>
                </button>
              </>
            )}
            <button
              onClick={() => onDownloadSnapshot(alert.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E5E7EB] text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-50 text-xs font-semibold transition cursor-pointer shadow-2xs"
              title="Download Snapshot"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Snapshot</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid Layout: Left 65%, Right 35% */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Left Section */}
        <div className="xl:col-span-2 space-y-5">
          {/* Overview Card */}
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-4.5 shadow-2xs">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3.5 flex items-center gap-2">
              <Bookmark className="w-3.5 h-3.5 text-blue-500" />
              General Incident Summary
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="bg-slate-50 border border-slate-200/70 p-3 rounded-xl">
                <span className="block text-slate-400 text-[10px] uppercase font-bold tracking-wider">Severity</span>
                <div className="mt-1"><StatusBadge status={alert.severity} size="sm" /></div>
              </div>
              <div className="bg-slate-50 border border-slate-200/70 p-3 rounded-xl">
                <span className="block text-slate-400 text-[10px] uppercase font-bold tracking-wider">Status</span>
                <div className="mt-1"><StatusBadge status={alert.status} size="sm" /></div>
              </div>
              <div className="bg-slate-50 border border-slate-200/70 p-3 rounded-xl">
                <span className="block text-slate-400 text-[10px] uppercase font-bold tracking-wider">AI Confidence</span>
                <span className="font-mono text-sm font-bold text-emerald-600 block mt-1">{alert.confidence}%</span>
              </div>
              <div className="bg-slate-50 border border-slate-200/70 p-3 rounded-xl">
                <span className="block text-slate-400 text-[10px] uppercase font-bold tracking-wider">Breach Duration</span>
                <span className="text-xs font-bold text-slate-800 block mt-1">{alert.duration || '04m 12s'}</span>
              </div>
            </div>
          </div>

          {/* Evidence Card */}
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-4.5 shadow-2xs">
            <div className="flex items-center justify-between mb-3.5">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <Video className="w-3.5 h-3.5 text-rose-500" />
                AI Visual Evidence Proof
              </h3>
              <span className="text-[11px] font-mono text-slate-500">FPS: 30 &middot; 4K Stream</span>
            </div>

            <div className="relative aspect-video bg-slate-950 rounded-xl overflow-hidden border border-slate-900 shadow-inner max-w-2xl mx-auto">
              {/* Grid overlay */}
              <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:8px_8px]" />

              <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 bg-black/70 px-2 py-0.5 rounded text-[10px] font-mono text-white">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                <span>LIVE FEED: {alert.cameraCode}</span>
              </div>

              {/* Bounding box outline */}
              <div className="absolute inset-x-12 inset-y-10 border-2 border-red-500 rounded bg-red-500/10 flex items-start p-1.5">
                <span className="bg-red-500 text-white font-mono text-[9px] px-2 py-0.5 rounded font-bold uppercase">
                  {alert.category} &middot; {alert.confidence}% AI Lock
                </span>
              </div>

              <div className="absolute bottom-2.5 right-2.5 text-[10px] font-mono text-slate-300 bg-black/80 px-2 py-0.5 rounded">
                {alert.timestamp}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 mt-3.5 text-xs text-slate-500 border-t border-slate-100 pt-3">
              <span>Resolutions: QHD Camera Stream &middot; Bounding Box Layer Active</span>
              <button
                onClick={() => onDownloadSnapshot(alert.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-blue-600" />
                <span>Download frame.jpg</span>
              </button>
            </div>
          </div>

          {/* Related Historical Alerts */}
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-4.5 shadow-2xs">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Camera className="w-3.5 h-3.5 text-purple-500" />
              Related Historical Alerts (Same Camera Fleet)
            </h3>
            <div className="divide-y divide-slate-100 text-xs">
              {relatedAlerts.map((rel) => (
                <div key={rel.id} className="py-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-blue-600 font-bold">{rel.code}</span>
                    <span className="text-slate-700 font-medium">{rel.type}</span>
                    <span className="text-slate-400 text-[11px]">{rel.time}</span>
                  </div>
                  <StatusBadge status={rel.status} size="sm" />
                </div>
              ))}
            </div>
          </div>

          {/* Technical System Logs */}
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-4.5 shadow-2xs">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3 flex items-center gap-2">
              <FileText className="w-3.5 h-3.5 text-slate-500" />
              Technical System Inference Logs
            </h3>
            <div className="bg-slate-900 text-slate-200 p-3.5 rounded-xl font-mono text-[11px] space-y-1.5 overflow-x-auto max-h-48 overflow-y-auto">
              {systemLogs.map((log, idx) => (
                <div key={idx} className="flex gap-2.5">
                  <span className="text-slate-500 shrink-0">[{log.time}]</span>
                  <span className="text-emerald-400 shrink-0">info:</span>
                  <span className="text-slate-300">{log.log}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Section */}
        <div className="space-y-5">
          {/* Vertical Incident Workflow Timeline */}
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-4.5 shadow-2xs">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-emerald-500" />
              Incident Audit Timeline
            </h3>
            <AlertTimeline steps={timelineSteps} />
          </div>

          {/* Officer Duty panel & Notes */}
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-4.5 shadow-2xs space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-purple-500" />
                RPF Log Notes
              </h3>
              <button
                onClick={() => setIsEditingNotes(!isEditingNotes)}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                {isEditingNotes ? 'Done' : 'Write Notes'}
              </button>
            </div>

            {isEditingNotes ? (
              <textarea
                value={officerNotes}
                onChange={(e) => setOfficerNotes(e.target.value)}
                placeholder="Enter details on threat verification, unit dispatches..."
                className="w-full min-h-[100px] border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            ) : (
              <div className="bg-slate-50 border border-slate-200/70 rounded-xl p-3 text-xs italic text-slate-600">
                {officerNotes || 'No notes have been logged for this incident yet. Click "Write Notes" to edit.'}
              </div>
            )}

            <div className="border-t border-slate-100 pt-2.5 text-xs text-slate-500 flex items-center gap-2">
              <User className="w-3.5 h-3.5 text-slate-400" />
              <span>Assigned Unit: <strong className="text-slate-700">{alert.assignedOfficer || 'Awaiting officer dispatch'}</strong></span>
            </div>
          </div>

          {/* Removed Hardcoded Hardware Parameters */}
        </div>
      </div>
    </div>
  );
};
