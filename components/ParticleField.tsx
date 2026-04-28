'use client';

import { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame, extend } from '@react-three/fiber';
import * as THREE from 'three';

// Extend Three.js classes to React Three Fiber
extend({ Points: THREE.Points });

interface ParticleFieldProps {
  scrollProgress: number;
  isLowEnd: boolean;
}

export default function ParticleField({ scrollProgress, isLowEnd }: ParticleFieldProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const rotationRef = useRef(0);

  const particleCount = isLowEnd ? 300 : 800;

  const [positions, setPositions] = useState<Float32Array | null>(null);
  const [colors, setColors] = useState<Float32Array | null>(null);

  useEffect(() => {
    const pos = new Float32Array(particleCount * 3);
    const col = new Float32Array(particleCount * 3);
    const radius = 4;

    // Use a seeded random function for consistency
    let seed = 12345;
    const random = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };

    for (let i = 0; i < particleCount; i++) {
      const theta = random() * Math.PI * 2;
      const phi = Math.acos(2 * random() - 1);
      const r = Math.cbrt(random()) * radius;

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);

      // Glowing colors: mix of cyan, white, and soft blue
      const colorChoice = random();
      if (colorChoice < 0.4) {
        col[i * 3] = 0.8;
        col[i * 3 + 1] = 0.95;
        col[i * 3 + 2] = 1.0;
      } else if (colorChoice < 0.7) {
        col[i * 3] = 0.4;
        col[i * 3 + 1] = 0.8;
        col[i * 3 + 2] = 1.0;
      } else {
        col[i * 3] = 1.0;
        col[i * 3 + 1] = 1.0;
        col[i * 3 + 2] = 1.0;
      }
    }

    setPositions(pos);
    setColors(col);
  }, [particleCount]);

  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSpeed: { value: 0.5 },
        uPixelRatio: { value: 1 },
      },
      vertexShader: `
        uniform float uTime;
        uniform float uSpeed;
        uniform float uPixelRatio;
        attribute vec3 color;
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          vColor = color;
          vec3 pos = position;
          
          float drift = uTime * uSpeed * 0.3;
          pos.y += sin(pos.x * 2.0 + drift) * 0.1;
          pos.x += cos(pos.y * 2.0 + drift) * 0.1;
          
          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          
          float size = 4.0 * uPixelRatio;
          gl_PointSize = size * (1.0 / -mvPosition.z);
          
          vAlpha = smoothstep(8.0, 2.0, -mvPosition.z);
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          
          float glow = 1.0 - (dist * 2.0);
          glow = pow(glow, 1.5);
          
          gl_FragColor = vec4(vColor, glow * vAlpha * 0.8);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      shaderMaterial.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2);
    }
  }, [shaderMaterial]);

  useFrame((state) => {
    if (!pointsRef.current) return;

    const speed = 0.5 + scrollProgress * 2.0;
    shaderMaterial.uniforms.uTime.value = state.clock.elapsedTime;
    shaderMaterial.uniforms.uSpeed.value = speed;

    rotationRef.current += 0.001 * speed;
    pointsRef.current.rotation.y = rotationRef.current;
  });

  // Create geometry with attributes - moved before conditional returns
  const geometry = useMemo(() => {
    if (!positions || !colors) return null;
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geom;
  }, [positions, colors]);

  // Create points object - moved before conditional returns
  const pointsObject = useMemo(() => {
    if (!geometry) return null;
    return new THREE.Points(geometry, shaderMaterial);
  }, [geometry, shaderMaterial]);

  // Don't render until particle data is ready
  if (!positions || !colors || !geometry || !pointsObject) {
    return null;
  }

  return (
    // @ts-ignore - React Three Fiber JSX types not recognized
    <primitive object={pointsObject} ref={pointsRef} />
  );
}

