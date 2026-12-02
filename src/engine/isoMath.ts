export const TILE_W = 84;
export const TILE_H = 42;

export function gridToIso(gx: number, gy: number): { x: number; y: number } {
  return {
    x: (gx - gy) * (TILE_W / 2),
    y: (gx + gy) * (TILE_H / 2)
  };
}

export function isoToGrid(ix: number, iy: number): { gx: number; gy: number } {
  const gx = Math.floor(ix / TILE_W + iy / TILE_H);
  const gy = Math.floor(iy / TILE_H - ix / TILE_W);
  return { gx, gy };
}

/**
 * Isometric depth value based on front-most footprint corner (x + w, y + h)
 */
export function computeDepthZ(
  gx: number,
  gy: number,
  w = 1,
  h = 1,
  subLayer = 0
): number {
  return (gx + w + gy + h) * 100 + (gx - gy) * 0.05 + subLayer;
}

export function shadeColor(hex: number, factor: number): number {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 0xff) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 0xff) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 0xff) * factor)));
  return (r << 16) | (g << 8) | b;
}
