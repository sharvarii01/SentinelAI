import React, { useEffect, useMemo, useState } from 'react';
import {
  Video,
  Search,
  Plus,
  Edit2,
  Trash2,
  Activity,
  HardDrive,
  Wrench,
  RefreshCw,
  Eye,
  Sliders,
  BarChart3,
  X,
  AlertCircle,
  Clock,
} from 'lucide-react';
import { cameraService } from '../services/camera.service';
import type { CameraFeed } from '../types/dashboard.types';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export const CameraPage: React.FC = () => {
  const [cameras, setCameras] = useState<CameraFeed[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [zoneFilter, setZoneFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [isLoading, setIsLoading] = useState(true);

  // Modals & UI Form States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCamera, setEditingCamera] = useState<CameraFeed | null>(null);
  const [deletingCameraId, setDeletingCameraId] = useState<string | null>(null);
  const [previewCam, setPreviewCam] = useState<CameraFeed | null>(null);

  // Form State for Add / Edit
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    location: '',
    zone: 'Platform',
    status: 'Online' as 'Online' | 'Offline',
    resolution: '1080p @ 30 FPS',
    fps: 30,
    video: 'Platform1.mp4',
  });

  const loadData = async () => {
    try {
      const cameraList = await cameraService.getCameras();
      setCameras(cameraList);
      setSelectedCameraId((cur) => cur || (cameraList.length > 0 ? cameraList[0].id : null));
    } catch (err) {
      console.error('Failed loading camera management data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredCameras = useMemo(() => {
    return cameras.filter((cam) => {
      const matchesSearch =
        cam.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cam.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (cam.location && cam.location.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesStatus = statusFilter === 'All' || cam.status === statusFilter;
      const matchesZone = zoneFilter === 'All' || cam.zone === zoneFilter;

      return matchesSearch && matchesStatus && matchesZone;
    });
  }, [cameras, searchQuery, statusFilter, zoneFilter]);

  const selectedCamera = useMemo(
    () => cameras.find((cam) => cam.id === selectedCameraId) ?? cameras[0] ?? null,
    [cameras, selectedCameraId]
  );

  // Handle Add Camera
  const handleCreateCamera = async (e: React.FormEvent) => {
    e.preventDefault();
    const newCam: CameraFeed = {
      id: formData.id || `CAM00${cameras.length + 1}`,
      name: formData.name || 'New Camera',
      location: formData.location || 'Station Area',
      zone: formData.zone,
      status: formData.status,
      streamUrl: `/api/cameras/${formData.id || 'CAM001'}/stream`,
      lastUpdated: new Date().toISOString(),
      resolution: formData.resolution,
      fps: formData.fps,
      healthPercentage: 100,
      storageStatus: 'Normal',
      maintenanceStatus: 'Optimal',
      analytics: {
        dailyDetections: 0,
        threatIncidentsCount: 0,
        uptimePercentage: 100,
        avgCrowdDensity: 'Low',
      },
    };

    try {
      await cameraService.createCamera({
        id: newCam.id,
        name: newCam.name,
        location: newCam.location || '',
        zone: newCam.zone || 'Platform',
        status: newCam.status,
        resolution: newCam.resolution,
        fps: newCam.fps,
      });
    } catch (err) {
      console.warn('Could not persist camera creation to backend:', err);
    }

    setCameras((prev) => [...prev, newCam]);
    setSelectedCameraId(newCam.id);
    setIsAddModalOpen(false);
    resetForm();
  };

  // Handle Edit Camera Save
  const handleUpdateCamera = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCamera) return;

    try {
      await cameraService.updateCamera(editingCamera.id, {
        name: formData.name,
        location: formData.location,
        zone: formData.zone,
        status: formData.status,
        resolution: formData.resolution,
        fps: formData.fps,
      });
    } catch (err) {
      console.warn('Could not persist camera update to backend:', err);
    }

    setCameras((prev) =>
      prev.map((c) =>
        c.id === editingCamera.id
          ? {
              ...c,
              name: formData.name,
              location: formData.location,
              zone: formData.zone,
              status: formData.status,
              resolution: formData.resolution,
              fps: formData.fps,
            }
          : c
      )
    );

    setEditingCamera(null);
    resetForm();
  };

  // Handle Delete Camera
  const handleDeleteCamera = async (id: string) => {
    try {
      await cameraService.deleteCamera(id);
    } catch (err) {
      console.warn('Could not persist camera deletion to backend:', err);
    }
    setCameras((prev) => prev.filter((c) => c.id !== id));
    if (selectedCameraId === id) {
      setSelectedCameraId(cameras.find((c) => c.id !== id)?.id || null);
    }
    setDeletingCameraId(null);
  };

  const openEditModal = (cam: CameraFeed) => {
    setEditingCamera(cam);
    setFormData({
      id: cam.id,
      name: cam.name,
      location: cam.location || '',
      zone: cam.zone || 'Platform',
      status: (cam.status === 'Offline' ? 'Offline' : 'Online') as 'Online' | 'Offline',
      resolution: cam.resolution || '1080p @ 30 FPS',
      fps: cam.fps || 30,
      video: 'entrance.mp4',
    });
  };

  const resetForm = () => {
    setFormData({
      id: '',
      name: '',
      location: '',
      zone: 'Platform',
      status: 'Online',
      resolution: '1080p @ 30 FPS',
      fps: 30,
      video: 'Platform1.mp4',
    });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" size="sm" className="font-mono text-blue-600 bg-blue-50 border-blue-200">
              HARDWARE FLEET REGISTRY
            </Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mt-1">Camera Management</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Configure camera fleet, zone mappings, storage health, maintenance & analytics telemetry.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={loadData}
            className="bg-white border-slate-200 shadow-xs text-xs font-semibold"
          >
            <RefreshCw className={cn('w-3.5 h-3.5 mr-1.5', isLoading && 'animate-spin text-blue-600')} />
            Refresh Fleet
          </Button>

          <Button
            size="sm"
            onClick={() => {
              resetForm();
              setIsAddModalOpen(true);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Camera (UI)
          </Button>
        </div>
      </div>

      {/* SEARCH AND FILTER BAR */}
      <Card className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by camera name, ID, or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-slate-500">Zone:</span>
            <select
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700 cursor-pointer"
            >
              <option value="All">All Zones</option>
              <option value="Platform">Platform</option>
              <option value="Concourse">Concourse</option>
              <option value="Entrance">Entrance</option>
            </select>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-slate-500">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700 cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="Online">Online</option>
              <option value="Offline">Offline</option>
            </select>
          </div>
        </div>
      </Card>

      {/* MAIN TWO-COLUMN MANAGEMENT MATRIX */}
      <div className="grid grid-cols-1 xl:grid-cols-[380px_1fr] gap-6">
        {/* LEFT COLUMN: Camera List */}
        <Card className="p-4 space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Registered Fleet ({filteredCameras.length})</h2>
              <p className="text-[11px] text-slate-500">Select a camera to inspect details & telemetry.</p>
            </div>
          </div>

          <div className="space-y-2 max-h-[640px] overflow-y-auto pr-1">
            {filteredCameras.map((cam) => {
              const isSelected = cam.id === selectedCamera?.id;
              return (
                <div
                  key={cam.id}
                  onClick={() => setSelectedCameraId(cam.id)}
                  className={cn(
                    'p-3.5 rounded-xl border transition-all cursor-pointer block group',
                    isSelected
                      ? 'border-blue-500 bg-blue-50/60 ring-1 ring-blue-500/30 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/80'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-slate-900 truncate">{cam.name}</span>
                        <span className="font-mono text-[10px] text-slate-400">({cam.id})</span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{cam.location}</p>
                    </div>

                    <StatusBadge status={cam.status} size="sm" />
                  </div>

                  {/* Badges & Action Bar */}
                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">
                        {cam.zone}
                      </span>
                      <span className="text-slate-400 font-mono">{cam.fps} FPS</span>
                    </div>

                    <div className="flex items-center gap-1.5 opacity-80 group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPreviewCam(cam);
                        }}
                        className="p-1 text-slate-500 hover:text-blue-600 rounded cursor-pointer"
                        title="Camera Preview"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditModal(cam);
                        }}
                        className="p-1 text-slate-500 hover:text-amber-600 rounded cursor-pointer"
                        title="Edit Camera"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeletingCameraId(cam.id);
                        }}
                        className="p-1 text-slate-500 hover:text-rose-600 rounded cursor-pointer"
                        title="Delete Camera"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* RIGHT COLUMN: Camera Details & Analytics Telemetry */}
        <div className="space-y-6">
          {selectedCamera ? (
            <>
              {/* TOP SUMMARY CARD */}
              <Card className="p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                      <Video className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-bold text-slate-900">{selectedCamera.name}</h2>
                        <Badge variant="outline" className="font-mono text-[10px]">
                          {selectedCamera.id}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Mapped Zone: <span className="font-semibold text-slate-700">{selectedCamera.zone}</span> • {selectedCamera.location}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setPreviewCam(selectedCamera)}
                      className="bg-white text-xs font-semibold cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 mr-1.5 text-blue-600" />
                      Camera Preview
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openEditModal(selectedCamera)}
                      className="bg-white text-xs font-semibold cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5 mr-1.5 text-amber-600" />
                      Edit Details
                    </Button>
                  </div>
                </div>

                {/* 4 TELEMETRY METRIC CARDS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* FPS & Resolution */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <div className="flex items-center justify-between text-slate-500">
                      <span className="text-[11px] font-medium">FPS & Resolution</span>
                      <Sliders className="w-3.5 h-3.5 text-blue-500" />
                    </div>
                    <p className="text-sm font-bold text-slate-900">{selectedCamera.resolution}</p>
                    <p className="text-[10px] text-slate-400 font-mono">{selectedCamera.fps} Frames/Sec</p>
                  </div>

                  {/* Camera Health */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <div className="flex items-center justify-between text-slate-500">
                      <span className="text-[11px] font-medium">Camera Health</span>
                      <Activity className="w-3.5 h-3.5 text-emerald-500" />
                    </div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-slate-900">{selectedCamera.healthPercentage}%</p>
                      <span
                        className={cn(
                          'w-2 h-2 rounded-full',
                          (selectedCamera.healthPercentage || 100) > 90 ? 'bg-emerald-500' : 'bg-amber-500'
                        )}
                      />
                    </div>
                    <p className="text-[10px] text-slate-400">Optical Signal Integrity</p>
                  </div>

                  {/* Storage Status */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <div className="flex items-center justify-between text-slate-500">
                      <span className="text-[11px] font-medium">Storage Status</span>
                      <HardDrive className="w-3.5 h-3.5 text-purple-500" />
                    </div>
                    <p className="text-sm font-bold text-slate-900">{selectedCamera.storageStatus || 'Normal'}</p>
                    <p className="text-[10px] text-slate-400">NVR Disk Buffer OK</p>
                  </div>

                  {/* Maintenance Status */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <div className="flex items-center justify-between text-slate-500">
                      <span className="text-[11px] font-medium">Maintenance</span>
                      <Wrench className="w-3.5 h-3.5 text-amber-500" />
                    </div>
                    <p className="text-sm font-bold text-slate-900">{selectedCamera.maintenanceStatus}</p>
                    <p className="text-[10px] text-slate-400">Last Calibrated: 2 days ago</p>
                  </div>
                </div>
              </Card>

              {/* DETAILED TECHNICAL INFORMATION MATRIX */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Camera Technical Details Panel */}
                <Card className="p-5 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      Technical Specifications
                    </h3>
                    <Badge variant="secondary" className="font-mono text-[10px]">
                      RTSP ACTIVE
                    </Badge>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div className="flex items-center justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500">Camera Name</span>
                      <span className="font-bold text-slate-900">{selectedCamera.name}</span>
                    </div>
                    <div className="flex items-center justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500">Hardware ID</span>
                      <span className="font-mono text-slate-900">{selectedCamera.id}</span>
                    </div>
                    <div className="flex items-center justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500">Camera Location</span>
                      <span className="font-semibold text-slate-800">{selectedCamera.location}</span>
                    </div>
                    <div className="flex items-center justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500">Zone Mapping</span>
                      <span className="font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                        {selectedCamera.zone}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500">Last Active Sync</span>
                      <span className="font-mono text-slate-600 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {new Date(selectedCamera.lastUpdated).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                </Card>

                {/* Camera Analytics Telemetry Panel */}
                <Card className="p-5 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-blue-600" />
                      <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                        Camera Analytics
                      </h3>
                    </div>
                    <span className="text-[10px] text-emerald-600 font-mono font-semibold">24h Telemetry</span>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50">
                      <span className="text-slate-600">Daily Objects Tracked</span>
                      <span className="font-bold text-slate-900">
                        {selectedCamera.analytics?.dailyDetections || 1200} Objects
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50">
                      <span className="text-slate-600">Threat Alerts Triggered</span>
                      <span className="font-bold text-rose-600">
                        {selectedCamera.analytics?.threatIncidentsCount || 0} Incidents
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50">
                      <span className="text-slate-600">Channel Uptime Ratio</span>
                      <span className="font-bold text-emerald-600 font-mono">
                        {selectedCamera.analytics?.uptimePercentage || 99.8}%
                      </span>
                    </div>
                  </div>
                </Card>
              </div>
            </>
          ) : (
            <Card className="p-8 text-center text-slate-400">
              <Video className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold">Select a camera to inspect management details.</p>
            </Card>
          )}
        </div>
      </div>

      {/* ADD / EDIT CAMERA MODAL (UI) */}
      {(isAddModalOpen || editingCamera) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-lg bg-white rounded-2xl p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingCamera ? 'Edit Camera Configuration' : 'Add New Surveillance Camera'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsAddModalOpen(false);
                  setEditingCamera(null);
                }}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={editingCamera ? handleUpdateCamera : handleCreateCamera} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Camera ID Code</label>
                <input
                  type="text"
                  disabled={!!editingCamera}
                  value={formData.id}
                  onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                  placeholder="e.g. CAM005"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Camera Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Platform 3 Escalator"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Zone Mapping</label>
                  <select
                    value={formData.zone}
                    onChange={(e) => setFormData({ ...formData, zone: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white"
                  >
                    <option value="Platform">Platform</option>
                    <option value="Concourse">Concourse</option>
                    <option value="Entrance">Entrance</option>
                    <option value="Perimeter">Track Perimeter</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Hardware Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white"
                  >
                    <option value="Online">Online</option>
                    <option value="Offline">Offline</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Location Details</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g. Gate B South Concourse"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setEditingCamera(null);
                  }}
                  className="bg-white text-xs cursor-pointer"
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" className="bg-blue-600 text-white text-xs font-semibold cursor-pointer">
                  {editingCamera ? 'Save Changes' : 'Register Camera'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CAMERA PREVIEW MODAL */}
      {previewCam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-2xl bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <Video className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-bold text-slate-900">
                  {previewCam.name} ({previewCam.id}) - Preview
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewCam(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative aspect-video bg-slate-950 flex items-center justify-center">
              {previewCam.status === 'Online' ? (
                <video
                  className="w-full h-full object-contain bg-black"
                  autoPlay
                  playsInline
                  muted
                  loop
                  src={previewCam.streamUrl}
                />
              ) : (
                <div className="p-6 text-center text-slate-400">
                  <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-2" />
                  <p className="text-xs font-bold text-white">Camera Feed Offline</p>
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-50 flex items-center justify-between text-xs border-t border-slate-100">
              <span className="text-slate-500 font-mono">{previewCam.location}</span>
              <Button size="sm" onClick={() => setPreviewCam(null)} className="bg-slate-900 text-white cursor-pointer">
                Close Preview
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {deletingCameraId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-2xl p-5 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <AlertCircle className="w-6 h-6" />
              <h3 className="text-base font-bold text-slate-900">Confirm Camera Deletion</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to remove camera <span className="font-bold text-slate-900">{deletingCameraId}</span> from the management fleet registry?
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDeletingCameraId(null)}
                className="bg-white text-xs cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => handleDeleteCamera(deletingCameraId)}
                className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
              >
                Delete Camera
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
