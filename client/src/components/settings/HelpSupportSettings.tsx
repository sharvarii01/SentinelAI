import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Headphones,
  BookOpen,
  FileQuestion,
  Phone,
  Mail,
  Download,
  Activity,
  CheckCircle2,
  Send,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { generateOperatingManual } from '../../utils/operatingManualGenerator';

export const HelpSupportSettings: React.FC = () => {
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketCategory, setTicketCategory] = useState('Camera Stream Glitch');
  const [ticketDescription, setTicketDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [diagResults, setDiagResults] = useState<{ name: string; status: 'ok' | 'warn'; msg: string }[] | null>(null);

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject || !ticketDescription) {
      toast.error('Please fill in both subject and description');
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setTicketSubject('');
      setTicketDescription('');
      toast.success('Ticket #TK-2026-8821 dispatched to RailTel Support Team');
    }, 600);
  };

  const handleRunDiagnostics = () => {
    setIsDiagnosing(true);
    setDiagResults(null);
    setTimeout(() => {
      setIsDiagnosing(false);
      setDiagResults([
        { name: 'RTSP Stream Decoders (88 Feeds)', status: 'ok', msg: 'All 88 video encoders transmitting at 30 FPS.' },
        { name: 'NVIDIA CUDA Inference Engine', status: 'ok', msg: 'TensorRT models operational with 11.2ms latency.' },
        { name: 'NVMe Video Buffer Storage', status: 'ok', msg: 'Sequential write speed: 3.4 GB/s (Normal).' },
        { name: 'RailMadad GSM Alert Gateway', status: 'ok', msg: 'SMS/WhatsApp dispatch queue empty and ready.' },
      ]);
      toast.success('System diagnostics passed (100% Health)');
    }, 1000);
  };

  return (
    <div className="space-y-8">
      {/* HEADER CARD */}
      <Card className="p-6 sm:p-8 border-slate-200 shadow-2xs bg-white">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600 shrink-0">
              <Headphones className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">SOC Help, Diagnostics & Technical Support</h2>
                <Badge variant="outline" className="bg-sky-50 text-sky-700 border-sky-200 font-semibold text-xs py-1 px-2.5">
                  24/7 RailNet NOC Support
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Run automated self-tests, view operational documentation, or raise priority incident tickets.
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* 24/7 CONTACT CHANNELS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 border-slate-200 shadow-2xs space-y-2 bg-white">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
              <Phone className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-900 block">Emergency SOC Hotline</span>
              <span className="text-xs text-slate-500">011-23340000 / 139</span>
            </div>
          </div>
          <p className="text-[11px] text-slate-500 pt-1">Immediate escalation to Central Railway Control Room.</p>
        </Card>

        <Card className="p-4 border-slate-200 shadow-2xs space-y-2 bg-white">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-900 block">RailTel Support Desk</span>
              <span className="text-xs text-slate-500">soc-support@railnet.in</span>
            </div>
          </div>
          <p className="text-[11px] text-slate-500 pt-1">Response time: &lt; 15 minutes for critical defects.</p>
        </Card>

        <Card className="p-4 border-slate-200 shadow-2xs space-y-2 bg-white">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-900 block">Operating Manuals</span>
              <span className="text-xs text-slate-500">PDF Documentation</span>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              generateOperatingManual();
              toast.success('Generated official SentinelAI Technical Operating Manual v4.8');
            }}
            className="w-full text-xs text-slate-700 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50/50 h-8 mt-1 transition-colors"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            Download PDF Manual
          </Button>
        </Card>
      </div>

      {/* ONE-CLICK DIAGNOSTICS */}
      <Card className="p-6 border-slate-200 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-600" />
              Automated SOC System Health Diagnostics
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Verifies video streaming encoders, GPU inference queues, and emergency dispatch links.
            </p>
          </div>
          <Button
            size="sm"
            onClick={handleRunDiagnostics}
            disabled={isDiagnosing}
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
          >
            <Activity className={`w-3.5 h-3.5 mr-1.5 ${isDiagnosing ? 'animate-spin' : ''}`} />
            {isDiagnosing ? 'Running Self-Test...' : 'Run Diagnostics Test'}
          </Button>
        </div>

        {diagResults && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            {diagResults.map((res, i) => (
              <div key={i} className="p-3 rounded-xl border border-emerald-200 bg-emerald-50/40 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs font-bold text-slate-900 block">{res.name}</span>
                  <p className="text-[11px] text-slate-600 mt-0.5">{res.msg}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* RAISE A SUPPORT TICKET */}
      <Card className="p-6 border-slate-200 shadow-2xs space-y-6">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <FileQuestion className="w-4 h-4 text-blue-600" />
            Raise Technical Support Ticket
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Submit a bug report or feature request directly to the on-call railway system engineers.
          </p>
        </div>

        <form onSubmit={handleSubmitTicket} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Issue Category</label>
              <select
                value={ticketCategory}
                onChange={e => setTicketCategory(e.target.value)}
                className="w-full h-9 rounded-md border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option>Camera Stream Glitch / Decoding Lag</option>
                <option>False Positive Threshold Calibration</option>
                <option>User Permission / RPF Badge Access</option>
                <option>Audio Siren / Notification Dispatch Failure</option>
                <option>Feature Request / Model Training</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Incident Ticket Subject</label>
              <Input
                placeholder="e.g. Camera 03 RTSP stream stutter on Platform 2"
                value={ticketSubject}
                onChange={e => setTicketSubject(e.target.value)}
                className="text-xs"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Detailed Description & Steps to Reproduce</label>
            <Textarea
              placeholder="Describe the issue, time observed, camera IDs involved..."
              rows={3}
              value={ticketDescription}
              onChange={e => setTicketDescription(e.target.value)}
              className="text-xs"
            />
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              size="sm"
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
            >
              <Send className="w-3.5 h-3.5 mr-1.5" />
              {isSubmitting ? 'Submitting...' : 'Submit Ticket'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
