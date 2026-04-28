'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

interface BatchStatus {
  batch1: boolean;
  batch2: boolean;
  batch3: boolean;
  batch4: boolean;
  loaded: number;
  total: number;
}

const MAX_CONCURRENT = 12;
const TOTAL_FRAMES = 192;

function getFrameUrl(index: number): string {
  return `/frames/${index.toString().padStart(5, '0')}.png`;
}

function loadImage(url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => reject(new Error(`Failed to load ${url}`));
    img.src = url;
  });
}

async function loadBatch(
  start: number,
  end: number,
  onProgress: () => void,
  signal?: AbortSignal
): Promise<void> {
  const urls: string[] = [];
  for (let i = start; i <= end; i++) {
    urls.push(getFrameUrl(i));
  }

  const queue = [...urls];
  const inFlight = new Set<Promise<void>>();

  return new Promise((resolve, reject) => {
    function next() {
      if (signal?.aborted) {
        reject(new Error('Aborted'));
        return;
      }

      if (queue.length === 0 && inFlight.size === 0) {
        resolve();
        return;
      }

      while (queue.length > 0 && inFlight.size < MAX_CONCURRENT) {
        const url = queue.shift()!;
        const promise = loadImage(url)
          .then(() => {
            onProgress();
            inFlight.delete(promise);
            next();
          })
          .catch(() => {
            // Silently skip failed frames; they'll be retried on demand
            inFlight.delete(promise);
            next();
          });
        inFlight.add(promise);
      }
    }

    next();
  });
}

function requestIdleCallbackPolyfill(callback: () => void): number {
  if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
    return (window as Window & typeof globalThis).requestIdleCallback(callback, { timeout: 2000 });
  }
  return (window as Window & typeof globalThis).setTimeout(callback, 100);
}

export function useFramePreloader(scrollProgress: number) {
  const [batchStatus, setBatchStatus] = useState<BatchStatus>({
    batch1: false,
    batch2: false,
    batch3: false,
    batch4: false,
    loaded: 0,
    total: TOTAL_FRAMES,
  });

  const abortRef = useRef<AbortController | null>(null);
  const batch3Triggered = useRef(false);
  const batch4Triggered = useRef(false);

  const updateProgress = useCallback(() => {
    setBatchStatus((prev) => ({
      ...prev,
      loaded: prev.loaded + 1,
    }));
  }, []);

  // Batch 1: Load immediately (frames 1-48)
  useEffect(() => {
    abortRef.current = new AbortController();
    const signal = abortRef.current.signal;

    loadBatch(1, 48, updateProgress, signal)
      .then(() => {
        setBatchStatus((prev) => ({ ...prev, batch1: true }));
      })
      .catch(() => {
        // Ignore abort errors
      });

    return () => {
      abortRef.current?.abort();
    };
  }, [updateProgress]);

  // Batch 2: Load after first render completes (frames 49-96)
  useEffect(() => {
    const id = requestIdleCallbackPolyfill(() => {
      loadBatch(49, 96, updateProgress)
        .then(() => {
          setBatchStatus((prev) => ({ ...prev, batch2: true }));
        })
        .catch(() => {});
    });

    return () => {
      if (typeof window !== 'undefined' && 'cancelIdleCallback' in window) {
        window.cancelIdleCallback(id);
      } else {
        clearTimeout(id);
      }
    };
  }, [updateProgress]);

  // Batch 3: Load when scroll > 20% (frames 97-144)
  useEffect(() => {
    if (scrollProgress > 0.2 && !batch3Triggered.current) {
      batch3Triggered.current = true;
      const id = requestIdleCallbackPolyfill(() => {
        loadBatch(97, 144, updateProgress)
          .then(() => {
            setBatchStatus((prev) => ({ ...prev, batch3: true }));
          })
          .catch(() => {});
      });

      return () => {
        if (typeof window !== 'undefined' && 'cancelIdleCallback' in window) {
          window.cancelIdleCallback(id);
        } else {
          clearTimeout(id);
        }
      };
    }
  }, [scrollProgress, updateProgress]);

  // Batch 4: Load when scroll > 50% (frames 145-192)
  useEffect(() => {
    if (scrollProgress > 0.5 && !batch4Triggered.current) {
      batch4Triggered.current = true;
      const id = requestIdleCallbackPolyfill(() => {
        loadBatch(145, 192, updateProgress)
          .then(() => {
            setBatchStatus((prev) => ({ ...prev, batch4: true }));
          })
          .catch(() => {});
      });

      return () => {
        if (typeof window !== 'undefined' && 'cancelIdleCallback' in window) {
          window.cancelIdleCallback(id);
        } else {
          clearTimeout(id);
        }
      };
    }
  }, [scrollProgress, updateProgress]);

  const isLoading = !batchStatus.batch1;

  return { isLoading, batchStatus };
}

