import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import {
  Shield,
  KeyRound,
  Fingerprint,
  CheckCircle2,
  LogOut,
  Smartphone,
  Laptop,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const SecuritySettings: React.FC = () => {
  const [twoFactorAuth, setTwoFactorAuth] = useState(true);
  const [ipWhitelisting, setIpWhitelisting] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState('8h');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPass, setIsChangingPass] = useState(false);

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      toast.error('Please enter both current and new passwords');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    setIsChangingPass(true);
    setTimeout(() => {
      setIsChangingPass(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Officer security password updated successfully');
    }, 600);
  };

  const handleRevokeSession = (sessionId: string) => {
    toast.success(`Session ${sessionId} revoked`);
  };

  return (
    <div className="space-y-8">
      <Card className="p-6 sm:p-8 border-slate-200 shadow-2xs bg-white">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
              <Shield className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Security, Access & Authentication</h2>
                <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold text-xs flex items-center gap-1 py-1 px-2.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  High Security Active
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Two-Factor Authentication, RailTel intranet IP whitelisting, and credential management.
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* 2FA & ACCESS CONTROLS */}
      <Card className="p-6 border-slate-200 shadow-2xs space-y-6">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Fingerprint className="w-4 h-4 text-blue-600" />
            Authentication Safeguards & Session Expiry
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Safeguard SOC terminals against unauthorized access and unmonitored sessions.
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-white">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-xs font-bold text-slate-800">Two-Factor Authentication (2FA)</h4>
                <Badge className="bg-emerald-600 text-[10px]">Enforced by RPF HQ</Badge>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Requires TOTP authenticator code or SMS OTP on every login attempt.
              </p>
            </div>
            <Switch checked={twoFactorAuth} onCheckedChange={setTwoFactorAuth} />
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-white">
            <div>
              <h4 className="text-xs font-bold text-slate-800">RailTel Intranet IP Whitelist Enforcement</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Restricts SOC control actions to authorized subnet (10.144.0.0/16).
              </p>
            </div>
            <Switch checked={ipWhitelisting} onCheckedChange={setIpWhitelisting} />
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
            <label className="text-xs font-bold text-slate-800">Automatic Session Inactivity Lock</label>
            <p className="text-[11px] text-slate-500">Locks screen when workstation remains idle without mouse movement.</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              {[
                { id: '15m', label: '15 Minutes' },
                { id: '30m', label: '30 Minutes' },
                { id: '1h', label: '1 Hour' },
                { id: '8h', label: '8 Hours (Shift)' },
              ].map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSessionTimeout(opt.id)}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-all ${
                    sessionTimeout === opt.id
                      ? 'border-blue-600 bg-blue-600 text-white shadow-xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* CHANGE PASSWORD */}
        <div className="border-t border-slate-100 pt-6">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
            <KeyRound className="w-4 h-4 text-blue-600" />
            Update Officer Access Credentials
          </h3>

          <form onSubmit={handlePasswordChange} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Current Password</label>
              <Input
                type="password"
                placeholder="••••••••"
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
                className="text-sm bg-slate-50/50"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">New Password</label>
              <Input
                type="password"
                placeholder="••••••••"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                className="text-sm bg-slate-50/50"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Confirm New Password</label>
              <Input
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="text-sm bg-slate-50/50"
              />
            </div>

            <div className="md:col-span-3 flex justify-end">
              <Button
                type="submit"
                size="sm"
                disabled={isChangingPass}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
              >
                {isChangingPass ? 'Updating...' : 'Update Password'}
              </Button>
            </div>
          </form>
        </div>

        {/* ACTIVE SESSIONS LIST */}
        <div className="border-t border-slate-100 pt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Laptop className="w-4 h-4 text-blue-600" />
              Active Login Sessions
            </h3>
            <Button
              variant="outline"
              size="sm"
              onClick={() => toast.success('All other officer sessions terminated')}
              className="text-xs text-rose-600 hover:bg-rose-50 border-rose-200 h-8"
            >
              <LogOut className="w-3.5 h-3.5 mr-1.5" />
              Terminate Other Sessions
            </Button>
          </div>

          <div className="space-y-2.5">
            <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <Laptop className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">Control Room Workstation #04 (Current)</span>
                    <Badge className="bg-emerald-600 text-[9px]">This Device</Badge>
                  </div>
                  <p className="text-[10px] text-slate-500">IP: 10.144.12.88 • Windows 11 Pro • Chrome 127</p>
                </div>
              </div>
              <span className="text-[10px] font-semibold text-emerald-700">Active Now</span>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 bg-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-900">RPF Rugged Patrol Tablet #12</span>
                  <p className="text-[10px] text-slate-500">IP: 10.144.45.19 • Android 14 • RPF Mobile SOC</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleRevokeSession('TAB-12')}
                className="text-xs text-rose-600 hover:bg-rose-50 h-7"
              >
                Revoke
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
