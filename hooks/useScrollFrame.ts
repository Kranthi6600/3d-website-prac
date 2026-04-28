'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface UseScrollFrameOptions {
  containerRef: React.RefObject<HTMLDivElement | null>;
  onFrameChange: (frame: number, progress: number) => void;
  performanceMode: {
    isLowEnd: boolean;
    batterySave: boolean;
    targetFps: number;
  };
}

export function useScrollFrame({
  containerRef,
  onFrameChange,
  performanceMode,
}: UseScrollFrameOptions) {
  const frameRef = useRef(1);
  const currentDisplayedFrame = useRef(1);
  const lastTimeRef = useRef(0);
  const frameInterval = 1000 / performanceMode.targetFps;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const trigger = ScrollTrigger.create({
      trigger: container,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1.2,
      onUpdate: (self) => {
        const progress = Math.max(0, Math.min(1, self.progress));
        const frameIndex = Math.floor(progress * 191) + 1;
        frameRef.current = Math.max(1, Math.min(192, frameIndex));
      },
    });

    return () => {
      trigger.kill();
    };
  }, [containerRef]);

  useEffect(() => {
    let rafId: number;

    const animate = (time: number) => {
      rafId = requestAnimationFrame(animate);

      // FPS limiting for low-end/battery save
      if (performanceMode.targetFps < 60) {
        const elapsed = time - lastTimeRef.current;
        if (elapsed < frameInterval) return;
        lastTimeRef.current = time - (elapsed % frameInterval);
      }

      const target = frameRef.current;
      const current = currentDisplayedFrame.current;
      const diff = target - current;

      if (diff === 0) return;

      // Smooth interpolation for large scroll deltas
      if (Math.abs(diff) > 3) {
        const step = Math.sign(diff) * Math.ceil(Math.abs(diff) * 0.25);
        currentDisplayedFrame.current = current + step;
      } else {
        currentDisplayedFrame.current = target;
      }

      const frame = currentDisplayedFrame.current;
      const progress = (frame - 1) / 191;
      onFrameChange(frame, progress);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [onFrameChange, performanceMode.targetFps, frameInterval]);
}

