'use client';

import FramePlane from './FramePlane';
import ParticleField from './ParticleField';

interface SceneProps {
  currentFrame: number;
  scrollProgress: number;
  performance: {
    isLowEnd: boolean;
    batterySave: boolean;
    targetFps: number;
  };
}

export default function Scene({ currentFrame, scrollProgress, performance }: SceneProps) {
  return (
    <>
      <FramePlane
        currentFrame={currentFrame}
        scrollProgress={scrollProgress}
        isLowEnd={performance.isLowEnd}
      />
      <ParticleField
        scrollProgress={scrollProgress}
        isLowEnd={performance.isLowEnd}
      />
    </>
  );
}

