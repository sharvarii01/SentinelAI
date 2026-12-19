import React, { useState, useEffect, useMemo } from 'react';
import { Search, User, Shield } from 'lucide-react';
import { cn } from '../../lib/utils';
import { staffService } from '../../services/staff.service';

export interface Officer {
  id: string;
  name: string;
  rank: string;
  availability: 'Online' | 'On Patrol' | 'Offline';
  currentCases: number;
  avatarSeed?: string;
  unit?: string;
  station?: string;
}

interface AssignOfficerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAssign: (officer: any) => void;
}

export const AssignOfficerModal: React.FC<AssignOfficerModalProps> = ({
  isOpen,
  onClose,
  onAssign,
}) => {
  const [search, setSearch] = useState('');
  const [officers, setOfficers] = useState<Officer[]>([]);

  useEffect(() => {
    if (isOpen) {
      staffService.getStaff().then((staffList) => {
        if (Array.isArray(staffList) && staffList.length > 0) {
          setOfficers(
            staffList.map((s) => ({
              id: s.id,
              name: s.name,
              rank: s.role,
              availability: (s.status === 'Active' ? 'Online' : s.status === 'On Patrol' ? 'On Patrol' : 'Offline') as any,
              currentCases: 0,
              unit: s.unit,
              station: s.assignedZone,
            }))
          );
        } else {
          setOfficers([
            { id: 'off-1', name: 'Inspector R. K. Sharma', rank: 'RPF Shift Commander', availability: 'Online', currentCases: 2 },
            { id: 'off-2', name: 'Sub-Inspector Meena Kumari', rank: 'RPF Sub-Inspector', availability: 'On Patrol', currentCases: 1 },
            { id: 'off-3', name: 'Officer Vikramaditya Singh', rank: 'Quick Reaction Team (QRT)', availability: 'Online', currentCases: 0 },
            { id: 'off-4', name: 'Constable Arvind Yadav', rank: 'Platform 1 Patrol Unit', availability: 'On Patrol', currentCases: 3 },
            { id: 'off-5', name: 'Constable Sneha Patil', rank: 'Concourse Security Unit', availability: 'Online', currentCases: 1 },
          ]);
        }
      }).catch(() => {
        setOfficers([
          { id: 'off-1', name: 'Inspector R. K. Sharma', rank: 'RPF Shift Commander', availability: 'Online', currentCases: 2 },
          { id: 'off-2', name: 'Sub-Inspector Meena Kumari', rank: 'RPF Sub-Inspector', availability: 'On Patrol', currentCases: 1 },
        ]);
      });
    }
  }, [isOpen]);

  const filteredOfficers = useMemo(() => {
    return officers.filter(
      (o) =>
        o.name.toLowerCase().includes(search.toLowerCase()) ||
        o.rank.toLowerCase().includes(search.toLowerCase())
    );
  }, [officers, search]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-[#E5E7EB] rounded-[16px] p-6 max-w-md w-full shadow-2xl space-y-4 font-sans text-xs">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center">
              <Shield className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-[#0F172A]">Dispatch Security Officer</h3>
          </div>
          <button onClick={onClose} className="text-[#64748B] hover:text-[#0F172A] text-sm font-bold cursor-pointer">
            ✕
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search officers by name, rank or post..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#F8FAFC] border border-[#E5E7EB] rounded-xl pl-9 pr-3.5 py-2 text-xs text-[#0F172A] focus:outline-none focus:border-blue-500 transition shadow-2xs"
          />
        </div>

        {/* Officers List */}
        <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
          {filteredOfficers.map((officer: Officer) => {
            const availColors: Record<'Online' | 'On Patrol' | 'Offline', string> = {
              Online: 'bg-emerald-50 text-emerald-600 border-emerald-100',
              'On Patrol': 'bg-blue-50 text-blue-600 border-blue-100',
              Offline: 'bg-slate-100 text-slate-600 border-slate-200',
            };

            const workloadColors =
              officer.currentCases >= 3
                ? 'text-red-600 font-bold'
                : officer.currentCases === 0
                ? 'text-emerald-600 font-semibold'
                : 'text-slate-600 font-medium';

            return (
              <div
                key={officer.id}
                className={cn(
                  "p-3 border border-[#E5E7EB] rounded-xl flex items-center justify-between gap-4 transition hover:border-[#D1D5DB] hover:bg-[#F8FAFC]/50",
                  officer.availability === 'Offline' && 'opacity-65'
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* Styled Avatar */}
                  <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 border border-slate-200 flex items-center justify-center shrink-0">
                    <User className="w-5 h-5 text-slate-500" />
                  </div>

                  <div className="min-w-0">
                    <span className="block font-bold text-[#0F172A] truncate">{officer.name}</span>
                    <span className="block text-[10px] text-[#64748B] truncate">{officer.rank}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <span className={cn("inline-block border px-2 py-0.5 rounded-full text-[9px] font-bold", availColors[officer.availability])}>
                      {officer.availability}
                    </span>
                    <span className="block text-[9px] text-slate-400 mt-0.5">
                      Workload: <strong className={workloadColors}>{officer.currentCases} Cases</strong>
                    </span>
                  </div>

                  <button
                    disabled={officer.availability === 'Offline'}
                    onClick={() => onAssign(officer)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-[10px] font-bold transition shadow-2xs cursor-pointer",
                      officer.availability === 'Offline'
                        ? "bg-slate-50 text-slate-300 border border-slate-100 cursor-not-allowed"
                        : "bg-blue-600 text-white hover:bg-blue-700 hover:shadow-xs"
                    )}
                  >
                    Assign
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E5E7EB]">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-[#334155] font-semibold rounded-xl cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
export default AssignOfficerModal;
