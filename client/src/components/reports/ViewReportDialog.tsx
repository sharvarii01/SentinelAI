import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';
import type { GeneratedReportItem } from '../../types/reports.types';
import { incidentStore } from '../../services/incidentStore';
import { reportService } from '../../services/report.service';
import { format, parseISO } from 'date-fns';
import {
  Printer,
  Download,
  Camera,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';

interface ViewReportDialogProps {
  report: GeneratedReportItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ViewReportDialog: React.FC<ViewReportDialogProps> = ({
  report,
  isOpen,
  onClose,
}) => {
  if (!report) return null;

  const incidents = incidentStore.getAllIncidents();
  const kpis = incidentStore.getOverallKPIs();
  const crowdData = {
    averageDensity: 64,
    peakDensity: 92,
    totalFootfall: 14280,
    surgeEventsDetected: 3,
    zoneBreakdown: [
      { zone: 'Platforms 1-6', count: 780, percentage: 41 },
      { zone: 'Main Concourse', count: 460, percentage: 24 },
      { zone: 'Entry/Exit Gates', count: 340, percentage: 18 },
      { zone: 'Waiting Halls', count: 190, percentage: 10 },
      { zone: 'Food Court Plaza', count: 130, percentage: 7 },
    ],
  };
  const cameraData = {
    totalFleet: 48,
    activeFeeds: 46,
    offlineFeeds: 2,
    averageLatency: '14.8 ms',
    averageFps: 29.4,
    uptimePercent: 99.2,
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = async () => {
    try {
      await reportService.exportReports('incidents', 'csv');
      toast.success('Report data exported as CSV');
    } catch (e) {
      toast.error('Failed to export CSV');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0 flex flex-col bg-white border border-slate-200 overflow-hidden">
        {/* Modal Header */}
        <DialogHeader className="p-5 border-b border-slate-200 bg-slate-50/80">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  {report.reportNumber}
                </span>
                <Badge variant="outline" className="text-xs">
                  {report.type} Report
                </Badge>
              </div>
              <DialogTitle className="text-lg font-bold text-slate-900 mt-1">
                {report.name}
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 font-mono">
                Generated {format(parseISO(report.generatedAt), 'dd MMM yyyy · HH:mm')} IST · {report.period}
              </DialogDescription>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportCSV}
                className="text-xs h-8 cursor-pointer border-slate-200"
              >
                <Download className="w-3.5 h-3.5 mr-1 text-slate-500" />
                CSV
              </Button>
              <Button
                size="sm"
                onClick={handlePrint}
                className="text-xs h-8 bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 mr-1" />
                Print / PDF
              </Button>
            </div>
          </div>
        </DialogHeader>

        {/* Printable Document Body */}
        <ScrollArea className="flex-1 p-6 sm:p-8 bg-white print:p-0">
          <div className="space-y-6 text-slate-800 max-w-3xl mx-auto">
            {/* Formal Report Letterhead */}
            <div className="border-b-2 border-slate-900 pb-4 flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
                    S
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 leading-none">
                      SENTINEL AI — SECURITY OPERATIONS CENTER
                    </h2>
                    <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                      Railway Protection Force · Northern Railway Division
                    </p>
                  </div>
                </div>
              </div>

              <div className="text-right text-xs">
                <span className="font-semibold text-slate-900 block">{report.station}</span>
                <span className="text-slate-500 text-[11px] block">{report.division}</span>
                <span className="inline-block mt-1 px-2 py-0.5 rounded bg-slate-100 font-mono text-[10px] text-slate-600 font-bold">
                  CONFIDENTIAL · SOC INTERNAL
                </span>
              </div>
            </div>

            {/* Document Metadata Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <span className="text-slate-400 text-[11px] block">Audit Period</span>
                <span className="font-medium text-slate-800">{report.period}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[11px] block">Author / Officer</span>
                <span className="font-medium text-slate-800">{report.author}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[11px] block">Report Classification</span>
                <span className="font-medium text-slate-800">{report.type} Operations</span>
              </div>
              <div>
                <span className="text-slate-400 text-[11px] block">System Status</span>
                <span className="font-medium text-emerald-700">Validated & Signed</span>
              </div>
            </div>

            {/* Executive KPI Summary */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                1. Executive Security Metrics
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-lg border border-slate-200 bg-white">
                  <span className="text-slate-400 text-[11px] block">Total Incidents</span>
                  <span className="text-lg font-bold font-mono text-slate-900">{kpis.totalIncidents}</span>
                </div>
                <div className="p-3 rounded-lg border border-red-200 bg-red-50/40">
                  <span className="text-red-700 text-[11px] block font-medium">Critical Breaches</span>
                  <span className="text-lg font-bold font-mono text-red-800">{kpis.criticalIncidents}</span>
                </div>
                <div className="p-3 rounded-lg border border-emerald-200 bg-emerald-50/40">
                  <span className="text-emerald-700 text-[11px] block font-medium">Resolution Rate</span>
                  <span className="text-lg font-bold font-mono text-emerald-800">{kpis.resolutionRate}%</span>
                </div>
                <div className="p-3 rounded-lg border border-blue-200 bg-blue-50/40">
                  <span className="text-blue-700 text-[11px] block font-medium">Mean Response</span>
                  <span className="text-lg font-bold font-mono text-blue-800">{kpis.avgResponseTimeMinutes} min</span>
                </div>
              </div>
            </div>

            {/* Detailed Section: Security Log */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                2. Key Incident Log & Action Summaries
              </h3>
              <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold text-[11px]">
                    <tr>
                      <th className="p-2.5">Time</th>
                      <th className="p-2.5">Incident Title</th>
                      <th className="p-2.5">Camera / Location</th>
                      <th className="p-2.5">Severity</th>
                      <th className="p-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-normal text-slate-700">
                    {incidents.slice(0, 6).map((inc) => (
                      <tr key={inc.id} className="hover:bg-slate-50/50">
                        <td className="p-2.5 font-mono text-slate-500">
                          {format(parseISO(inc.detectionTime), 'dd/MM HH:mm')}
                        </td>
                        <td className="p-2.5 font-medium text-slate-900">
                          {inc.eventTitle}
                        </td>
                        <td className="p-2.5 text-slate-600">
                          {inc.cameraCode} · {inc.location}
                        </td>
                        <td className="p-2.5">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                              inc.severity === 'Critical'
                                ? 'bg-red-50 text-red-700 border border-red-200'
                                : inc.severity === 'Warning' || inc.severity === 'High'
                                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                : 'bg-blue-50 text-blue-700 border border-blue-200'
                            }`}
                          >
                            {inc.severity}
                          </span>
                        </td>
                        <td className="p-2.5">
                          <span
                            className={`font-medium ${
                              inc.status === 'Resolved' ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                          >
                            {inc.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Additional Context Sections */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              {/* Fleet & Camera Diagnostic */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2">
                <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5 text-blue-600" />
                  <span>Surveillance Fleet Uptime</span>
                </h4>
                <p className="text-slate-600 leading-relaxed">
                  <strong>{cameraData.activeFeeds} of {cameraData.totalFleet}</strong> CCTV nodes operational ({cameraData.uptimePercent}% fleet availability). 2 optical channels scheduled for routine switch maintenance.
                </p>
              </div>

              {/* Crowd Dynamics */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2">
                <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-blue-600" />
                  <span>Passenger Flow & Crowd Surge</span>
                </h4>
                <p className="text-slate-600 leading-relaxed">
                  Peak passenger density registered at <strong>{crowdData.peakDensity}%</strong> with {crowdData.totalFootfall} individuals today. Flow regulated without safety breaches.
                </p>
              </div>
            </div>

            {/* Sign-off Seal */}
            <div className="pt-6 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
              <div>
                <p className="font-medium text-slate-800">Verified & Authenticated:</p>
                <p className="font-bold text-slate-900 mt-0.5">{report.author}</p>
                <p className="text-[11px]">Security Operations Commander · RPF Central Division</p>
              </div>
              <div className="text-right">
                <div className="w-24 h-10 border border-dashed border-slate-300 rounded flex items-center justify-center text-[10px] text-slate-400 font-mono">
                  [DIGITAL SEAL]
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>

        {/* Footer */}
        <DialogFooter className="p-4 border-t border-slate-200 bg-slate-50">
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            className="text-xs h-8 cursor-pointer"
          >
            Close Document
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
