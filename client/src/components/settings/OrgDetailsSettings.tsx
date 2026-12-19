import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Building2,
  FileCheck,
  Save,
  Globe2,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const OrgDetailsSettings: React.FC = () => {
  const [org, setOrg] = useState({
    orgName: 'Indian Railways - Ministry of Railways, Govt. of India',
    zonalRailway: 'Northern Railway (NR)',
    divisionName: 'Delhi Railway Division',
    headquarters: 'Baroda House, Kasturba Gandhi Marg, New Delhi 110001',
    stationComplex: 'New Delhi Railway Station (NDLS), Paharganj / Ajmeri Gate',
    stationCode: 'NDLS',
    divisionCode: 'NR-DLI-01',
    issCompliance: 'RDSO/SPN/TC/106/2020 Rev 2.0 (Integrated Security System)',
    retentionDays: '90 Days High-Res Video / 365 Days Metadata Incident Archive',
    rpfControlRoomTel: '011-23340000 / 139 (RailMadad Integrated Bridge)',
    nodalOfficer: 'Sr. Divisional Security Commissioner (Sr. DSC / RPF / DLI)',
  });

  const [isSaving, setIsSaving] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast.success('Organization details saved');
    }, 600);
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <Card className="p-6 sm:p-8 border-slate-200 shadow-2xs bg-white">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700 shrink-0">
              <Building2 className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Organization & Station Registry</h2>
                <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200 font-semibold text-xs py-1 px-2.5">
                  Central Command SOC
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Indian Railways Security Operations Center administrative parameters & station metadata.
              </p>
            </div>
          </div>

          <Button
            type="submit"
            size="sm"
            disabled={isSaving}
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs h-9 px-4 shrink-0"
          >
            <Save className="w-3.5 h-3.5 mr-1.5" />
            {isSaving ? 'Saving...' : 'Save Organization Details'}
          </Button>
        </div>
      </Card>

      <Card className="p-6 sm:p-8 border-slate-200 shadow-2xs bg-white space-y-8">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <Globe2 className="w-4 h-4 text-blue-600" />
            Zonal Railway & Administrative Entity
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Hierarchy configuration for surveillance routing and multi-tier reporting.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5 md:col-span-2">
            <label className="text-xs font-semibold text-slate-700">Parent Organization / Ministry</label>
            <Input
              value={org.orgName}
              onChange={e => setOrg({ ...org, orgName: e.target.value })}
              className="text-sm font-medium bg-slate-50/50"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Zonal Railway Headquarters</label>
            <Input
              value={org.zonalRailway}
              onChange={e => setOrg({ ...org, zonalRailway: e.target.value })}
              className="text-sm font-medium bg-slate-50/50"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Operational Division</label>
            <Input
              value={org.divisionName}
              onChange={e => setOrg({ ...org, divisionName: e.target.value })}
              className="text-sm font-medium bg-slate-50/50"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Station Complex Identifier</label>
            <Input
              value={org.stationComplex}
              onChange={e => setOrg({ ...org, stationComplex: e.target.value })}
              className="text-sm font-medium bg-slate-50/50"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Division Code / Station Code</label>
            <div className="flex gap-2">
              <Input
                value={org.divisionCode}
                disabled
                className="text-sm font-mono font-medium bg-slate-100/70 text-slate-500 w-1/2"
              />
              <Input
                value={org.stationCode}
                disabled
                className="text-sm font-mono font-medium bg-slate-100/70 text-slate-500 w-1/2"
              />
            </div>
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <label className="text-xs font-semibold text-slate-700">Divisional Headquarters Address</label>
            <Input
              value={org.headquarters}
              onChange={e => setOrg({ ...org, headquarters: e.target.value })}
              className="text-sm font-medium bg-slate-50/50"
            />
          </div>
        </div>

        <div className="border-t border-slate-100 pt-6">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
            <FileCheck className="w-4 h-4 text-blue-600" />
            Statutory Compliance & Data Sovereignty
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Surveillance Specification Standard</label>
              <Input
                value={org.issCompliance}
                onChange={e => setOrg({ ...org, issCompliance: e.target.value })}
                className="text-sm font-medium bg-slate-50/50"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Mandated Video Retention Rule</label>
              <Input
                value={org.retentionDays}
                onChange={e => setOrg({ ...org, retentionDays: e.target.value })}
                className="text-sm font-medium bg-slate-50/50"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Designated Nodal Security Officer</label>
              <Input
                value={org.nodalOfficer}
                onChange={e => setOrg({ ...org, nodalOfficer: e.target.value })}
                className="text-sm font-medium bg-slate-50/50"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">RPF Control Room Telephony Gateway</label>
              <Input
                value={org.rpfControlRoomTel}
                onChange={e => setOrg({ ...org, rpfControlRoomTel: e.target.value })}
                className="text-sm font-medium bg-slate-50/50"
              />
            </div>
          </div>
        </div>
      </Card>
    </form>
  );
};
