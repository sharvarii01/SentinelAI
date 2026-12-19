import React, { useState } from 'react';
import {
  Maximize2,
  Volume2,
  VolumeX,
  Scan,
  Users,
  AlertCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { LiveCamera } from '../../types/dashboard.types';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface CameraCardProps {
  camera: LiveCamera;
  className?: string;
  onExpand?: (camera: LiveCamera) => void;
}

const cameraThumbnails: Record<string, string> = {
  'CAM-01': 'https://images.unsplash.com/photo-1541427468627-a89a96e5ca1d?w=600&auto=format&fit=crop&q=80',
  'CAM-04': 'https://images.unsplash.com/photo-1515165562839-978bbcf18277?w=600&auto=format&fit=crop&q=80',
  'CAM-07': 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=600&auto=format&fit=crop&q=80',
  'CAM-08': 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=600&auto=format&fit=crop&q=80',
  'CAM-12': 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=600&auto=format&fit=crop&q=80',
};

export const CameraCard: React.FC<CameraCardProps> = ({
  camera,
  className,
  onExpand,
}) => {
  const [isMuted, setIsMuted] = useState(true);
  const [imgError, setImgError] = useState(false);

  const thumbnailSrc = cameraThumbnails[camera.code] || cameraThumbnails['CAM-01'];

  return (
    <Card
      className={cn(
        'p-3.5 bg-white border-slate-200 shadow-2xs hover:border-slate-300 hover:shadow-sm transition-all duration-200 flex flex-col group',
        className
      )}
    >
      {/* Stream Viewport Frame */}
      <div className="relative aspect-[16/10] rounded-xl bg-slate-900 overflow-hidden flex items-center justify-center select-none">
        {!imgError ? (
          <img
            src={thumbnailSrc}
            alt={camera.name}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover brightness-95 group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800 text-slate-400">
            <span className="text-xs font-mono font-bold tracking-wider">{camera.code}</span>
            <span className="text-[10px] text-slate-500">{camera.name}</span>
          </div>
        )}

        {/* Top-Left Code & FPS Badge */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 z-10">
          <Badge
            variant="secondary"
            size="sm"
            className="bg-slate-900/90 text-white border-white/10 font-mono text-[10px] px-2 py-0.5"
          >
            {camera.code}
          </Badge>
          <Badge
            variant="outline"
            size="sm"
            className="bg-slate-900/90 text-slate-300 border-white/10 font-mono text-[10px] px-1.5 py-0.5"
          >
            {camera.fps} FPS
          </Badge>
        </div>

        {/* Top-Right AI Detection Overlay Tag */}
        {camera.peopleCount > 0 && (
          <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1 bg-blue-600/95 text-white px-2 py-0.5 rounded-lg text-[10px] font-mono font-semibold shadow-xs">
            <Scan className="w-3 h-3" />
            <span>{camera.peopleCount} PAX</span>
          </div>
        )}

        {/* Bottom-Left Active Alert Highlight */}
        {camera.activeAlertsCount > 0 && (
          <div className="absolute bottom-2.5 left-2.5 z-10 flex items-center gap-1 bg-red-600 text-white px-2 py-0.5 rounded-lg text-[10px] font-bold shadow-xs animate-pulse">
            <AlertCircle className="w-3 h-3" />
            <span>{camera.activeAlertsCount} ALERT</span>
          </div>
        )}

        {/* Bottom-Right Live Status Pill */}
        <div className="absolute bottom-2.5 right-2.5 z-10 flex items-center gap-1.5 bg-emerald-500 text-white px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide shadow-xs">
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
          <span>LIVE</span>
        </div>

        {/* Hover Controls Bar */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => setIsMuted(!isMuted)}
            className="h-8 w-8 rounded-xl bg-slate-900/90 text-white border-white/20 hover:bg-slate-800 cursor-pointer shadow-lg"
            title={isMuted ? 'Unmute Stream' : 'Mute Stream'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => onExpand?.(camera)}
            className="h-8 w-8 rounded-xl bg-slate-900/90 text-white border-white/20 hover:bg-slate-800 cursor-pointer shadow-lg"
            title="Expand Channel"
          >
            <Maximize2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Camera Metadata Footer */}
      <div className="pt-3 px-1 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h4 className="font-bold text-slate-900 truncate text-[13px]">
            {camera.name}
          </h4>
          <p className="text-xs text-slate-500 truncate mt-0.5">
            {camera.location}
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-slate-600 font-mono text-xs bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-lg shrink-0">
          <Users className="w-3.5 h-3.5 text-blue-600" />
          <span className="font-semibold text-slate-900">{camera.peopleCount}</span>
        </div>
      </div>
    </Card>
  );
};
