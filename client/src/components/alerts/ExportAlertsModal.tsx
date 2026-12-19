import React, { useState } from 'react';
import { Download, FileText, RefreshCw } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ExportAlertsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExport: (format: string) => void;
}

export const ExportAlertsModal: React.FC<ExportAlertsModalProps> = ({
  isOpen,
  onClose,
  onExport,
}) => {
  const [format, setFormat] = useState('PDF');
  const [dateRange, setDateRange] = useState('today');
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleExportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setProgress(0);

    // Simulate progress counting
    const interval = setInterval(() => {
      setProgress((prev: number) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsGenerating(false);
            onExport(format);
          }, 400);
          return 100;
        }
        return prev + 20;
      });
    }, 200);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-[#E5E7EB] rounded-[16px] p-6 max-w-md w-full shadow-2xl space-y-4 font-sans text-xs">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center">
              <Download className="w-4 h-4 text-blue-600" />
            </div>
            <h3 className="text-sm font-bold text-[#0F172A]">Export Security Logs</h3>
          </div>
          <button onClick={onClose} className="text-[#64748B] hover:text-[#0F172A] text-sm font-bold cursor-pointer">
            ✕
          </button>
        </div>

        {isGenerating ? (
          <div className="py-8 flex flex-col items-center justify-center space-y-4">
            <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
            <div className="text-center">
              <span className="font-bold text-[#0F172A] block text-xs">Generating {format} File...</span>
              <span className="text-[10px] text-slate-400 mt-1 block">Compiling RPF audit trails and spatial summaries</span>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-slate-100 rounded-full h-1.5 max-w-[240px]">
              <div className="bg-blue-600 h-1.5 rounded-full transition-all duration-200" style={{ width: `${progress}%` }} />
            </div>
            <span className="font-mono text-[10px] font-bold text-blue-600">{progress}%</span>
          </div>
        ) : (
          <form onSubmit={handleExportSubmit} className="space-y-4 text-xs">
            {/* Format Selection */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block">Export Document Format</label>
              <div className="grid grid-cols-3 gap-2">
                {['PDF', 'CSV', 'Excel'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFormat(f)}
                    className={cn(
                      "py-2.5 rounded-xl border text-center font-semibold transition cursor-pointer flex flex-col items-center justify-center gap-1",
                      format === f
                        ? "bg-blue-50 border-blue-200 text-blue-700 shadow-2xs font-bold"
                        : "bg-white border-[#E5E7EB] text-[#334155] hover:bg-[#F8FAFC]"
                    )}
                  >
                    <FileText className={cn("w-4 h-4", format === f ? "text-blue-600" : "text-[#94A3B8]")} />
                    <span>{f} Log Report</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Date Filters */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block">Filter Date Range</label>
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="w-full bg-white border border-[#E5E7EB] text-[#334155] rounded-xl p-2.5 focus:outline-none focus:border-blue-500 shadow-2xs font-semibold cursor-pointer"
              >
                <option value="today">Active Shift (Last 8 Hours)</option>
                <option value="24h">Last 24 Hours</option>
                <option value="weekly">This Week (7 Days)</option>
                <option value="monthly">This Month (30 Days)</option>
              </select>
            </div>

            {/* Severity selection */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block">Include Severity levels</label>
              <div className="flex flex-wrap gap-2">
                {['Critical', 'High', 'Medium', 'Low'].map((sev) => (
                  <label key={sev} className="inline-flex items-center gap-1.5 bg-[#F8FAFC] border border-[#E5E7EB] px-2.5 py-1.5 rounded-xl cursor-pointer hover:bg-slate-100 select-none">
                    <input type="checkbox" defaultChecked className="rounded text-blue-600" />
                    <span className="font-semibold text-slate-700">{sev}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E5E7EB]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-[#334155] font-semibold rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-2xs hover:shadow-xs cursor-pointer"
              >
                Generate Export
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
export default ExportAlertsModal;
