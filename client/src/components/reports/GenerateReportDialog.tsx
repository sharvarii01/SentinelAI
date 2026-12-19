import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import type {
  GeneratedReportItem,
  ReportDateRange,
  ReportType,
} from '../../types/reports.types';
import { reportService } from '../../services/report.service';
import { FilePlus2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

interface GenerateReportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onReportGenerated: (newReport: GeneratedReportItem) => void;
}

export const GenerateReportDialog: React.FC<GenerateReportDialogProps> = ({
  isOpen,
  onClose,
  onReportGenerated,
}) => {
  const [reportType, setReportType] = useState<ReportType>('Security');
  const [dateRange, setDateRange] = useState<ReportDateRange>('Today');
  const [station, setStation] = useState('New Delhi Central (NDLS)');
  const [division, setDivision] = useState('Delhi Division · Northern Railway');
  const [includeIncidentBreakdown, setIncludeIncidentBreakdown] = useState(true);
  const [includeCameraHealth, setIncludeCameraHealth] = useState(true);
  const [includeCrowdAnalytics, setIncludeCrowdAnalytics] = useState(true);
  const [includeShiftNotes, setIncludeShiftNotes] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);

    try {
      const generated = await reportService.generateNewReport({
        reportType,
        dateRange,
        station,
        division,
        includeIncidentBreakdown,
        includeCameraHealth,
        includeCrowdAnalytics,
        includeShiftNotes,
      });

      setIsGenerating(false);
      toast.success(`${reportType} Report generated successfully!`);
      onReportGenerated(generated);
      onClose();
    } catch (err) {
      setIsGenerating(false);
      toast.error('Failed generating report');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-white border border-slate-200">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-200">
              <FilePlus2 className="w-4 h-4" />
            </div>
            <div>
              <DialogTitle className="text-base font-bold text-slate-900">
                Generate Security Intelligence Report
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                Compile analytics, sensor diagnostics, and responder logs into an official audit brief.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2 text-xs">
          {/* Report Type */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">
              Report Category
            </Label>
            <Select
              value={reportType}
              onValueChange={(val: any) => setReportType(val)}
            >
              <SelectTrigger className="h-9 text-xs bg-white border-slate-200">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Security">Security Intelligence Briefing</SelectItem>
                <SelectItem value="Daily">Daily Operational Review</SelectItem>
                <SelectItem value="Crowd">Crowd Surge & Passenger Flow</SelectItem>
                <SelectItem value="Camera">Surveillance Fleet Health Audit</SelectItem>
                <SelectItem value="Incident">Incident Investigation & Resolution Log</SelectItem>
                <SelectItem value="Shift">Shift Handover & Command Log</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Date Range */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">
              Time Period
            </Label>
            <Select
              value={dateRange}
              onValueChange={(val: any) => setDateRange(val)}
            >
              <SelectTrigger className="h-9 text-xs bg-white border-slate-200">
                <SelectValue placeholder="Select date range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Today">Today (Active Operations)</SelectItem>
                <SelectItem value="Yesterday">Yesterday (Full Day)</SelectItem>
                <SelectItem value="Last 7 Days">Last 7 Days (Weekly Audit)</SelectItem>
                <SelectItem value="Custom">Current Month (August 2026)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Station & Division */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                Railway Station
              </Label>
              <Input
                value={station}
                onChange={(e) => setStation(e.target.value)}
                className="h-9 text-xs bg-white border-slate-200"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                Operating Division
              </Label>
              <Input
                value={division}
                onChange={(e) => setDivision(e.target.value)}
                className="h-9 text-xs bg-white border-slate-200"
              />
            </div>
          </div>

          {/* Included Sections */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <Label className="text-xs font-semibold text-slate-700 block">
              Include Sections
            </Label>
            <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeIncidentBreakdown}
                  onChange={(e) => setIncludeIncidentBreakdown(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                />
                <span>Detailed Incident Log & Action Records</span>
              </label>

              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeCameraHealth}
                  onChange={(e) => setIncludeCameraHealth(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                />
                <span>CCTV Sensor Diagnostics & Uptime Statistics</span>
              </label>

              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeCrowdAnalytics}
                  onChange={(e) => setIncludeCrowdAnalytics(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                />
                <span>Crowd Density Surges & Flow Metrics</span>
              </label>

              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeShiftNotes}
                  onChange={(e) => setIncludeShiftNotes(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                />
                <span>Shift Commander Checklist & Handover Observations</span>
              </label>
            </div>
          </div>

          <DialogFooter className="pt-3 border-t border-slate-100 gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              className="text-xs h-8 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isGenerating}
              className="text-xs h-8 bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 mr-1.5" />
              {isGenerating ? 'Compiling Report...' : 'Generate Report'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
