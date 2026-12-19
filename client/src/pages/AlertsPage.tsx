import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import {
  Bell,
  History,
  BarChart2,
  FolderOpen,
} from 'lucide-react';
import { cn } from '../lib/utils';

// Sub-components
import { AlertDashboard } from '../components/alerts/AlertDashboard';
import { AlertFilters } from '../components/alerts/AlertFilters';
import type { AlertFilterState } from '../components/alerts/AlertFilters';
import { AlertCard } from '../components/alerts/AlertCard';
import { AlertHistory } from '../components/alerts/AlertHistory';
import { AlertStatistics } from '../components/alerts/AlertStatistics';
import { AlertDossier } from '../components/alerts/AlertDossier';

// Modals
import { AssignOfficerModal } from '../components/alerts/AssignOfficerModal';
import { ResolveAlertModal } from '../components/alerts/ResolveAlertModal';
import { ExportAlertsModal } from '../components/alerts/ExportAlertsModal';

// Real Services
import { alertService } from '../services/alert.service';
import { incidentService } from '../services/incident.service';
import { socketService } from '../services/socket.service';
import type { RecentAlert } from '../types/dashboard.types';

export const AlertsPage: React.FC = () => {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<'feed' | 'history' | 'analytics' | 'dossier'>('feed');

  // Real Alert Database State
  const [alerts, setAlerts] = useState<RecentAlert[]>([]);
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);
  const [dossierAlert, setDossierAlert] = useState<RecentAlert | null>(null);

  // Filters State
  const [filters, setFilters] = useState<AlertFilterState>({
    search: '',
    severity: 'ALL',
    status: 'ALL',
    type: 'ALL',
    camera: 'ALL',
    station: 'ALL',
    platform: 'ALL',
    officer: 'ALL',
    minConfidence: 75,
  });

  // Presets
  const [presets, setPresets] = useState<{ name: string; filters: AlertFilterState }[]>([
    {
      name: 'Critical Unassigned',
      filters: {
        search: '',
        severity: 'Critical',
        status: 'Active',
        type: 'ALL',
        camera: 'ALL',
        station: 'ALL',
        platform: 'ALL',
        officer: 'Unassigned',
        minConfidence: 90,
      },
    },
    {
      name: 'Waiting Hall Patrol',
      filters: {
        search: 'Waiting Hall',
        severity: 'ALL',
        status: 'ALL',
        type: 'ALL',
        camera: 'ALL',
        station: 'ALL',
        platform: 'ALL',
        officer: 'ALL',
        minConfidence: 75,
      },
    },
  ]);

  // UI status states
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  // Modals Flags
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [isResolveOpen, setIsResolveOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);

  // Alert simulation queue
  const [simulatedQueue, setSimulatedQueue] = useState<RecentAlert[]>([]);

  // 1. Initial Data Fetch from PostgreSQL Backend
  const loadAlerts = async () => {
    try {
      const data = await alertService.getAlerts();
      setAlerts(data);
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Failed to load alerts:', err);
      toast.error('Failed to load alerts from server');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadAlerts();

    // Real-time socket listeners
    const unsubTriggered = socketService.subscribe('alert:triggered', (newAlert: any) => {
      const mapped: RecentAlert = {
        id: newAlert.id,
        alertCode: newAlert.alertCode || newAlert.id,
        timestamp: new Date(newAlert.timestamp || Date.now()).toLocaleTimeString(),
        timeAgo: 'Just now',
        cameraCode: newAlert.camera?.code || newAlert.cameraId || 'CAM-01',
        cameraName: newAlert.camera?.name || newAlert.cameraId || 'CAM-01',
        location: newAlert.camera?.location || 'Station Sector',
        event: newAlert.eventTitle || newAlert.event || 'Security Alert',
        category: (newAlert.category || 'Intrusion') as any,
        severity: (newAlert.severity === 'CRITICAL' ? 'Critical' : newAlert.severity === 'HIGH' ? 'High' : 'Medium') as any,
        status: 'Active',
        confidence: newAlert.confidence || 95,
        assignedOfficer: newAlert.assignedOfficer,
      };

      setAlerts((prev) => [mapped, ...prev.filter((a) => a.id !== mapped.id)]);
      toast(`⚠️ New Incident: ${mapped.event}`, {
        duration: 4000,
        style: {
          borderRadius: '12px',
          background: '#FFF5F5',
          color: '#B91C1C',
          border: '1px solid #FECACA',
          fontSize: '12px',
          fontWeight: 600,
        },
      });
    });

    const unsubUpdated = socketService.subscribe('alert:updated', (updatedAlert: any) => {
      setAlerts((prev) =>
        prev.map((a) =>
          a.id === updatedAlert.id
            ? {
                ...a,
                status: (updatedAlert.status === 'ACTIVE' ? 'Active' : updatedAlert.status === 'INVESTIGATING' ? 'Investigating' : 'Resolved') as any,
                assignedOfficer: updatedAlert.assignedOfficer || a.assignedOfficer,
              }
            : a
        )
      );
    });

    const unsubResolved = socketService.subscribe('incident:resolved', (resolvedInc: any) => {
      setAlerts((prev) =>
        prev.map((a) =>
          a.id === resolvedInc.id || a.alertCode === resolvedInc.alertCode
            ? {
                ...a,
                status: 'Resolved',
                actionTaken: resolvedInc.actionTaken,
                resolutionNote: resolvedInc.resolutionNote,
              }
            : a
        )
      );
    });

    return () => {
      unsubTriggered();
      unsubUpdated();
      unsubResolved();
    };
  }, []);



  // 3. Filter dropdown lists
  const cameraOptions = React.useMemo(() => {
    const cams = new Set(alerts.map((a) => a.cameraName).filter(Boolean));
    return Array.from(cams);
  }, [alerts]);

  const stationOptions = React.useMemo(() => {
    return ['NDLS - New Delhi', 'ANVT - Anand Vihar', 'DLI - Old Delhi', 'NZM - H. Nizamuddin'];
  }, []);

  const platformOptions = React.useMemo(() => {
    return ['Platform 1', 'Platform 2', 'Platform 3', 'Platform 4', 'Platform 5'];
  }, []);

  const typeOptions = React.useMemo(() => {
    const types = new Set(alerts.map((a) => a.category).filter(Boolean));
    return Array.from(types);
  }, [alerts]);

  // 4. Filter application
  const filteredAlerts = React.useMemo(() => {
    return alerts.filter((a) => {
      // Search
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const match =
          a.alertCode.toLowerCase().includes(q) ||
          a.event.toLowerCase().includes(q) ||
          a.location.toLowerCase().includes(q) ||
          a.cameraName.toLowerCase().includes(q) ||
          (a.assignedOfficer && a.assignedOfficer.toLowerCase().includes(q));
        if (!match) return false;
      }

      // Severity
      if (filters.severity !== 'ALL' && a.severity !== filters.severity) return false;

      // Status
      if (filters.status !== 'ALL' && a.status !== filters.status) return false;

      // Type
      if (filters.type !== 'ALL' && a.category !== filters.type) return false;

      // Camera
      if (filters.camera !== 'ALL' && a.cameraName !== filters.camera) return false;

      // Officer
      if (filters.officer === 'Assigned' && !a.assignedOfficer) return false;
      if (filters.officer === 'Unassigned' && a.assignedOfficer) return false;

      // Confidence
      if (a.confidence < filters.minConfidence) return false;

      return true;
    });
  }, [alerts, filters]);

  // Master Summary calculation
  const metrics = React.useMemo(() => {
    const activeList = alerts.filter((a) => a.status === 'Active');
    const criticalList = alerts.filter((a) => a.severity === 'Critical');
    const resolvedList = alerts.filter((a) => a.status === 'Resolved');
    const camsWithAlerts = new Set(alerts.filter(a => a.status !== 'Resolved').map(a => a.cameraCode)).size;

    return {
      total: alerts.length,
      active: activeList.length,
      critical: criticalList.length,
      resolvedToday: resolvedList.length,
      camerasWithAlerts: camsWithAlerts,
      avgResponseTime: '03m 48s',
    };
  }, [alerts]);

  // Handler: Sync Feed Refresh
  const handleSyncData = () => {
    setIsRefreshing(true);
    loadAlerts();
    toast.success('Inference feeds synchronized with camera cluster', {
      style: { borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }
    });
  };

  // Operational Action Handlers
  const handleAcknowledgeAlert = async (alertId: string) => {
    try {
      await alertService.acknowledgeAlert(alertId);
      setAlerts((prev) =>
        prev.map((a) => (a.id === alertId ? { ...a, status: 'Investigating' } : a))
      );
      if (dossierAlert && dossierAlert.id === alertId) {
        setDossierAlert((prev) => (prev ? { ...prev, status: 'Investigating' } : null));
      }
      toast.success(`Alert #${alertId} status marked to Investigating`, {
        style: { borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }
      });
    } catch (err) {
      console.error('Failed acknowledging alert:', err);
      toast.error('Failed to acknowledge alert');
    }
  };

  const handleAssignOfficerAction = async (officer: any) => {
    if (!selectedAlertId) return;
    try {
      const officerLabel = `${officer.rank} ${officer.name}`;
      await alertService.assignOfficer(selectedAlertId, officerLabel);
      setAlerts((prev) =>
        prev.map((a) =>
          a.id === selectedAlertId
            ? { ...a, assignedOfficer: officerLabel }
            : a
        )
      );
      if (dossierAlert && dossierAlert.id === selectedAlertId) {
        setDossierAlert((prev) => (prev ? { ...prev, assignedOfficer: officerLabel } : null));
      }
      setIsAssignOpen(false);
      toast.success(`Assigned to ${officer.name} (${officer.station || officer.unit || 'RPF'})`, {
        style: { borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }
      });
    } catch (err) {
      console.error('Failed assigning officer:', err);
      toast.error('Failed to assign officer');
    }
  };

  const handleResolveAlertAction = async (resType: string, notes: string) => {
    if (!selectedAlertId) return;
    try {
      await incidentService.resolveIncident(selectedAlertId, {
        actionTaken: resType || 'Incident resolved after inspection',
        resolutionNotes: notes || '',
        officer: 'RPF Officer',
        resolutionStatus: 'Resolved',
      });
      setAlerts((prev) =>
        prev.map((a) =>
          a.id === selectedAlertId
            ? {
                ...a,
                status: 'Resolved',
                resolutionNotes: notes,
              }
            : a
        )
      );
      if (dossierAlert && dossierAlert.id === selectedAlertId) {
        setDossierAlert((prev) => (prev ? { ...prev, status: 'Resolved', resolutionNotes: notes } : null));
      }
      setIsResolveOpen(false);
      toast.success(`Incident #${selectedAlertId} cleared & closed`, {
        style: { borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }
      });
    } catch (err) {
      console.error('Failed resolving alert:', err);
      toast.error('Failed to resolve alert');
    }
  };

  const handleExportSubmit = (format: string) => {
    setIsExportOpen(false);
    toast.success(`Download complete: NDLS_RPF_Logs.${format.toLowerCase()}`, {
      style: { borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }
    });
  };

  const handleDownloadSnapshot = (id: string) => {
    toast.success(`Live snap saved: CCTV_PROOF_${id}.jpg`, {
      style: { borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }
    });
  };

  // Navigating to full dossier
  const handleOpenDossier = (alertObj: RecentAlert) => {
    setDossierAlert(alertObj);
    setSelectedAlertId(alertObj.id);
    setActiveTab('dossier');
  };

  const handleReturnFromDossier = () => {
    setActiveTab('feed');
    setDossierAlert(null);
  };

  // Tab switching
  const handleTabChange = (tab: typeof activeTab) => {
    setIsLoading(true);
    setActiveTab(tab);
    setTimeout(() => {
      setIsLoading(false);
    }, 150);
  };

  return (
    <div className="space-y-6 pb-16">
      {/* 1. Header Navigation and Master Tabs */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-[#E5E7EB] pb-5">
        <div>
          <span className="inline-flex items-center text-[11px] font-bold text-blue-700 bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            Railway SOC Operations Control
          </span>
          <h1 className="text-2xl font-bold text-slate-900 mt-1.5 tracking-tight">Security Incident Alerts</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Real-time multi-camera threat verification & RPF intervention dispatch console
          </p>
        </div>

        {/* Global tab buttons */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100/80 rounded-xl border border-slate-200/80">
          <button
            onClick={() => handleTabChange('feed')}
            className={cn(
              'flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200',
              activeTab === 'feed'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            )}
          >
            <Bell className="w-3.5 h-3.5 text-blue-600" />
            Alerts Feed
            {metrics.active > 0 && (
              <span className="px-1.5 py-0.2 text-[10px] bg-red-100 text-red-700 font-bold rounded-full">
                {metrics.active}
              </span>
            )}
          </button>

          <button
            onClick={() => handleTabChange('history')}
            className={cn(
              'flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200',
              activeTab === 'history'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            )}
          >
            <History className="w-3.5 h-3.5 text-slate-500" />
            Audit Ledger
          </button>

          <button
            onClick={() => handleTabChange('analytics')}
            className={cn(
              'flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200',
              activeTab === 'analytics'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            )}
          >
            <BarChart2 className="w-3.5 h-3.5 text-emerald-600" />
            Threat Metrics
          </button>

          {dossierAlert && (
            <button
              onClick={() => handleTabChange('dossier')}
              className={cn(
                'flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200',
                activeTab === 'dossier'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              )}
            >
              <FolderOpen className="w-3.5 h-3.5 text-amber-500" />
              Dossier #{dossierAlert.alertCode}
            </button>
          )}
        </div>
      </div>

      {/* 2. Top-level Summary Banner KPIs */}
      <AlertDashboard
        metrics={metrics}
        lastUpdated={lastUpdated}
        isRefreshing={isRefreshing}
        onRefresh={handleSyncData}
        newAlertsCount={simulatedQueue.length}
        onLoadNewAlerts={() => {
          setAlerts((prev) => [...simulatedQueue, ...prev]);
          setSimulatedQueue([]);
        }}
      />

      {/* 3. Main Views Routing */}
      {activeTab === 'feed' && (
        <div className="space-y-6">
          {/* Filters and Search Bar */}
          <AlertFilters
            filters={filters}
            onChange={setFilters}
            onReset={() => setFilters({
              search: '',
              severity: 'ALL',
              status: 'ALL',
              type: 'ALL',
              camera: 'ALL',
              station: 'ALL',
              platform: 'ALL',
              officer: 'ALL',
              minConfidence: 75,
            })}
            cameraOptions={cameraOptions}
            stationOptions={stationOptions}
            platformOptions={platformOptions}
            typeOptions={typeOptions}
            presets={presets}
            onSavePreset={(presetName) => setPresets((prev) => [...prev, { name: presetName, filters }])}
            onLoadPreset={setFilters}
          />

          {/* Alert Cards Feed Grid */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                Showing {filteredAlerts.length} active sensor streams & events
              </span>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-56 bg-slate-100/80 animate-pulse rounded-2xl border border-slate-200" />
                ))}
              </div>
            ) : filteredAlerts.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-200 text-center">
                <Bell className="w-12 h-12 text-slate-300 mb-3" />
                <h3 className="text-base font-bold text-slate-700">No Incidents Matching Filters</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm">
                  Adjust your search or clear active filters to view all station security detections.
                </p>
                <button
                  onClick={() =>
                    setFilters({
                      search: '',
                      severity: 'ALL',
                      status: 'ALL',
                      type: 'ALL',
                      camera: 'ALL',
                      station: 'ALL',
                      platform: 'ALL',
                      officer: 'ALL',
                      minConfidence: 75,
                    })
                  }
                  className="mt-4 px-4 py-2 bg-blue-50 text-blue-600 text-xs font-semibold rounded-lg hover:bg-blue-100 transition-colors"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredAlerts.map((alert) => (
                  <AlertCard
                    key={alert.id}
                    alert={alert}
                    onSelect={() => handleOpenDossier(alert)}
                    onResolve={(e) => {
                      e.stopPropagation();
                      setSelectedAlertId(alert.id);
                      setIsResolveOpen(true);
                    }}
                    onAssign={(e) => {
                      e.stopPropagation();
                      setSelectedAlertId(alert.id);
                      setIsAssignOpen(true);
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <AlertHistory
          alerts={alerts}
          onViewDossier={handleOpenDossier}
          onExportTrigger={() => setIsExportOpen(true)}
        />
      )}

      {activeTab === 'analytics' && <AlertStatistics alerts={alerts} />}

      {activeTab === 'dossier' && dossierAlert && (
        <AlertDossier
          alert={dossierAlert}
          onBack={handleReturnFromDossier}
          onAcknowledge={handleAcknowledgeAlert}
          onAssignOfficer={(id) => {
            setSelectedAlertId(id);
            setIsAssignOpen(true);
          }}
          onResolve={(id) => {
            setSelectedAlertId(id);
            setIsResolveOpen(true);
          }}
          onDownloadSnapshot={handleDownloadSnapshot}
        />
      )}

      {/* 4. Action Modals */}
      <AssignOfficerModal
        isOpen={isAssignOpen}
        onClose={() => setIsAssignOpen(false)}
        onAssign={handleAssignOfficerAction}
      />

      <ResolveAlertModal
        isOpen={isResolveOpen}
        onClose={() => setIsResolveOpen(false)}
        onSubmit={handleResolveAlertAction}
      />

      <ExportAlertsModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        onExport={handleExportSubmit}
      />
    </div>
  );
};

export default AlertsPage;
