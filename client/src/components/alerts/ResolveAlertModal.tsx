import React, { useState } from 'react';
import { CheckCircle2, Upload, Paperclip } from 'lucide-react';

interface ResolveAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (resolutionType: string, notes: string) => void;
}

export const ResolveAlertModal: React.FC<ResolveAlertModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [resType, setResType] = useState('Threat Handled');
  const [notes, setNotes] = useState('');
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'completed'>('idle');
  const [fileName, setFileName] = useState('');

  const handleSimulatedUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setFileName(file.name);
      setUploadStatus('uploading');
      setTimeout(() => {
        setUploadStatus('completed');
      }, 1200);
    }
  };

  const handleSubmitLocal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim()) return;
    onSubmit(resType, notes);
    // Reset
    setNotes('');
    setUploadStatus('idle');
    setFileName('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-[#E5E7EB] rounded-[16px] p-6 max-w-md w-full shadow-2xl space-y-4 font-sans text-xs">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <h3 className="text-sm font-bold text-[#0F172A]">Resolve Threat Incident</h3>
          </div>
          <button onClick={onClose} className="text-[#64748B] hover:text-[#0F172A] text-sm font-bold cursor-pointer">
            ✕
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmitLocal} className="space-y-4 text-xs">
          {/* Resolution Type */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block">Resolution Classification</label>
            <select
              value={resType}
              onChange={(e) => setResType(e.target.value)}
              className="w-full bg-white border border-[#E5E7EB] text-[#334155] rounded-xl p-2.5 focus:outline-none focus:border-blue-500 shadow-2xs font-semibold cursor-pointer"
            >
              <option value="Threat Handled">Security Threat Handled & Cleared</option>
              <option value="False Alarm">False Alarm / AI Misclassification</option>
              <option value="Network Repaired">Camera Stream Offline Repaired</option>
              <option value="Hardware Calibrated">CCTV Hardware Calibration Restored</option>
            </select>
          </div>

          {/* Notes */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block">Investigation Details</label>
            <textarea
              required
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Enter comprehensive details on field verification and action taken by patrol..."
              className="w-full border border-[#E5E7EB] rounded-xl p-3 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Evidence Upload */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block">Evidence Snap (Optional)</label>
            <div className="border border-dashed border-[#E5E7EB] hover:border-slate-400 rounded-xl p-4 text-center relative transition">
              <input
                type="file"
                onChange={handleSimulatedUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="flex flex-col items-center justify-center space-y-1">
                <Upload className="w-5 h-5 text-[#94A3B8]" />
                <span className="font-semibold text-slate-700">Drag & Drop incident proof</span>
                <span className="text-[10px] text-slate-400">JPG, PNG or MP4. Max 10MB</span>
              </div>
            </div>

            {/* Upload statuses */}
            {uploadStatus === 'uploading' && (
              <div className="mt-2 p-2 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Paperclip className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
                  <span className="font-mono text-[10px] truncate text-slate-700">{fileName}</span>
                </div>
                <span className="text-[10px] text-blue-600 font-semibold animate-pulse">Uploading...</span>
              </div>
            )}

            {uploadStatus === 'completed' && (
              <div className="mt-2 p-2 bg-emerald-50 border border-emerald-100 rounded-lg flex items-center justify-between">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Paperclip className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="font-mono text-[10px] truncate text-emerald-700 font-semibold">{fileName}</span>
                </div>
                <span className="text-[10px] text-emerald-600 font-bold">Uploaded</span>
              </div>
            )}
          </div>

          {/* Action buttons */}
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
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-2xs hover:shadow-xs cursor-pointer"
            >
              File Resolution
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
export default ResolveAlertModal;
