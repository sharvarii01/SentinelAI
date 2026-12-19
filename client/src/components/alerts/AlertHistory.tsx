import React, { useState, useMemo } from 'react';
import {
  ChevronRight,
  Eye,
  Download,
  ArrowUpDown,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { StatusBadge } from '../ui/StatusBadge';
import type { RecentAlert } from '../../types/dashboard.types';

interface AlertHistoryProps {
  alerts: RecentAlert[];
  onViewDossier: (alert: RecentAlert) => void;
  onExportTrigger: () => void;
}

export const AlertHistory: React.FC<AlertHistoryProps> = ({
  alerts,
  onViewDossier,
  onExportTrigger,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortKey, setSortKey] = useState<string>('timestamp');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  
  // Column Filters
  const [colFilters, setColFilters] = useState({
    severity: 'ALL',
    status: 'ALL',
    category: 'ALL',
    station: 'ALL',
  });

  // Expandable Row State
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);

  // Sorting Handler
  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('desc');
    }
  };

  // Unique lists for column options
  const uniqueCategories = useMemo(() => {
    const cats = new Set(alerts.map((a) => a.category).filter(Boolean));
    return ['ALL', ...Array.from(cats)];
  }, [alerts]);

  const uniqueStations = useMemo(() => {
    const sts = new Set(alerts.map((a) => a.location.split(' ')[0]).filter(Boolean));
    return ['ALL', ...Array.from(sts)];
  }, [alerts]);

  // Apply filters and sorting
  const filteredAndSorted = useMemo(() => {
    let result = [...alerts];

    // Column filters
    if (colFilters.severity !== 'ALL') {
      result = result.filter((a) => a.severity === colFilters.severity);
    }
    if (colFilters.status !== 'ALL') {
      result = result.filter((a) => a.status === colFilters.status);
    }
    if (colFilters.category !== 'ALL') {
      result = result.filter((a) => a.category === colFilters.category);
    }
    if (colFilters.station !== 'ALL') {
      result = result.filter((a) => a.location.toLowerCase().includes(colFilters.station.toLowerCase()));
    }

    // Sort
    result.sort((a, b) => {
      let valA: any = a[sortKey as keyof RecentAlert] || '';
      let valB: any = b[sortKey as keyof RecentAlert] || '';

      // Custom numeric conversion if needed
      if (sortKey === 'confidence') {
        valA = Number(valA);
        valB = Number(valB);
      }

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [alerts, colFilters, sortKey, sortOrder]);

  // Pagination Logic
  const totalPages = Math.ceil(filteredAndSorted.length / pageSize) || 1;
  const paginatedAlerts = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredAndSorted.slice(start, start + pageSize);
  }, [filteredAndSorted, currentPage, pageSize]);

  // Reset page when filter changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [colFilters, sortKey, sortOrder]);

  const toggleRowExpanded = (id: string) => {
    setExpandedRowId(expandedRowId === id ? null : id);
  };

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-[16px] overflow-hidden shadow-2xs space-y-4">
      {/* Column Filter Toolbar */}
      <div className="p-4 border-b border-[#E5E7EB] bg-[#F8FAFC] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#64748B] uppercase tracking-wider text-[10px]">Filter Columns:</span>
          </div>

          {/* Severity */}
          <select
            value={colFilters.severity}
            onChange={(e) => setColFilters({ ...colFilters, severity: e.target.value })}
            className="bg-white border border-[#E5E7EB] text-[#334155] rounded-xl px-3 py-1.5 focus:outline-none focus:border-blue-500 shadow-2xs font-medium cursor-pointer"
          >
            <option value="ALL">Severity: All</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          {/* Status */}
          <select
            value={colFilters.status}
            onChange={(e) => setColFilters({ ...colFilters, status: e.target.value })}
            className="bg-white border border-[#E5E7EB] text-[#334155] rounded-xl px-3 py-1.5 focus:outline-none focus:border-blue-500 shadow-2xs font-medium cursor-pointer"
          >
            <option value="ALL">Status: All</option>
            <option value="Active">Active</option>
            <option value="Investigating">Investigating</option>
            <option value="Resolved">Resolved</option>
          </select>

          {/* Category */}
          <select
            value={colFilters.category}
            onChange={(e) => setColFilters({ ...colFilters, category: e.target.value })}
            className="bg-white border border-[#E5E7EB] text-[#334155] rounded-xl px-3 py-1.5 focus:outline-none focus:border-blue-500 shadow-2xs font-medium cursor-pointer"
          >
            <option value="ALL">Type: All</option>
            {uniqueCategories.map((cat) => (
              cat !== 'ALL' && <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          {/* Station */}
          <select
            value={colFilters.station}
            onChange={(e) => setColFilters({ ...colFilters, station: e.target.value })}
            className="bg-white border border-[#E5E7EB] text-[#334155] rounded-xl px-3 py-1.5 focus:outline-none focus:border-blue-500 shadow-2xs font-medium cursor-pointer"
          >
            <option value="ALL">Station: All</option>
            {uniqueStations.map((st) => (
              st !== 'ALL' && <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>

        <button
          onClick={onExportTrigger}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] shadow-2xs hover:bg-[#F8FAFC] cursor-pointer shrink-0"
        >
          <Download className="w-3.5 h-3.5 text-blue-600" />
          <span>Export Logs</span>
        </button>
      </div>

      {/* Enterprise Table Container */}
      <div className="overflow-x-auto max-h-[550px] overflow-y-auto">
        <table className="w-full text-left text-xs border-collapse">
          {/* Sticky Table Header */}
          <thead className="sticky top-0 bg-[#F8FAFC] border-b border-[#E5E7EB] text-[#64748B] font-semibold z-10">
            <tr>
              <th className="py-3 px-4 w-8"></th>
              <th className="py-3 px-4 tracking-tight text-[11px] font-bold select-none cursor-pointer hover:bg-slate-100" onClick={() => handleSort('alertCode')}>
                <div className="flex items-center gap-1">
                  <span>Alert ID</span>
                  <ArrowUpDown className="w-3 h-3 text-[#94A3B8]" />
                </div>
              </th>
              <th className="py-3 px-4 tracking-tight text-[11px] font-bold select-none cursor-pointer hover:bg-slate-100" onClick={() => handleSort('category')}>
                <div className="flex items-center gap-1">
                  <span>Alert Type</span>
                  <ArrowUpDown className="w-3 h-3 text-[#94A3B8]" />
                </div>
              </th>
              <th className="py-3 px-4 tracking-tight text-[11px] font-bold select-none cursor-pointer hover:bg-slate-100" onClick={() => handleSort('severity')}>
                <div className="flex items-center gap-1">
                  <span>Severity</span>
                  <ArrowUpDown className="w-3 h-3 text-[#94A3B8]" />
                </div>
              </th>
              <th className="py-3 px-4 tracking-tight text-[11px] font-bold select-none cursor-pointer hover:bg-slate-100" onClick={() => handleSort('cameraCode')}>
                <div className="flex items-center gap-1">
                  <span>Camera</span>
                  <ArrowUpDown className="w-3 h-3 text-[#94A3B8]" />
                </div>
              </th>
              <th className="py-3 px-4 tracking-tight text-[11px] font-bold select-none cursor-pointer hover:bg-slate-100" onClick={() => handleSort('location')}>
                <div className="flex items-center gap-1">
                  <span>Station Location</span>
                  <ArrowUpDown className="w-3 h-3 text-[#94A3B8]" />
                </div>
              </th>
              <th className="py-3 px-4 tracking-tight text-[11px] font-bold select-none cursor-pointer hover:bg-slate-100" onClick={() => handleSort('timestamp')}>
                <div className="flex items-center gap-1">
                  <span>Created Time</span>
                  <ArrowUpDown className="w-3 h-3 text-[#94A3B8]" />
                </div>
              </th>
              <th className="py-3 px-4 tracking-tight text-[11px] font-bold">Officer</th>
              <th className="py-3 px-4 tracking-tight text-[11px] font-bold select-none cursor-pointer hover:bg-slate-100" onClick={() => handleSort('status')}>
                <div className="flex items-center gap-1">
                  <span>Status</span>
                  <ArrowUpDown className="w-3 h-3 text-[#94A3B8]" />
                </div>
              </th>
              <th className="py-3 px-4 text-right pr-6">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#F1F5F9] text-[#0F172A]">
            {paginatedAlerts.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-12 text-center text-[#94A3B8] font-medium bg-white">
                  No historical records found matching current column filters.
                </td>
              </tr>
            ) : (
              paginatedAlerts.map((alert) => {
                const isExpanded = expandedRowId === alert.id;
                // response time for history
                const resTime = '-- : --';
                const resolvedAt = '-- : --';

                return (
                  <React.Fragment key={alert.id}>
                    {/* Row Content */}
                    <tr
                      className={cn(
                        "hover:bg-[#F8FAFC]/80 transition-colors group cursor-pointer",
                        isExpanded && "bg-blue-50/20"
                      )}
                      onClick={() => toggleRowExpanded(alert.id)}
                    >
                      <td className="py-3.5 px-4 text-center">
                        <button className="p-0.5 rounded text-[#94A3B8] hover:text-[#0F172A]">
                          <ChevronRight className={cn("w-3.5 h-3.5 transition-transform", isExpanded && "rotate-90 text-[#0F172A]")} />
                        </button>
                      </td>

                      {/* Alert ID */}
                      <td className="py-3.5 px-4 font-mono font-bold text-blue-600">
                        {alert.alertCode}
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4 font-semibold text-[#0F172A]">
                        {alert.category}
                      </td>

                      {/* Severity */}
                      <td className="py-3.5 px-4">
                        <StatusBadge status={alert.severity} size="sm" />
                      </td>

                      {/* Camera */}
                      <td className="py-3.5 px-4 font-mono text-slate-500">
                        {alert.cameraCode}
                      </td>

                      {/* Station Location */}
                      <td className="py-3.5 px-4 max-w-[150px] truncate" title={alert.location}>
                        {alert.location}
                      </td>

                      {/* Created Time */}
                      <td className="py-3.5 px-4 font-mono text-slate-500">
                        {alert.timestamp}
                      </td>

                      {/* Assigned Officer */}
                      <td className="py-3.5 px-4 text-[#334155] font-semibold truncate max-w-[120px]" title={alert.assignedOfficer}>
                        {alert.assignedOfficer ? alert.assignedOfficer.split(' ')[0] : 'Unassigned'}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <StatusBadge status={alert.status} size="sm" />
                      </td>

                      {/* Action */}
                      <td className="py-3.5 px-4 text-right pr-6" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => onViewDossier(alert)}
                            className="p-1 rounded-lg text-[#94A3B8] hover:text-blue-600 hover:bg-blue-50 transition cursor-pointer"
                            title="Inspect File Dossier"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* Expandable Details Drawer */}
                    {isExpanded && (
                      <tr>
                        <td colSpan={10} className="bg-[#F8FAFC] border-t border-b border-[#E5E7EB] p-5">
                          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs text-[#64748B]">
                            {/* Evidence Preview thumbnail */}
                            <div className="bg-slate-900 border border-slate-800 rounded-xl aspect-video overflow-hidden relative shadow-2xs h-32">
                              {/* Draw bounding box overlay */}
                              <div className="absolute inset-x-8 inset-y-6 border border-red-500 bg-red-500/10 rounded">
                                <span className="absolute -top-3.5 left-0 bg-red-500 text-white font-mono text-[7px] px-1 py-0.2 rounded font-bold uppercase">
                                  {alert.category} : {alert.confidence}%
                                </span>
                              </div>
                              <span className="absolute bottom-2 left-2 text-[8px] font-mono text-white/50 bg-black/60 px-1 py-0.5 rounded">
                                Snap Proof: {alert.cameraCode}
                              </span>
                            </div>

                            {/* Details Information */}
                            <div className="space-y-2">
                              <h5 className="font-bold text-[#0F172A] text-[10px] uppercase tracking-wider">Historical Analytics</h5>
                              <div className="grid grid-cols-2 gap-2 text-[11px]">
                                <div>
                                  <span className="block text-[#94A3B8]">Assigned Officer:</span>
                                  <span className="font-semibold text-[#0F172A]">{alert.assignedOfficer || 'Not Dispatched'}</span>
                                </div>
                                <div>
                                  <span className="block text-[#94A3B8]">Acknowledge Time:</span>
                                  <span className="font-semibold text-[#0F172A]">01m 15s</span>
                                </div>
                                <div>
                                  <span className="block text-[#94A3B8]">Response Time:</span>
                                  <span className="font-semibold text-[#0F172A]">{resTime}</span>
                                </div>
                                <div>
                                  <span className="block text-[#94A3B8]">Resolution Time:</span>
                                  <span className="font-semibold text-emerald-600">{resolvedAt}</span>
                                </div>
                              </div>
                            </div>

                            {/* Resolution Notes & Actions */}
                            <div className="space-y-2 border-l border-[#E5E7EB] pl-6">
                              <h5 className="font-bold text-[#0F172A] text-[10px] uppercase tracking-wider">SOC File Log Notes</h5>
                              {alert.status === 'Resolved' ? (
                                <div className="space-y-1.5 text-[11px]">
                                  <p className="text-[#334155] italic leading-relaxed">
                                    "Patrol unit deployed to site. Verified area clear of threat. Bypassed and restored network synchronization."
                                  </p>
                                  <span className="inline-block text-[9px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                                    RPF VERIFIED RESOLUTION
                                  </span>
                                </div>
                              ) : (
                                <div className="space-y-2">
                                  <p className="text-amber-600 font-medium">This incident is actively being investigated. Officer is on patrol.</p>
                                  <button
                                    onClick={() => onViewDossier(alert)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition cursor-pointer"
                                  >
                                    <span>Dispatch/Open Dossier</span>
                                    <ChevronRight className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-4 border-t border-[#E5E7EB] bg-[#F8FAFC] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B]">
        <div className="flex items-center gap-2">
          <span>Show rows:</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="bg-white border border-[#E5E7EB] text-[#334155] rounded-lg px-2 py-1 focus:outline-none"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
          <span>
            Showing <strong className="text-[#0F172A]">{Math.min(filteredAndSorted.length, (currentPage - 1) * pageSize + 1)}-{Math.min(filteredAndSorted.length, currentPage * pageSize)}</strong> of <strong className="text-[#0F172A]">{filteredAndSorted.length}</strong> records
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="px-3 py-1.5 border border-[#E5E7EB] bg-white text-[#334155] rounded-xl hover:bg-slate-50 transition cursor-pointer disabled:opacity-50"
          >
            Previous
          </button>
          {Array.from({ length: totalPages }).map((_, idx) => {
            const pageNum = idx + 1;
            return (
              <button
                key={pageNum}
                onClick={() => setCurrentPage(pageNum)}
                className={cn(
                  "w-8 h-8 rounded-xl text-xs font-semibold transition cursor-pointer border",
                  currentPage === pageNum
                    ? "bg-blue-600 border-blue-600 text-white shadow-2xs font-bold"
                    : "bg-white border-[#E5E7EB] text-[#334155] hover:bg-slate-50"
                )}
              >
                {pageNum}
              </button>
            );
          })}
          <button
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className="px-3 py-1.5 border border-[#E5E7EB] bg-white text-[#334155] rounded-xl hover:bg-slate-50 transition cursor-pointer disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};
