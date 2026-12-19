import React, { useEffect, useMemo, useState, useRef } from 'react';
import {
  Search,
  Grid2X2,
  Grid3X3,
  Maximize2,
  Users,
  AlertTriangle,
  RefreshCw,
  Video,
  Layers,
  Camera,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Plus,
  Minus,
  X,
  AlertCircle,
  Play,
  Square
} from 'lucide-react';
import { cameraService } from '../services/camera.service';
import { alertService } from '../services/alert.service';
import { socketService } from '../services/socket.service';
import type { CameraFeed, DetectionBox } from '../types/dashboard.types';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type GridViewMode = '2x2' | '3x3' | '1x1';

/**
 * Transforms original video frame detection bbox [x1, y1, x2, y2] to HTML container percentage coordinates [leftPct, topPct, widthPct, heightPct].
 * Supports both object-fit: cover and object-fit: contain.
 */
function videoCoordinatesToDisplayCoordinates(
  rawBbox: [number, number, number, number],
  frameWidth: number,
  frameHeight: number,
  containerWidth: number = 16,
  containerHeight: number = 9,
  objectFit: 'cover' | 'contain' = 'cover'
): [number, number, number, number] {
  const [x1, y1, x2, y2] = rawBbox;
  const fw = frameWidth || 1920;
  const fh = frameHeight || 1080;
  const cw = containerWidth;
  const ch = containerHeight;

  // Handle normalized bbox [0..1]
  let px1 = x1, py1 = y1, px2 = x2, py2 = y2;
  if (x1 <= 1 && y1 <= 1 && x2 <= 1 && y2 <= 1 && x2 > x1) {
    px1 = x1 * fw;
    py1 = y1 * fh;
    px2 = x2 * fw;
    py2 = y2 * fh;
  }

  const videoAspect = fw / fh;
  const containerAspect = cw / ch;

  let displayX = 0, displayY = 0, displayW = 0, displayH = 0;

  if (objectFit === 'cover') {
    if (videoAspect > containerAspect) {
      const renderedWidth = ch * videoAspect;
      const offsetX = (renderedWidth - cw) / 2;
      const scale = ch / fh;
      displayX = px1 * scale - offsetX;
      displayY = py1 * scale;
      displayW = (px2 - px1) * scale;
      displayH = (py2 - py1) * scale;
    } else {
      const renderedHeight = cw / videoAspect;
      const offsetY = (renderedHeight - ch) / 2;
      const scale = cw / fw;
      displayX = px1 * scale;
      displayY = py1 * scale - offsetY;
      displayW = (px2 - px1) * scale;
      displayH = (py2 - py1) * scale;
    }
  } else {
    // contain
    if (videoAspect > containerAspect) {
      const renderedHeight = cw / videoAspect;
      const offsetY = (ch - renderedHeight) / 2;
      const scale = cw / fw;
      displayX = px1 * scale;
      displayY = py1 * scale + offsetY;
      displayW = (px2 - px1) * scale;
      displayH = (py2 - py1) * scale;
    } else {
      const renderedWidth = ch * videoAspect;
      const offsetX = (cw - renderedWidth) / 2;
      const scale = ch / fh;
      displayX = px1 * scale + offsetX;
      displayY = py1 * scale;
      displayW = (px2 - px1) * scale;
      displayH = (py2 - py1) * scale;
    }
  }

  const leftPct = Math.max(0, Math.min(100, (displayX / cw) * 100));
  const topPct = Math.max(0, Math.min(100, (displayY / ch) * 100));
  const widthPct = Math.max(1, Math.min(100 - leftPct, (displayW / cw) * 100));
  const heightPct = Math.max(1, Math.min(100 - topPct, (displayH / ch) * 100));

  return [leftPct, topPct, widthPct, heightPct];
}

