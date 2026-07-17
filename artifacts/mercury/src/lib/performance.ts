export function isLowEndDevice(): boolean {
  if (typeof window === "undefined") return false;
  
  // Check if mobile screen size
  const isMobile = window.innerWidth < 768;
  
  // Check hardware concurrency (CPU cores <= 4 usually means budget/mobile device)
  const lowCores = typeof navigator !== "undefined" && navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4;
  
  // Check device memory if available (RAM <= 4GB)
  const lowRAM = typeof navigator !== "undefined" && (navigator as any).deviceMemory && (navigator as any).deviceMemory <= 4;
  
  // Check prefers-reduced-motion
  const prefersReduced = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return isMobile || Boolean(lowCores) || Boolean(lowRAM) || Boolean(prefersReduced);
}

export function getOptimalDpr(): [number, number] {
  if (typeof window === "undefined") return [1, 1.5];
  if (isLowEndDevice() || window.innerWidth < 768) {
    return [1, 1.15]; // Cap mobile/low-end at 1.15x max pixel ratio for buttery smooth 60 FPS
  }
  return [1, 1.5]; // Cap desktop at 1.5x max
}

export function getParticleScale(baseCount: number): number {
  if (typeof window === "undefined") return baseCount;
  if (isLowEndDevice() || window.innerWidth < 768) {
    return Math.max(15, Math.floor(baseCount * 0.28)); // Cut particle count by ~72% on mobile/low-end
  }
  return baseCount;
}
