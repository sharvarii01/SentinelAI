import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  User,
  Mail,
  Phone,
  Camera,
  Save,
  RotateCcw,
  ShieldCheck,
  Building,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const UserProfileSettings: React.FC = () => {
  const [profile, setProfile] = useState({
    fullName: 'Inspector Rajesh Kumar Sharma',
    badgeNumber: 'RPF-NDLS-4092',
    designation: 'Senior Security Incharge (SOC)',
    division: 'Delhi Division (Northern Railway)',
    station: 'New Delhi Railway Station (NDLS)',
    email: 'rajesh.sharma@railnet.gov.in',
    phone: '+91 98101 23456',
    emergencyContact: '+91 98101 99999 (SOC Hotline)',
    dutyShift: 'Morning Shift (06:00 - 14:00)',
    clearanceLevel: 'Level 4 - Command & Control Admin',
  });

  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast.success('Officer profile updated successfully');
    }, 600);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setAvatarPreview(url);
      toast.success('Avatar image loaded');
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      {/* HEADER CARD */}
      <Card className="p-6 sm:p-8 border-slate-200 shadow-2xs bg-white">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="relative group shrink-0">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white text-2xl font-bold shadow-md overflow-hidden border-2 border-white ring-2 ring-blue-100">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <span>RK</span>
                )}
              </div>
              <label className="absolute bottom-0 right-0 p-1.5 bg-white text-slate-700 rounded-xl shadow-md border border-slate-200 cursor-pointer hover:bg-slate-50 transition-colors">
                <Camera className="w-3.5 h-3.5 text-blue-600" />
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
              </label>
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{profile.fullName}</h2>
                <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold text-xs flex items-center gap-1 py-1 px-2.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Verified Officer
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">{profile.designation} • {profile.badgeNumber}</p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-xs font-mono py-0.5 px-2">
                  {profile.clearanceLevel}
                </Badge>
                <Badge variant="outline" className="bg-slate-100 text-slate-600 border-slate-200 text-xs py-0.5 px-2">
                  {profile.dutyShift}
                </Badge>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto shrink-0 self-stretch sm:self-auto justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => toast('Profile refreshed from Indian Railways Active Directory')}
              className="text-xs font-semibold text-slate-700 shadow-2xs h-9 px-3.5"
            >
              <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
              Sync HRMS
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSaving}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs h-9 px-4"
            >
              <Save className="w-3.5 h-3.5 mr-1.5" />
              {isSaving ? 'Saving...' : 'Save Profile'}
            </Button>
          </div>
        </div>
      </Card>

      {/* DETAILED FIELDS */}
      <Card className="p-6 sm:p-8 border-slate-200 shadow-2xs bg-white space-y-8">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <User className="w-4 h-4 text-blue-600" />
            Official Identity & Personnel Details
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Personnel information mapped to Railway Protection Force (RPF) Central Command Registry.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Full Official Name</label>
            <Input
              value={profile.fullName}
              onChange={e => setProfile({ ...profile, fullName: e.target.value })}
              className="text-sm font-medium bg-slate-50/50"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">RPF Service / Badge ID</label>
            <Input
              value={profile.badgeNumber}
              disabled
              className="text-sm font-mono font-medium bg-slate-100/70 text-slate-500 cursor-not-allowed"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Rank / Role Designation</label>
            <Input
              value={profile.designation}
              onChange={e => setProfile({ ...profile, designation: e.target.value })}
              className="text-sm font-medium bg-slate-50/50"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Clearance & Authorization Tier</label>
            <Input
              value={profile.clearanceLevel}
              disabled
              className="text-sm font-medium bg-slate-100/70 text-slate-500 cursor-not-allowed"
            />
          </div>
        </div>

        <div className="border-t border-slate-100 pt-6">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
            <Building className="w-4 h-4 text-blue-600" />
            Station Assignment & Operational Zone
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Railway Division</label>
              <Input
                value={profile.division}
                onChange={e => setProfile({ ...profile, division: e.target.value })}
                className="text-sm font-medium bg-slate-50/50"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Base Station Post</label>
              <Input
                value={profile.station}
                onChange={e => setProfile({ ...profile, station: e.target.value })}
                className="text-sm font-medium bg-slate-50/50"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-6">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
            <Phone className="w-4 h-4 text-blue-600" />
            Communication & Incident Dispatch Channels
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                Official Railway Email (NIC/Gov)
              </label>
              <Input
                type="email"
                value={profile.email}
                onChange={e => setProfile({ ...profile, email: e.target.value })}
                className="text-sm font-medium bg-slate-50/50"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                Duty Mobile / Tetra Radio Link
              </label>
              <Input
                value={profile.phone}
                onChange={e => setProfile({ ...profile, phone: e.target.value })}
                className="text-sm font-medium bg-slate-50/50"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-xs font-semibold text-slate-700">Station SOC Emergency Escalation Contact</label>
              <Input
                value={profile.emergencyContact}
                onChange={e => setProfile({ ...profile, emergencyContact: e.target.value })}
                className="text-sm font-medium bg-slate-50/50"
              />
            </div>
          </div>
        </div>
      </Card>
    </form>
  );
};