export const LiveMonitoringPage: React.FC = () => {
  const [cameras, setCameras] = useState<CameraFeed[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [zoneFilter, setZoneFilter] = useState<string>('All');
  const [gridMode, setGridMode] = useState<GridViewMode>('2x2');
  const [isLoading, setIsLoading] = useState(true);

  // Selected camera for expanded/modal view
  const [selectedCam, setSelectedCam] = useState<CameraFeed | null>(null);
  const [showAIOverlay, setShowAIOverlay] = useState(true);
  const [snapshotToast, setSnapshotToast] = useState<string | null>(null);

  // PTZ State
  const [ptzZoom, setPtzZoom] = useState(1);
  const [ptzPan, setPtzPan] = useState({ x: 0, y: 0 });

  const modalContainerRef = useRef<HTMLDivElement>(null);

  const loadData = async () => {
    try {
      const [cameraList, activeAlerts] = await Promise.all([
        cameraService.getCameras(),
        alertService.getAlerts({ status: 'ACTIVE' }).catch(() => []),
      ]);

      const alertsByCam = new Map<string, number>();
      activeAlerts.forEach((a: any) => {
        const code = (a.cameraCode || a.cameraId || '').toUpperCase();
        if (code) {
          alertsByCam.set(code, (alertsByCam.get(code) || 0) + 1);
        }
      });

      const enriched: CameraFeed[] = cameraList.map((cam) => {
        const alertCount = alertsByCam.get(cam.id.toUpperCase()) || alertsByCam.get((cam.code || '').toUpperCase()) || 0;
        const detections: DetectionBox[] = (cam as any).detections || [];

        return {
          ...cam,
          detections,
          hasAlert: alertCount > 0,
          alertText: alertCount > 0 ? `${alertCount} ALERT${alertCount > 1 ? 'S' : ''}` : undefined,
        } as CameraFeed & { hasAlert?: boolean; alertText?: string };
      });

      setCameras(enriched);

      // Ensure AI stream processing is started in AI service for active cameras
      enriched.forEach((cam) => {
        const st = (cam.status || '').toUpperCase();
        if (st === 'PROCESSING' || st === 'ONLINE') {
          cameraService.startCamera(cam.id).catch(() => {});
        }
      });
    } catch (err) {
      console.error('Error fetching cameras:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    // alert:triggered: debounced to max once per 10 s to avoid repeated DB fetches
    // on bursts of alerts. State is also patched inline by the alert:new handler.
    let alertDebounceTimer: ReturnType<typeof setTimeout> | null = null;
    const unsubAlert = socketService.subscribe('alert:triggered', () => {
      if (alertDebounceTimer) return; // debounce: skip if a fetch is already pending
      alertDebounceTimer = setTimeout(() => {
        loadData();
        alertDebounceTimer = null;
      }, 10_000);
    });

    // camera:health intentionally NOT calling loadData() here.
    // Camera status is handled directly by the camera:status socket handler below,
    // which patches React state inline without any DB round-trip.

    const unsubTelemetry = socketService.subscribe('camera:telemetry', (data: any) => {
      if (data && data.cameraId) {
        const fw = data.frameWidth || 1920;
        const fh = data.frameHeight || 1080;
        const formattedDetections = Array.isArray(data.detections)
          ? data.detections.map((d: any, idx: number) => {
              const isPerson = d.class === 'person';
              const confPct = typeof d.confidence === 'number' 
                ? Math.round(d.confidence > 1 ? d.confidence : d.confidence * 100) 
                : 0;
              const trackStr = d.trackId ? ` ID #${d.trackId}` : '';
              const label = isPerson 
                ? `PERSON ${confPct}%${trackStr}`
                : `${(d.class || 'OBJECT').toUpperCase()} ${confPct}%${trackStr}`;
              // Red border (#ef4444) for person, amber (#f59e0b) for objects
              const color = isPerson ? '#ef4444' : '#f59e0b';

              const rawBox: [number, number, number, number] = Array.isArray(d.bbox) && d.bbox.length === 4
                ? d.bbox
                : [0, 0, 0, 0];

              // Cover transform for grid cards (16:9 aspect ratio)
              const cardBbox = videoCoordinatesToDisplayCoordinates(rawBox, fw, fh, 16, 9, 'cover');
              // Contain transform for modal view (16:9 aspect ratio)
              const modalBbox = videoCoordinatesToDisplayCoordinates(rawBox, fw, fh, 16, 9, 'contain');

              return {
                id: String(d.trackId ?? `track-${idx}`),
                trackId: d.trackId,
                type: (isPerson ? 'person' : 'object') as 'person' | 'object' | 'threat',
                className: d.class,
                confidence: confPct,
                label,
                color,
                bbox: cardBbox,
                bboxModal: modalBbox,
                rawBbox: rawBox,
                frameWidth: fw,
                frameHeight: fh,
                timestamp: data.timestamp,
              };
            })
          : [];

        const receivedAt = Date.now();
        const targetId = String(data.cameraId).toUpperCase();

        setCameras(prevCameras =>
          prevCameras.map(cam => {
            const camId = (cam.id || '').toUpperCase();
            const camCode = (cam.code || '').toUpperCase();
            if (camId === targetId || camCode === targetId) {
              return {
                ...cam,
                crowdCount: typeof data.peopleCount === 'number' ? data.peopleCount : cam.crowdCount,
                peopleCount: typeof data.peopleCount === 'number' ? data.peopleCount : cam.peopleCount,
                fps: typeof data.fps === 'number' ? data.fps : cam.fps,
                detections: formattedDetections,
                lastTelemetryAt: data.timestamp,
                lastTelemetryLocalTime: receivedAt,
                processingLatency: data.processingLatency,
              };
            }
            return cam;
          })
        );

        setSelectedCam(prev => {
          if (!prev) return prev;
          const prevId = (prev.id || '').toUpperCase();
          const prevCode = (prev.code || '').toUpperCase();
          if (prevId !== targetId && prevCode !== targetId) return prev;
          return {
            ...prev,
            crowdCount: typeof data.peopleCount === 'number' ? data.peopleCount : prev.crowdCount,
            peopleCount: typeof data.peopleCount === 'number' ? data.peopleCount : prev.peopleCount,
            fps: typeof data.fps === 'number' ? data.fps : prev.fps,
            detections: formattedDetections,
            lastTelemetryAt: data.timestamp,
            lastTelemetryLocalTime: receivedAt,
            processingLatency: data.processingLatency,
          };
        });
      }
    });

    // Legacy system:health for backwards compat
    const unsubSystemHealth = socketService.subscribe('system:health', (data: any) => {
      if (data && data.type === 'telemetry_update' && data.camera) {
        setCameras(prevCameras =>
          prevCameras.map(cam =>
            (cam.id === data.camera || cam.code === data.camera)
              ? { ...cam, crowdCount: data.peopleCount, peopleCount: data.peopleCount }
              : cam
          )
        );
      }
    });

    // Camera status updates (PROCESSING, STOPPED, ONLINE, OFFLINE)
    const unsubStatus = socketService.subscribe('camera:status', (data: any) => {
      if (data && data.cameraId) {
        const newStatus = data.status;
        setCameras(prevCameras =>
          prevCameras.map(cam =>
            (cam.id === data.cameraId || cam.code === data.cameraId)
              ? { ...cam, status: newStatus }
              : cam
          )
        );
        if (selectedCam && (selectedCam.id === data.cameraId || selectedCam.code === data.cameraId)) {
          setSelectedCam(prev => prev ? { ...prev, status: newStatus } : prev);
        }
      }
    });

    // Prune stale detections if telemetry stops (>10 seconds of no telemetry received in browser)
    const pruneTimer = setInterval(() => {
      const now = Date.now();
      setCameras(prevCameras =>
        prevCameras.map(cam => {
          const last = (cam as any).lastTelemetryLocalTime || 0;
          if (last > 0 && now - last > 10000 && cam.detections && cam.detections.length > 0) {
            return { ...cam, detections: [] };
          }
          return cam;
        })
      );
    }, 3000);

    return () => {
      if (alertDebounceTimer) clearTimeout(alertDebounceTimer);
      unsubAlert();
      unsubTelemetry();
      unsubSystemHealth();
      unsubStatus();
      clearInterval(pruneTimer);
    };
  }, []);

  // Filter cameras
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

  const handlePTZPan = (dir: 'up' | 'down' | 'left' | 'right' | 'reset') => {
    if (dir === 'reset') {
      setPtzPan({ x: 0, y: 0 });
      setPtzZoom(1);
      return;
    }
    setPtzPan((prev) => ({
      x: dir === 'left' ? prev.x - 10 : dir === 'right' ? prev.x + 10 : prev.x,
      y: dir === 'up' ? prev.y - 10 : dir === 'down' ? prev.y + 10 : prev.y,
    }));
  };

  const handlePTZZoom = (type: 'in' | 'out') => {
    setPtzZoom((prev) => (type === 'in' ? Math.min(prev + 0.25, 2.5) : Math.max(prev - 0.25, 1)));
  };

  const handleSnapshot = (cameraName: string) => {
    setSnapshotToast(`Snapshot saved for ${cameraName}`);
    setTimeout(() => setSnapshotToast(null), 3000);
  };

  const handleStartStopProcessing = async (cameraId: string, currentStatus: string) => {
    try {
      const isActive = currentStatus === 'Processing' || currentStatus === 'PROCESSING';
      if (isActive) {
        await cameraService.stopCamera(cameraId);
      } else {
        await cameraService.startCamera(cameraId);
      }
      // State will update via camera:status Socket.IO event
    } catch (err) {
      console.error('Failed to start/stop camera processing:', err);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Toast Notification */}
      {snapshotToast && (
        <div className="fixed top-20 right-8 z-50 flex items-center gap-2 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-xl border border-slate-700 text-xs font-semibold animate-in fade-in slide-in-from-top-2">
          <Camera className="w-4 h-4 text-emerald-400" />
          <span>{snapshotToast}</span>
        </div>
      )}

      {/* Header & Filter Controls Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Live Surveillance Grid Matrix</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Multi-camera live surveillance grid with real-time AI overlays.
          </p>
        </div>

        {/* Filters and Layout controls matching mock design */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Box */}
          <div className="relative w-64">
            <input
              type="text"
              placeholder="Search cameras by name or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-3 pr-8 py-1.5 text-xs bg-white border border-slate-200 rounded-xl shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-700"
            />
            <Search className="w-4 h-4 text-slate-400 absolute right-2.5 top-2" />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-700 font-medium cursor-pointer"
          >
            <option value="All">All Statuses</option>
            <option value="Online">Online Only</option>
            <option value="Offline">Offline Only</option>
          </select>

          {/* Zone Filter */}
          <select
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-700 font-medium cursor-pointer"
          >
            <option value="All">All Zones</option>
            <option value="Platform">Platform</option>
            <option value="Concourse">Concourse</option>
            <option value="Entrance">Entrance</option>
          </select>

          {/* Grid Layout Switcher Icons */}
          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1 shadow-xs">
            <button
              type="button"
              onClick={() => setGridMode('2x2')}
              className={cn(
                'p-1.5 rounded-lg text-slate-600 hover:text-slate-900 transition-all cursor-pointer',
                gridMode === '2x2' ? 'bg-slate-100 text-blue-600' : ''
              )}
              title="2x2 Grid View"
            >
              <Grid2X2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setGridMode('3x3')}
              className={cn(
                'p-1.5 rounded-lg text-slate-600 hover:text-slate-900 transition-all cursor-pointer',
                gridMode === '3x3' ? 'bg-slate-100 text-blue-600' : ''
              )}
              title="3x3 Grid View"
            >
              <Grid3X3 className="w-4 h-4" />
            </button>
          </div>

          {/* Refresh Action */}
          <button
            type="button"
            onClick={loadData}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 text-slate-700 rounded-xl shadow-xs hover:bg-slate-50 transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>Sync</span>
          </button>
        </div>
      </div>

      {/* Surveillance Camera Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-64 bg-slate-100/80 animate-pulse rounded-2xl border border-slate-200" />
          ))}
        </div>
      ) : filteredCameras.length === 0 ? (
        <Card className="p-12 text-center bg-white border-slate-200">
          <AlertCircle className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <h3 className="text-sm font-semibold text-slate-800">No Cameras Found</h3>
          <p className="text-xs text-slate-500 mt-1">Try adjusting your filters or search keywords.</p>
        </Card>
      ) : (
        <div
          className={cn(
            'grid gap-4.5',
            gridMode === '2x2' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
          )}
        >
          {filteredCameras.map((camera) => (
            <div
              key={camera.id}
              className="group relative bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-200 flex flex-col"
            >
              {/* Card Video Header */}
              <div className="p-3.5 flex items-center justify-between border-b border-slate-100 bg-slate-50/50">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-900 bg-white border border-slate-200 px-2 py-0.5 rounded-lg shadow-2xs">
                    {camera.id}
                  </span>
                  <div>
                    <h3 className="text-xs font-bold text-slate-800 leading-tight">{camera.name}</h3>
                    <p className="text-[10px] text-slate-500">{camera.location}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border',
                      camera.status === 'PROCESSING' 
                        ? 'bg-blue-50 text-blue-700 border-blue-200'
                        : camera.status === 'Online' || camera.status === 'ONLINE'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : camera.status === 'STOPPED'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    )}
                  >
                    <span
                      className={cn(
                        'w-1.5 h-1.5 rounded-full',
                        camera.status === 'PROCESSING' ? 'bg-blue-500 animate-pulse' :
                        camera.status === 'Online' || camera.status === 'ONLINE' ? 'bg-emerald-500 animate-pulse' :
                        camera.status === 'STOPPED' ? 'bg-amber-500' : 'bg-rose-500'
                      )}
                    />
                    {camera.status}
                  </span>

                  {(camera as any).hasAlert && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 animate-bounce">
                      <AlertTriangle className="w-2.5 h-2.5" />
                      {(camera as any).alertText}
                    </span>
                  )}
                </div>
              </div>

              {/* Video Player Display Container */}
              <div className="relative bg-slate-950 aspect-video overflow-hidden flex items-center justify-center">
                <video
                  className="w-full h-full object-cover"
                  autoPlay
                  playsInline
                  muted
                  loop
                  src={camera.streamUrl}
                />

                {/* Top-Left Live Telemetry & Real Alert Banners */}
                <div className="absolute top-2 left-2 flex flex-col gap-1 z-10 pointer-events-none">
                  {/* Real Crowd Surge Warning Overlay */}
                  {(camera.peopleCount || 0) >= 12 && (
                    <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-rose-600/95 text-white text-[10px] font-extrabold shadow-lg animate-pulse border border-rose-400">
                      <AlertTriangle className="w-3.5 h-3.5 text-yellow-300" />
                      <span>[ RED ALERT ] CROWD SURGE (People: {camera.peopleCount} | Threshold: 12)</span>
                    </div>
                  )}

                  {/* Real Live People Counter Badge */}
                  <div className="flex items-center gap-1.5 bg-black/75 backdrop-blur-xs px-2.5 py-1 rounded-md text-[10px] font-mono font-bold text-emerald-400 border border-emerald-500/30">
                    <Users className="w-3 h-3 text-emerald-400" />
                    <span>PEOPLE DETECTED: {camera.peopleCount || 0}</span>
                  </div>
                </div>

                {/* Real AI Bounding Box Overlays */}
                {showAIOverlay &&
                  camera.detections?.map((box) => (
                    <div
                      key={box.id}
                      className="absolute border-2 rounded pointer-events-none transition-all duration-200"
                      style={{
                        left: `${box.bbox[0]}%`,
                        top: `${box.bbox[1]}%`,
                        width: `${box.bbox[2]}%`,
                        height: `${box.bbox[3]}%`,
                        borderColor: box.color,
                        backgroundColor: `${box.color}20`,
                      }}
                    >
                      <span
                        className="absolute -top-4.5 left-0 px-1 py-0.5 rounded text-[8px] font-mono font-bold text-white shadow-md uppercase whitespace-nowrap"
                        style={{ backgroundColor: box.color }}
                      >
                        {box.label}
                      </span>
                    </div>
                  ))}

                {/* Bottom Video Metadata HUD */}
                <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between pointer-events-none">
                  <div className="flex items-center gap-1 bg-black/70 backdrop-blur-xs px-2 py-0.5 rounded-md text-[10px] font-mono text-white/90">
                    <span>{camera.resolution || '1080p'}</span>
                    <span>•</span>
                    <span>{camera.fps || 30} FPS</span>
                  </div>

                  <div className="flex items-center gap-1.5 bg-black/70 backdrop-blur-xs px-2 py-0.5 rounded-md text-[10px] font-semibold text-white/90">
                    <Users className="w-3 h-3 text-blue-400" />
                    <span>{camera.peopleCount || 0} pax</span>
                  </div>
                </div>

                {/* Overlay Action Buttons */}
                <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => handleStartStopProcessing(camera.id, camera.status)}
                    className="p-1.5 rounded-lg bg-black/70 hover:bg-black/90 text-white backdrop-blur-xs transition-all cursor-pointer"
                    title={camera.status === 'PROCESSING' ? 'Stop AI Processing' : 'Start AI Processing'}
                  >
                    {camera.status === 'PROCESSING' ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSnapshot(camera.name)}
                    className="p-1.5 rounded-lg bg-black/70 hover:bg-black/90 text-white backdrop-blur-xs transition-all cursor-pointer"
                    title="Take Snapshot"
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCam(camera);
                      setPtzPan({ x: 0, y: 0 });
                      setPtzZoom(1);
                    }}
                    className="p-1.5 rounded-lg bg-black/70 hover:bg-black/90 text-white backdrop-blur-xs transition-all cursor-pointer"
                    title="Expand View / PTZ"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Bottom Card Footer */}
              <div className="p-3 bg-white flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100 mt-auto">
                <span className="flex items-center gap-1 font-medium">
                  <Layers className="w-3.5 h-3.5 text-slate-400" />
                  Zone: <strong className="text-slate-700">{camera.zone}</strong>
                </span>

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setSelectedCam(camera);
                    setPtzPan({ x: 0, y: 0 });
                    setPtzZoom(1);
                  }}
                  className="h-6 px-2 text-[11px] font-semibold text-blue-600 hover:text-blue-700 hover:bg-blue-50 cursor-pointer"
                >
                  Inspect Stream
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Expanded Modal View with PTZ Controls */}
      {selectedCam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in">
          <div
            ref={modalContainerRef}
            className="relative w-full max-w-4xl bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200 flex flex-col"
          >
            {/* Modal Header */}
            <div className="p-4 flex items-center justify-between border-b border-slate-100 bg-slate-50">
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm font-bold text-slate-900 bg-white border border-slate-200 px-2.5 py-1 rounded-xl shadow-2xs">
                  {selectedCam.id}
                </span>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">{selectedCam.name}</h2>
                  <p className="text-xs text-slate-500">{selectedCam.location} • {selectedCam.zone}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAIOverlay(!showAIOverlay)}
                  className={cn(
                    'px-2.5 py-1 text-xs font-semibold rounded-lg border transition-all cursor-pointer',
                    showAIOverlay
                      ? 'bg-blue-50 text-blue-700 border-blue-200'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  )}
                >
                  AI Overlay {showAIOverlay ? 'ON' : 'OFF'}
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedCam(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Stream Video & Bounding Boxes */}
            <div className="relative bg-slate-950 aspect-video overflow-hidden flex items-center justify-center">
              {/* Top-Left Live Telemetry Badge in Modal */}
              <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-20 pointer-events-none">
                {(selectedCam.peopleCount || 0) >= 12 && (
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600/95 text-white text-xs font-extrabold shadow-lg animate-pulse border border-rose-400">
                    <AlertTriangle className="w-4 h-4 text-yellow-300" />
                    <span>[ RED ALERT ] CROWD SURGE (People: {selectedCam.peopleCount} | Threshold: 12)</span>
                  </div>
                )}
                <div className="flex items-center gap-1.5 bg-black/80 backdrop-blur-xs px-3 py-1 rounded-lg text-xs font-mono font-bold text-emerald-400 border border-emerald-500/40 shadow-md">
                  <Users className="w-4 h-4 text-emerald-400" />
                  <span>PEOPLE DETECTED: {selectedCam.peopleCount || 0}</span>
                </div>
              </div>

              <div
                className="w-full h-full relative overflow-hidden flex items-center justify-center"
                style={{
                  transform: `scale(${ptzZoom}) translate(${ptzPan.x}px, ${ptzPan.y}px)`,
                  transition: 'transform 0.2s ease-out',
                }}
              >
                <video
                  className="w-full h-full object-contain bg-black"
                  autoPlay
                  playsInline
                  muted
                  loop
                  src={selectedCam.streamUrl}
                />

                {/* AI Overlays */}
                {showAIOverlay &&
                  selectedCam.detections?.map((box) => (
                    <div
                      key={box.id}
                      className="absolute border-2 rounded pointer-events-none transition-all duration-200"
                      style={{
                        left: `${(box.bboxModal || box.bbox)[0]}%`,
                        top: `${(box.bboxModal || box.bbox)[1]}%`,
                        width: `${(box.bboxModal || box.bbox)[2]}%`,
                        height: `${(box.bboxModal || box.bbox)[3]}%`,
                        borderColor: box.color,
                        backgroundColor: `${box.color}20`,
                      }}
                    >
                      <span
                        className="absolute -top-5 left-0 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold text-white shadow-md uppercase whitespace-nowrap"
                        style={{ backgroundColor: box.color }}
                      >
                        {box.label}
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            {/* Modal Footer Controls */}
            <div className="p-4 bg-slate-50 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100">
              {/* PTZ Controls */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700">PTZ:</span>
                <button
                  type="button"
                  onClick={() => handlePTZPan('left')}
                  className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handlePTZPan('up')}
                  className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handlePTZPan('down')}
                  className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handlePTZPan('right')}
                  className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handlePTZZoom('out')}
                  className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer ml-2"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handlePTZZoom('in')}
                  className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleSnapshot(selectedCam.name)}
                  className="bg-white text-xs font-semibold cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
                  Capture Frame
                </Button>
                <Button
                  size="sm"
                  onClick={() => setSelectedCam(null)}
                  className="bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
