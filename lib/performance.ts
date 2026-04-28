/**
 * Detect low-end devices based on hardware capabilities.
 * Returns true if CPU cores < 4 or device memory < 4GB.
 */
export function isLowEndDevice(): boolean {
  if (typeof navigator === 'undefined') return false;

  const cores = navigator.hardwareConcurrency || 4;
  if (cores < 4) return true;

  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (memory !== undefined && memory < 4) return true;

  return false;
}

/**
 * Detect battery save mode.
 * Returns true if battery saver is enabled or battery level is very low.
 */
export async function isBatterySaveMode(): Promise<boolean> {
  if (typeof navigator === 'undefined') return false;

  const nav = navigator as Navigator & {
    getBattery?: () => Promise<{
      level: number;
      charging: boolean;
      saveMode?: boolean;
    }>;
  };

  if (!nav.getBattery) return false;

  try {
    const battery = await nav.getBattery();
    // Some browsers expose a saveMode property
    if (battery.saveMode) return true;
    // Heuristic: low battery and not charging
    if (battery.level < 0.15 && !battery.charging) return true;
    return false;
  } catch {
    return false;
  }
}

