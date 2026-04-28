'use client';

import { useRef, useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { getCachedTexture, cacheTexture } from '@/lib/frameCache';

interface FramePlaneProps {
  currentFrame: number;
  scrollProgress: number;
  isLowEnd: boolean;
}

export default function FramePlane({ currentFrame, scrollProgress, isLowEnd }: FramePlaneProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);
  const { gl } = useThree();
  const timeRef = useRef(0);
  const prevFrameRef = useRef(1);
  const targetRotationRef = useRef(-0.26);

  const geometry = useMemo(() => new THREE.PlaneGeometry(3.2, 1.8), []);

  const textureLoader = useMemo(() => new THREE.TextureLoader(), []);

  useEffect(() => {
    const frameNum = currentFrame;
    const padded = frameNum.toString().padStart(5, '0');
    const url = `/frames/${padded}.png`;

    const cached = getCachedTexture(url);
    if (cached) {
      if (materialRef.current) {
        materialRef.current.map = cached;
        materialRef.current.needsUpdate = true;
      }
      prevFrameRef.current = frameNum;
      return;
    }

    textureLoader.load(
      url,
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.needsUpdate = true;

        cacheTexture(url, texture);

        if (materialRef.current) {
          materialRef.current.map = texture;
          materialRef.current.needsUpdate = true;
        }
        prevFrameRef.current = frameNum;
      },
      undefined,
      (err) => {
        if (process.env.NODE_ENV !== 'production') {
          // eslint-disable-next-line no-console
          console.warn(`Failed to load frame ${frameNum}, keeping previous frame`);
        }
      }
    );
  }, [currentFrame, textureLoader]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    timeRef.current += delta;

    // Floating animation
    const floatY = Math.sin(timeRef.current * 0.5) * 0.05;
    meshRef.current.position.y = floatY;

    // Smooth rotation based on scroll
    const targetRotation = -0.26 + scrollProgress * 0.52;
    targetRotationRef.current += (targetRotation - targetRotationRef.current) * 0.1;
    meshRef.current.rotation.y = targetRotationRef.current;
  });

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshStandardMaterial
        ref={materialRef}
        attach="material"
        side={THREE.DoubleSide}
        roughness={0.4}
        metalness={0.1}
      />
    </mesh>
  );
}

