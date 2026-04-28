'use client';

import { useState, useEffect } from 'react';

interface LoadingIndicatorProps {
  isLoading: boolean;
  batchStatus: {
    batch1: boolean;
    batch2: boolean;
    batch3: boolean;
    batch4: boolean;
    loaded: number;
    total: number;
  };
}

export default function LoadingIndicator({ isLoading, batchStatus }: LoadingIndicatorProps) {
  const [shouldRender, setShouldRender] = useState(isLoading);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    if (isLoading) {
      setShouldRender(true);
      setIsFading(false);
    } else {
      setIsFading(true);
      const timer = setTimeout(() => setShouldRender(false), 600);
      return () => clearTimeout(timer);
    }
  }, [isLoading]);

  if (!shouldRender) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black transition-opacity duration-[600ms] ease-in-out ${
        isFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center gap-6">
        {/* Spinner */}
        <div className="w-12 h-12 border-2 border-white/20 border-t-cyan-400 rounded-full animate-spin" />

        <div className="text-center">
          <p className="text-white/80 text-sm tracking-widest mb-2">LOADING EXPERIENCE</p>
          <p className="font-mono text-cyan-400 text-lg">
            {batchStatus.loaded} / {batchStatus.total}
          </p>
        </div>

        {/* Batch progress bars */}
        <div className="w-64 space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs text-white/40 w-16">Frames 1-48</span>
            <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  batchStatus.batch1 ? 'bg-cyan-400 w-full' : 'bg-cyan-400/50 w-1/2'
                }`}
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-white/40 w-16">Frames 49-96</span>
            <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  batchStatus.batch2 ? 'bg-cyan-400 w-full' : batchStatus.batch1 ? 'bg-cyan-400/30 w-1/4' : 'w-0'
                }`}
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-white/40 w-16">Frames 97-144</span>
            <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  batchStatus.batch3 ? 'bg-cyan-400 w-full' : batchStatus.batch2 ? 'bg-cyan-400/30 w-1/4' : 'w-0'
                }`}
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-white/40 w-16">Frames 145-192</span>
            <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  batchStatus.batch4 ? 'bg-cyan-400 w-full' : batchStatus.batch3 ? 'bg-cyan-400/30 w-1/4' : 'w-0'
                }`}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

