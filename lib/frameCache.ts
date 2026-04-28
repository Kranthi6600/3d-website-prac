import * as THREE from 'three';

const MAX_CACHE_SIZE = 3;
const cache = new Map<string, THREE.Texture>();
const accessOrder: string[] = [];

/**
 * Get a cached texture by URL.
 * Updates access order for LRU eviction.
 */
export function getCachedTexture(url: string): THREE.Texture | undefined {
  const texture = cache.get(url);
  if (texture) {
    // Move to most recently used
    const idx = accessOrder.indexOf(url);
    if (idx !== -1) {
      accessOrder.splice(idx, 1);
    }
    accessOrder.push(url);
  }
  return texture;
}

/**
 * Store a texture in the cache.
 * Evicts least-recently-used if cache exceeds MAX_CACHE_SIZE.
 */
export function cacheTexture(url: string, texture: THREE.Texture): void {
  if (cache.has(url)) {
    // Update existing
    const idx = accessOrder.indexOf(url);
    if (idx !== -1) accessOrder.splice(idx, 1);
  } else if (cache.size >= MAX_CACHE_SIZE) {
    // Evict LRU
    const lru = accessOrder.shift();
    if (lru) {
      const old = cache.get(lru);
      if (old) {
        old.dispose();
      }
      cache.delete(lru);
    }
  }

  cache.set(url, texture);
  accessOrder.push(url);
}

/**
 * Clear all cached textures and free GPU memory.
 */
export function clearFrameCache(): void {
  for (const texture of cache.values()) {
    texture.dispose();
  }
  cache.clear();
  accessOrder.length = 0;
}

