import React, { useEffect, useState } from 'react';

interface LoadingScreenProps {
  message?: string;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  message = 'Connecting to RPF Surveillance Matrix...',
}) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // 2-second progress timer animation from 0% to 100%
    const duration = 2000;
    const intervalMs = 20;
    const increment = 100 / (duration / intervalMs);

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          return 100;
        }
        return Math.min(prev + increment, 100);
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#F8FAFC] text-slate-900 font-sans overflow-hidden select-none">
      {/* Background Radial Glow (Light Mode Blue Soft Glow) */}
      <div className="absolute w-[700px] h-[700px] bg-blue-500/10 rounded-full blur-3xl pointer-events-none animate-pulse" />

      {/* CCTV Viewfinder / Grid Corner Overlays (Light SaaS Style) */}
      <div className="absolute inset-8 border border-slate-200 pointer-events-none rounded-2xl flex flex-col justify-between p-6 shadow-xs">
        <div className="flex justify-between items-start">
          <div className="w-8 h-8 border-t-2 border-l-2 border-blue-600 rounded-tl-lg" />
          <div className="flex items-center gap-2 bg-white/90 backdrop-blur-md px-3.5 py-1 rounded-full border border-slate-200 shadow-xs text-[11px] font-mono">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            <span className="text-rose-600 font-bold">REC</span>
            <span className="text-slate-300">|</span>
            <span className="text-slate-700 font-semibold">CAM-01 LIVE</span>
          </div>
          <div className="w-8 h-8 border-t-2 border-r-2 border-blue-600 rounded-tr-lg" />
        </div>

        <div className="flex justify-between items-end">
          <div className="w-8 h-8 border-b-2 border-l-2 border-blue-600 rounded-bl-lg" />
          <div className="text-[10px] font-mono text-slate-400 font-medium tracking-wider">
            SYSTEM_STATUS: LOADING_MODEL_WEIGHTS (YOLOv8 ByteTrack)
          </div>
          <div className="w-8 h-8 border-b-2 border-r-2 border-blue-600 rounded-br-lg" />
        </div>
      </div>

      {/* Main Center Levitating Animation Container */}
      <div className="relative flex flex-col items-center justify-center space-y-8 z-10">
        
        {/* LEVITATING TRAIN + CAMERA SCANNING MODULE */}
        <div className="relative flex flex-col items-center">
          
          {/* Scanning Beam Cone Effect */}
          <div className="absolute top-24 w-80 h-32 bg-gradient-to-b from-blue-500/15 via-blue-500/5 to-transparent blur-md clip-cone pointer-events-none animate-pulse" />

          {/* Levitating Object (Express Train Icon with Camera Lens & Bounding Overlay) */}
          <div className="relative z-10 animate-[bounce_2.5s_infinite_ease-in-out]">
            <div className="relative p-6 flex items-center justify-center group">
              
              {/* Speed / Motion Lines behind Train */}
              <div className="absolute -left-12 top-1/2 -translate-y-1/2 flex flex-col space-y-1.5 opacity-80">
                <div className="w-10 h-0.5 bg-gradient-to-r from-transparent to-blue-500 animate-pulse" />
                <div className="w-14 h-0.5 bg-gradient-to-r from-transparent to-blue-600 animate-pulse delay-75" />
                <div className="w-8 h-0.5 bg-gradient-to-r from-transparent to-blue-500 animate-pulse delay-150" />
              </div>

              {/* Custom SVG: Sleek Aerodynamic Bullet Train with Integrated Camera Lens */}
              <svg
                width="140"
                height="60"
                viewBox="0 0 140 60"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="drop-shadow-[0_4px_10px_rgba(37,99,235,0.25)]"
              >
                {/* Speed Trail Lines */}
                <line x1="0" y1="12" x2="30" y2="12" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
                <line x1="10" y1="20" x2="45" y2="20" stroke="#3B82F6" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
                <line x1="0" y1="52" x2="60" y2="52" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />

                {/* Train Sleek Aerodynamic Body Outer Outline */}
                <path
                  d="M15 48 C15 48 15 28 35 28 H95 C115 28 135 38 135 48 H15 Z"
                  stroke="#1E293B"
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                  fill="url(#trainGradLight)"
                />

                {/* Train Cockpit Windshield */}
                <path
                  d="M102 33 C112 33 124 40 126 44 H98 V33 H102 Z"
                  fill="#3B82F6"
                  stroke="#1E293B"
                  strokeWidth="1.5"
                />

                {/* Train Side Windows */}
                <rect x="42" y="34" width="10" height="8" rx="2" fill="#60A5FA" stroke="#1E293B" strokeWidth="1" />
                <rect x="58" y="34" width="10" height="8" rx="2" fill="#60A5FA" stroke="#1E293B" strokeWidth="1" />

                {/* Integrated CCTV Camera Lens Aperture at Front */}
                <circle cx="124" cy="44" r="3.5" fill="#EF4444" className="animate-ping" />
                <circle cx="124" cy="44" r="2.5" fill="#DC2626" />

                <defs>
                  <linearGradient id="trainGradLight" x1="15" y1="28" x2="135" y2="48" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#F1F5F9" />
                    <stop offset="1" stopColor="#DBEAFE" />
                  </linearGradient>
                </defs>
              </svg>

            </div>
          </div>

          {/* Levitating Shadow Below */}
          <div className="w-44 h-3 bg-gradient-to-r from-transparent via-blue-400/30 to-transparent rounded-full blur-md mt-6 animate-pulse" />
        </div>

        {/* Branding & Status Info */}
        <div className="flex flex-col items-center space-y-2 text-center">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-ping" />
            <h2 className="text-xl font-bold tracking-widest text-slate-900 font-mono uppercase">
              Sentinel<span className="text-blue-600">AI</span> SURVEILLANCE
            </h2>
          </div>
          <p className="text-xs font-mono text-slate-500 max-w-sm">{message}</p>
        </div>

        {/* 0-100% PROGRESS BAR & PERCENTAGE DISPLAYER */}
        <div className="w-72 flex flex-col items-center space-y-2">
          <div className="w-full flex items-center justify-between text-xs font-mono">
            <span className="text-slate-500 font-semibold">LOADING...</span>
            <span className="text-blue-600 font-bold">{Math.round(progress)}%</span>
          </div>

          <div className="w-full h-2 bg-slate-200/80 border border-slate-300 rounded-full overflow-hidden p-0.5 shadow-inner">
            <div
              className="h-full bg-gradient-to-r from-blue-500 via-sky-400 to-blue-600 rounded-full transition-all duration-75 ease-out shadow-[0_0_10px_rgba(37,99,235,0.4)]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
