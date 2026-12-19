import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import {
  Bell,
  Volume2,
  Smartphone,
  Save,
  Send,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const NotificationSettings: React.FC = () => {
  const [soundCritical, setSoundCritical] = useState(true);
  const [soundVolume, setSoundVolume] = useState(80);
  const [whatsappDispatch, setWhatsappDispatch] = useState(true);
  const [smsEmergency, setSmsEmergency] = useState(true);
  const [emailShiftDigest, setEmailShiftDigest] = useState(true);
  const [qrtWhatsappGroup, setQrtWhatsappGroup] = useState('RPF-NDLS-QRT-ALPHA');
  const [escalationPhone, setEscalationPhone] = useState('+91 98101 99999');

  const [isSaving, setIsSaving] = useState(false);

  const handleTestSound = () => {
    toast.success('Playing audio test chime (Volume: ' + soundVolume + '%)');
  };

  const handleTestPush = () => {
    toast.success('Test desktop dispatch packet sent to RPF QRT network');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast.success('Notification preferences updated');
    }, 500);
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <Card className="p-6 sm:p-8 border-slate-200 shadow-2xs bg-white">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-violet-50 border border-violet-200 flex items-center justify-center text-violet-600 shrink-0">
              <Bell className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Notification & Alert Channels</h2>
                <Badge variant="outline" className="bg-violet-50 text-violet-700 border-violet-200 font-semibold text-xs py-1 px-2.5">
                  Multi-Channel Active
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Configure workstation audio sirens, desktop push notifications, and field officer WhatsApp/SMS relays.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto shrink-0 self-stretch sm:self-auto justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleTestPush}
              className="text-xs font-semibold text-slate-700 shadow-2xs h-9 px-3.5"
            >
              <Send className="w-3.5 h-3.5 mr-1.5" />
              Test Push
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSaving}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs h-9 px-4"
            >
              <Save className="w-3.5 h-3.5 mr-1.5" />
              {isSaving ? 'Saving...' : 'Save Preferences'}
            </Button>
          </div>
        </div>
      </Card>

      {/* AUDIO ALARMS */}
      <Card className="p-6 sm:p-8 border-slate-200 shadow-2xs bg-white space-y-8">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-blue-600" />
            Control Room Audio Sirens & Chimes
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Acoustic signals played across browser sessions upon incoming security triggers.
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-white">
            <div>
              <h4 className="text-xs font-bold text-slate-800">Critical Incident Audio Siren</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Plays loud continuous siren when a Critical alert is generated</p>
            </div>
            <Switch checked={soundCritical} onCheckedChange={setSoundCritical} />
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800">Master Alert Sound Volume</label>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleTestSound}
                  className="h-7 px-2.5 text-[11px] font-medium"
                >
                  <Volume2 className="w-3 h-3 mr-1" />
                  Test Tone
                </Button>
                <Badge variant="outline" className="font-mono text-xs">{soundVolume}%</Badge>
              </div>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={soundVolume}
              onChange={e => setSoundVolume(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
            />
          </div>
        </div>

        {/* FIELD ESCALATION CHANNELS */}
        <div className="border-t border-slate-100 pt-6">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
            <Smartphone className="w-4 h-4 text-blue-600" />
            RPF Field QRT & Telegram Dispatch Gateways
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-white">
              <div>
                <h4 className="text-xs font-bold text-slate-800">WhatsApp Alert Dispatch to QRT</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">Sends snapshot + CCTV coordinate link instantly</p>
              </div>
              <Switch checked={whatsappDispatch} onCheckedChange={setWhatsappDispatch} />
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-white">
              <div>
                <h4 className="text-xs font-bold text-slate-800">SMS Flash for Track Intrusions</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">Sends priority telecom flash SMS to on-duty Station Master</p>
              </div>
              <Switch checked={smsEmergency} onCheckedChange={setSmsEmergency} />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Designated QRT WhatsApp Command Group ID</label>
              <Input
                value={qrtWhatsappGroup}
                onChange={e => setQrtWhatsappGroup(e.target.value)}
                className="text-sm font-medium bg-slate-50/50"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Direct Station Master GSM Terminal</label>
              <Input
                value={escalationPhone}
                onChange={e => setEscalationPhone(e.target.value)}
                className="text-sm font-medium bg-slate-50/50"
              />
            </div>
          </div>
        </div>

        {/* EMAIL DIGEST */}
        <div className="border-t border-slate-100 pt-6">
          <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-white">
            <div>
              <h4 className="text-xs font-bold text-slate-800">Automated Shift Handover Email Digest</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Generates end-of-shift PDF report with resolved vs open incidents emailed to Divisional Leadership
              </p>
            </div>
            <Switch checked={emailShiftDigest} onCheckedChange={setEmailShiftDigest} />
          </div>
        </div>
      </Card>
    </form>
  );
};
