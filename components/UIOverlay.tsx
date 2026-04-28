'use client';

import { useMemo } from 'react';

interface UIOverlayProps {
  currentFrame: number;
  totalFrames: number;
  scrollProgress: number;
}

export default function UIOverlay({ currentFrame, totalFrames, scrollProgress }: UIOverlayProps) {
  const subtitle = useMemo(() => {
    const p = scrollProgress * 100;
    if (p <= 12) return 'TIMELESS';
    if (p <= 25) return 'DECAY';
    if (p <= 50) return 'FRACTURE';
    if (p <= 75) return 'DRIFT';
    return 'REBIRTH';
  }, [scrollProgress]);

  const markers = [
    { position: 25, label: 'DECAY' },
    { position: 50, label: 'FRACTURE' },
    { position: 75, label: 'DRIFT' },
  ];

  const titleOpacity = useMemo(() => {
    const p = scrollProgress;
    if (p < 0.1) return p / 0.1;
    if (p > 0.8) return 1 - (p - 0.8) / 0.1;
    return 1;
  }, [scrollProgress]);

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {/* Progress bar */}
      <div className="fixed top-0 left-0 w-full h-[3px] z-[60]">
        <div
          className="h-full progress-gradient transition-all duration-75 ease-out"
          style={{ width: `${scrollProgress * 100}%` }}
        />
      </div>

      {/* Title */}
      <h1
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-4xl md:text-6xl lg:text-7xl font-bold tracking-[0.2em] text-white whitespace-nowrap transition-opacity duration-75"
        style={{ opacity: titleOpacity }}
      >
        CHRONO-SCULPTURE
      </h1>

      {/* Subtitle */}
      <div className="fixed top-[calc(50%+3rem)] left-1/2 -translate-x-1/2">
        <p className="text-lg md:text-xl tracking-[0.3em] text-cyan-300 font-light">
          {subtitle}
        </p>
      </div>

      {/* Frame counter */}
      <div className="fixed bottom-6 left-6 glass rounded px-3 py-1.5">
        <span className="font-mono text-sm text-white">
          {currentFrame.toString().padStart(3, '0')} / {totalFrames.toString().padStart(3, '0')}
        </span>
      </div>

      {/* Section markers */}
      <div className="fixed right-4 top-1/2 -translate-y-1/2 flex flex-col gap-6">
        {markers.map((marker) => {
          const isActive = scrollProgress * 100 >= marker.position;
          return (
            <div key={marker.position} className="group relative flex items-center pointer-events-auto cursor-pointer">
              <div
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  isActive ? 'marker-active scale-125' : 'bg-white/30'
                }`}
              />
              <span className="absolute right-4 text-xs tracking-widest text-white/70 opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
                {marker.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

