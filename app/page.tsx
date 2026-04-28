'use client';

import { useEffect, useRef, useState, Suspense, lazy } from 'react';
import nextDynamic from 'next/dynamic';
import Lenis from '@studio-freight/lenis';
import ClientOnly from '@/components/ClientOnly';
import UIOverlay from '@/components/UIOverlay';
import LoadingIndicator from '@/components/LoadingIndicator';
import { useFramePreloader } from '@/hooks/useFramePreloader';
import { useScrollFrame } from '@/hooks/useScrollFrame';
import { usePerformanceMode } from '@/hooks/usePerformanceMode';

// Force dynamic rendering - no static prerender
export const dynamic = 'force-dynamic';

// Dynamically import Canvas with SSR disabled
const Canvas = nextDynamic(
  () => import('@react-three/fiber').then((mod) => mod.Canvas),
  { ssr: false }
);

const Scene = lazy(() => import('@/components/Scene'));

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [currentFrame, setCurrentFrame] = useState(1);
  const { isLoading, batchStatus } = useFramePreloader(scrollProgress);
  const performance = usePerformanceMode();

  useScrollFrame({
    containerRef,
    onFrameChange: (frame, progress) => {
      setCurrentFrame(frame);
      setScrollProgress(progress);
    },
    performanceMode: performance,
  });

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  return (
    <>
      <LoadingIndicator isLoading={isLoading} batchStatus={batchStatus} />
      <UIOverlay
        currentFrame={currentFrame}
        totalFrames={192}
        scrollProgress={scrollProgress}
      />
      <div
        ref={containerRef}
        style={{ height: '800vh', position: 'relative', zIndex: 1 }}
      >
        <ClientOnly fallback={<div style={{ background: '#0a0a0a', width: '100%', height: '100vh' }} />}>
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100%',
              height: '100vh',
              zIndex: 0,
            }}
          >
            <Canvas
              camera={{ position: [0, 0, 3.5], fov: 50 }}
              dpr={[1, performance.isLowEnd ? 1 : 2]}
              gl={{ antialias: !performance.isLowEnd, alpha: false }}
              style={{ background: '#0a0a0a' }}
            >
              {/* @ts-ignore - React Three Fiber JSX types not recognized */}
              <ambientLight intensity={0.2} />
              {/* @ts-ignore - React Three Fiber JSX types not recognized */}
              <pointLight color="#ffffff" intensity={1.0} position={[5, 5, 5]} />
              {/* @ts-ignore - React Three Fiber JSX types not recognized */}
              <pointLight color="#4488ff" intensity={0.5} position={[-3, 2, 4]} />
              {/* @ts-ignore - React Three Fiber JSX types not recognized */}
              <pointLight color="#ff8844" intensity={0.8} position={[0, 3, -5]} />
              {/* @ts-ignore - React Three Fiber JSX types not recognized */}
              <Suspense fallback={null}>
                <Scene
                  currentFrame={currentFrame}
                  scrollProgress={scrollProgress}
                  performance={performance}
                />
              </Suspense>
            </Canvas>
          </div>
        </ClientOnly>
      </div>
    </>
  );
}

