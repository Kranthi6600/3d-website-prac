'use client';

import { useState, useEffect } from 'react';
import { isLowEndDevice, isBatterySaveMode } from '@/lib/performance';

interface PerformanceMode {
  isLowEnd: boolean;
  batterySave: boolean;
  targetFps: number;
}

export function usePerformanceMode(): PerformanceMode {
  const [mode, setMode] = useState<PerformanceMode>({
    isLowEnd: false,
    batterySave: false,
    targetFps: 60,
  });

  useEffect(() => {
    async function detect() {
      const lowEnd = isLowEndDevice();
      const battery = await isBatterySaveMode();
      const shouldReduce = lowEnd || battery;

      setMode({
        isLowEnd: lowEnd,
        batterySave: battery,
        targetFps: shouldReduce ? 12 : 60,
      });
    }

    detect();

    // Re-check on visibility change (battery state may have changed)
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        detect();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return mode;
}

