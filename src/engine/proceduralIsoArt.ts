import { Graphics } from 'pixi.js';
import { BUILDINGS_CATALOG, CROPS_CATALOG } from '../core/catalog';
import { BuildingDefinition, CropId, ObstacleKind } from '../core/types';
import { gridToIso, shadeColor, TILE_H, TILE_W } from './isoMath';

export type WorldBadgeIconKind =
  | 'coin'
  | 'crate'
  | 'sprout'
  | 'harvest'
  | 'hammer'
  | 'no_road'
  | 'alert'
  | 'heart'
  | 'star'
  | 'scroll'
  | 'bolt'
  | 'cash'
  | 'franchise';

/**
 * Draws crisp vector icons directly in PixiJS Graphics (zero emojis!)
 */
export function drawBadgeVectorIcon(
  g: Graphics,
  kind: WorldBadgeIconKind,
  cx: number,
  cy: number,
  r = 6.5
): void {
  switch (kind) {
    case 'coin': {
      g.circle(cx, cy, r).fill({ color: 0xf59e0b }).stroke({ width: 1.3, color: 0xfef08a });
      g.circle(cx, cy, r * 0.65).fill({ color: 0xfacc15 });
      g.rect(cx - 1, cy - r * 0.42, 2, r * 0.84).fill({ color: 0x92400e });
      break;
    }
    case 'crate': {
      g.poly([
        cx,
        cy - r,
        cx + r,
        cy - r * 0.45,
        cx + r,
        cy + r * 0.5,
        cx,
        cy + r,
        cx - r,
        cy + r * 0.5,
        cx - r,
        cy - r * 0.45
      ])
        .fill({ color: 0xd97706 })
        .stroke({ width: 1.1, color: 0xfde68a });
      g.poly([cx, cy - r, cx + r, cy - r * 0.45, cx, cy + 0.5, cx - r, cy - r * 0.45]).fill({
        color: 0xf59e0b
      });
      g.moveTo(cx, cy + 0.5).lineTo(cx, cy + r).stroke({ width: 1.1, color: 0x78350f });
      break;
    }
    case 'sprout': {
      g.moveTo(cx, cy + r * 0.8).lineTo(cx, cy - r * 0.2).stroke({ width: 1.8, color: 0x4ade80 });
      g.ellipse(cx - 3.2, cy - 1.5, 3.5, 2).fill({ color: 0x22c55e });
      g.ellipse(cx + 3.2, cy - 3, 3.5, 2).fill({ color: 0x86efac });
      break;
    }
    case 'harvest': {
      g.circle(cx, cy + 1, r * 0.78).fill({ color: 0xef4444 }).stroke({ width: 1, color: 0xfecaca });
      g.poly([cx - 3.5, cy - r * 0.55, cx + 3.5, cy - r * 0.55, cx, cy - 1]).fill({
        color: 0x4ade80
      });
      break;
    }
    case 'hammer': {
      g.moveTo(cx - 4, cy + 4.5).lineTo(cx + 2.5, cy - 2).stroke({ width: 2.3, color: 0xfde68a });
      g.poly([cx - 0.5, cy - 5.5, cx + 5.5, cy - 1, cx + 3, cy + 1.5, cx - 3, cy - 3]).fill({
        color: 0xe2e8f0
      });
      break;
    }
    case 'no_road':
    case 'alert': {
      g.circle(cx, cy, r).fill({ color: 0xfef2f2 }).stroke({ width: 1.6, color: 0xef4444 });
      g.moveTo(cx - r * 0.6, cy - r * 0.6)
        .lineTo(cx + r * 0.6, cy + r * 0.6)
        .stroke({ width: 2, color: 0xdc2626 });
      break;
    }
    case 'heart': {
      g.circle(cx - 2.6, cy - 1.8, 3.3).fill({ color: 0xfb7185 });
      g.circle(cx + 2.6, cy - 1.8, 3.3).fill({ color: 0xfb7185 });
      g.poly([cx - 5.7, cy - 0.5, cx + 5.7, cy - 0.5, cx, cy + 6]).fill({ color: 0xfb7185 });
      break;
    }
    case 'star': {
      const pts: number[] = [];
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? r : r * 0.45;
        const ang = -Math.PI / 2 + (i * Math.PI) / 5;
        pts.push(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad);
      }
      g.poly(pts).fill({ color: 0xfacc15 }).stroke({ width: 1, color: 0xfef08a });
      break;
    }
    case 'scroll': {
      g.roundRect(cx - 4.5, cy - 5.5, 9, 11, 2)
        .fill({ color: 0xfef3c7 })
        .stroke({ width: 1.2, color: 0xd97706 });
      g.circle(cx + 1.8, cy + 2.2, 1.8).fill({ color: 0xef4444 });
      break;
    }
    case 'bolt': {
      g.poly([cx + 1, cy - 6.5, cx - 4.5, cy + 0.5, cx - 0.2, cy + 0.5, cx - 1.5, cy + 6.5, cx + 4.5, cy - 0.8, cx + 0.2, cy - 0.8]).fill({
        color: 0xfacc15
      });
      break;
    }
    case 'cash': {
      g.roundRect(cx - 6, cy - 4, 12, 8, 1.8)
        .fill({ color: 0x22c55e })
        .stroke({ width: 1.1, color: 0xbbf7d0 });
      g.circle(cx, cy, 2).fill({ color: 0xbbf7d0 });
      break;
    }
    case 'franchise': {
      g.roundRect(cx - 5, cy - 5, 10, 10, 2)
        .fill({ color: 0xfacc15 })
        .stroke({ width: 1.2, color: 0xffffff });
      g.rect(cx - 2.5, cy - 2.5, 5, 5).fill({ color: 0x92400e });
      break;
    }
  }
}

/**
 * Core Isometric Prism helper
 */
export function drawIsoBox(
  g: Graphics,
  localGx: number,
  localGy: number,
  wTiles: number,
  hTiles: number,
  zBottom: number,
  zHeight: number,
  topColor: number,
  leftWallColor?: number,
  rightWallColor?: number,
  strokeAlpha = 0.2
): void {
  const topPt = gridToIso(localGx, localGy);
  const rightPt = gridToIso(localGx + wTiles, localGy);
  const bottomPt = gridToIso(localGx + wTiles, localGy + hTiles);
  const leftPt = gridToIso(localGx, localGy + hTiles);

  const lColor = leftWallColor ?? shadeColor(topColor, 0.88);
  const rColor = rightWallColor ?? shadeColor(topColor, 0.68);

  if (zHeight > 0) {
    g.poly([
      leftPt.x,
      leftPt.y - zBottom,
      bottomPt.x,
      bottomPt.y - zBottom,
      bottomPt.x,
      bottomPt.y - zBottom - zHeight,
      leftPt.x,
      leftPt.y - zBottom - zHeight
    ]).fill({ color: lColor });

    g.poly([
      bottomPt.x,
      bottomPt.y - zBottom,
      rightPt.x,
      rightPt.y - zBottom,
      rightPt.x,
      rightPt.y - zBottom - zHeight,
      bottomPt.x,
      bottomPt.y - zBottom - zHeight
    ]).fill({ color: rColor });
  }

  const topPoly = [
    topPt.x,
    topPt.y - zBottom - zHeight,
    rightPt.x,
    rightPt.y - zBottom - zHeight,
    bottomPt.x,
    bottomPt.y - zBottom - zHeight,
    leftPt.x,
    leftPt.y - zBottom - zHeight
  ];
  g.poly(topPoly).fill({ color: topColor });
  if (strokeAlpha > 0) {
    g.poly(topPoly).stroke({ width: 1.1, color: 0x0f172a, alpha: strokeAlpha });
  }
}

/**
 * Draws an isometric cylinder (for Grain Silos, Water Towers, Cupolas, Pillars)
 */
function drawIsoCylinder(
  g: Graphics,
  gx: number,
  gy: number,
  radiusPx: number,
  zBottom: number,
  heightPx: number,
  bodyColor: number,
  topColor?: number
): void {
  const pt = gridToIso(gx, gy);
  const rx = radiusPx;
  const ry = radiusPx * 0.5;
  const y0 = pt.y - zBottom;
  const y1 = y0 - heightPx;

  // Shaded cylinder body
  g.rect(pt.x - rx, y1, rx * 2, heightPx).fill({ color: shadeColor(bodyColor, 0.85) });
  // Highlight strip on left half
  g.rect(pt.x - rx * 0.85, y1, rx * 0.85, heightPx).fill({ color: shadeColor(bodyColor, 1.06) });
  // Bottom ellipse
  g.ellipse(pt.x, y0, rx, ry).fill({ color: shadeColor(bodyColor, 0.72) });
  // Top ellipse
  g.ellipse(pt.x, y1, rx, ry)
    .fill({ color: topColor ?? shadeColor(bodyColor, 1.15) })
    .stroke({ width: 1, color: 0x0f172a, alpha: 0.2 });
}

/**
 * Draws pitched gable roof (ridge along X or Y axis) or hip roof
 */
function drawGableRoof(
  g: Graphics,
  gx: number,
  gy: number,
  wTiles: number,
  hTiles: number,
  zBase: number,
  peakH: number,
  roofColor: number,
  axis: 'x' | 'y' | 'pyramid' = 'x'
): void {
  const topPt = gridToIso(gx, gy);
  const rightPt = gridToIso(gx + wTiles, gy);
  const bottomPt = gridToIso(gx + wTiles, gy + hTiles);
  const leftPt = gridToIso(gx, gy + hTiles);

  if (axis === 'pyramid') {
    const c = gridToIso(gx + wTiles / 2, gy + hTiles / 2);
    const ax = c.x;
    const ay = c.y - zBase - peakH;
    g.poly([topPt.x, topPt.y - zBase, leftPt.x, leftPt.y - zBase, ax, ay]).fill({
      color: shadeColor(roofColor, 1.04)
    });
    g.poly([topPt.x, topPt.y - zBase, rightPt.x, rightPt.y - zBase, ax, ay]).fill({
      color: shadeColor(roofColor, 0.9)
    });
    g.poly([leftPt.x, leftPt.y - zBase, bottomPt.x, bottomPt.y - zBase, ax, ay])
      .fill({ color: shadeColor(roofColor, 1.12) })
      .stroke({ width: 1, color: 0x0f172a, alpha: 0.18 });
    g.poly([bottomPt.x, bottomPt.y - zBase, rightPt.x, rightPt.y - zBase, ax, ay])
      .fill({ color: shadeColor(roofColor, 0.76) })
      .stroke({ width: 1, color: 0x0f172a, alpha: 0.18 });
    return;
  }

  if (axis === 'x') {
    // Ridge runs along X from (gx, gy+h/2) to (gx+w, gy+h/2)
    const rBack = gridToIso(gx, gy + hTiles / 2);
    const rFront = gridToIso(gx + wTiles, gy + hTiles / 2);
    const rBy = rBack.y - zBase - peakH;
    const rFy = rFront.y - zBase - peakH;

    // Back-right slope (NE)
    g.poly([topPt.x, topPt.y - zBase, rightPt.x, rightPt.y - zBase, rFront.x, rFy, rBack.x, rBy]).fill({
      color: shadeColor(roofColor, 0.84)
    });
    // Front-left sunlit slope (SW)
    g.poly([leftPt.x, leftPt.y - zBase, bottomPt.x, bottomPt.y - zBase, rFront.x, rFy, rBack.x, rBy])
      .fill({ color: shadeColor(roofColor, 1.1) })
      .stroke({ width: 1.1, color: 0x0f172a, alpha: 0.2 });
    // Front-right triangular gable wall (SE)
    g.poly([bottomPt.x, bottomPt.y - zBase, rightPt.x, rightPt.y - zBase, rFront.x, rFy])
      .fill({ color: shadeColor(roofColor, 0.72) })
      .stroke({ width: 1, color: 0x0f172a, alpha: 0.18 });
  } else {
    // Ridge runs along Y from (gx+w/2, gy) to (gx+w/2, gy+h)
    const rBack = gridToIso(gx + wTiles / 2, gy);
    const rFront = gridToIso(gx + wTiles / 2, gy + hTiles);
    const rBy = rBack.y - zBase - peakH;
    const rFy = rFront.y - zBase - peakH;

    // Back-left slope
    g.poly([topPt.x, topPt.y - zBase, leftPt.x, leftPt.y - zBase, rFront.x, rFy, rBack.x, rBy]).fill({
      color: shadeColor(roofColor, 1.05)
    });
    // Front-right slope
    g.poly([rightPt.x, rightPt.y - zBase, bottomPt.x, bottomPt.y - zBase, rFront.x, rFy, rBack.x, rBy])
      .fill({ color: shadeColor(roofColor, 0.78) })
      .stroke({ width: 1.1, color: 0x0f172a, alpha: 0.2 });
    // Front-left triangular gable face (SW)
    g.poly([leftPt.x, leftPt.y - zBase, bottomPt.x, bottomPt.y - zBase, rFront.x, rFy])
      .fill({ color: shadeColor(roofColor, 0.96) })
      .stroke({ width: 1, color: 0x0f172a, alpha: 0.18 });
  }
}

/**
 * Draws windows and an entrance door on a sub-box [gx..gx+w, gy..gy+h]
 */
function drawDetailedFacade(
  g: Graphics,
  gx: number,
  gy: number,
  wTiles: number,
  hTiles: number,
  zBottom: number,
  zHeight: number,
  floors: number,
  windowColor = 0xfef08a,
  frameColor = 0x334155,
  hasFrontDoorSW = true
): void {
  const leftPt = gridToIso(gx, gy + hTiles);
  const bottomPt = gridToIso(gx + wTiles, gy + hTiles);
  const rightPt = gridToIso(gx + wTiles, gy);

  const colsL = Math.max(1, Math.round(wTiles * 1.8));
  const colsR = Math.max(1, Math.round(hTiles * 1.8));

  for (let fl = 0; fl < floors; fl++) {
    const floorSpan = (zHeight - 8) / Math.max(1, floors);
    const z0 = zBottom + 5 + fl * floorSpan;
    const winH = Math.min(9, Math.max(4, floorSpan * 0.56));

    // SW Wall (Left front)
    for (let c = 0; c < colsL; c++) {
      if (fl === 0 && hasFrontDoorSW && c === Math.floor(colsL / 2)) {
        // Draw arched/framed Entrance Door!
        const t1 = (c + 0.22) / (colsL + 0.15);
        const t2 = (c + 0.78) / (colsL + 0.15);
        const x1 = leftPt.x + (bottomPt.x - leftPt.x) * t1;
        const y1 = leftPt.y + (bottomPt.y - leftPt.y) * t1;
        const x2 = leftPt.x + (bottomPt.x - leftPt.x) * t2;
        const y2 = leftPt.y + (bottomPt.y - leftPt.y) * t2;
        const doorH = Math.min(13, floorSpan * 0.85);
        g.poly([x1, y1 - zBottom, x2, y2 - zBottom, x2, y2 - zBottom - doorH, x1, y1 - zBottom - doorH])
          .fill({ color: 0x78350f })
          .stroke({ width: 1, color: 0xfef3c7, alpha: 0.7 });
        continue;
      }
      const t1 = (c + 0.25) / (colsL + 0.2);
      const t2 = (c + 0.72) / (colsL + 0.2);
      const x1 = leftPt.x + (bottomPt.x - leftPt.x) * t1;
      const y1 = leftPt.y + (bottomPt.y - leftPt.y) * t1;
      const x2 = leftPt.x + (bottomPt.x - leftPt.x) * t2;
      const y2 = leftPt.y + (bottomPt.y - leftPt.y) * t2;
      g.poly([x1, y1 - z0, x2, y2 - z0, x2, y2 - z0 - winH, x1, y1 - z0 - winH])
        .fill({ color: windowColor })
        .stroke({ width: 0.9, color: frameColor, alpha: 0.65 });
    }

    // SE Wall (Right front)
    for (let c = 0; c < colsR; c++) {
      const t1 = (c + 0.25) / (colsR + 0.2);
      const t2 = (c + 0.72) / (colsR + 0.2);
      const x1 = bottomPt.x + (rightPt.x - bottomPt.x) * t1;
      const y1 = bottomPt.y + (rightPt.y - bottomPt.y) * t1;
      const x2 = bottomPt.x + (rightPt.x - bottomPt.x) * t2;
      const y2 = bottomPt.y + (rightPt.y - bottomPt.y) * t2;
      g.poly([x1, y1 - z0, x2, y2 - z0, x2, y2 - z0 - winH, x1, y1 - z0 - winH])
        .fill({ color: shadeColor(windowColor, 0.86) })
        .stroke({ width: 0.9, color: frameColor, alpha: 0.65 });
    }
  }
}

/**
 * Helper to draw a parked miniature isometric service vehicle (Police Cruiser, School Bus, Ambulance)
 */
function drawParkedMiniVehicle(
  g: Graphics,
  gx: number,
  gy: number,
  zBase: number,
  kind: 'police' | 'bus' | 'ambulance'
): void {
  const bodyCol = kind === 'police' ? 0x1e293b : kind === 'bus' ? 0xfacc15 : 0xffffff;
  const roofCol = kind === 'police' ? 0xffffff : kind === 'bus' ? 0xeab308 : 0xef4444;
  drawIsoBox(g, gx, gy, 0.62, 0.36, zBase + 1.5, 6, roofCol, bodyCol, shadeColor(bodyCol, 0.82), 0.25);
  // Windshield
  drawIsoBox(g, gx + 0.12, gy + 0.04, 0.36, 0.28, zBase + 7.5, 3.5, roofCol, 0x38bdf8, 0x0284c7, 0.15);
  if (kind === 'police' || kind === 'ambulance') {
    const c = gridToIso(gx + 0.3, gy + 0.18);
    g.circle(c.x - 2, c.y - zBase - 12, 1.8).fill({ color: 0xef4444 });
    g.circle(c.x + 2, c.y - zBase - 12, 1.8).fill({ color: 0x3b82f6 });
  }
}

/**
 * Draws auto-tiled road with curbed sidewalks, asphalt, yellow center dashes & zebra crosswalks
 */
export function drawAutoRoad(g: Graphics, mask: number, connected: boolean): void {
  drawIsoBox(g, 0, 0, 1, 1, 0, 3, connected ? 0xdbeafe : 0x94a3b8, 0x94a3b8, 0x64748b, 0.15);

  const asphalt = connected ? 0x334155 : 0x475569;
  drawIsoBox(g, 0.15, 0.15, 0.7, 0.7, 3, 0.6, asphalt, asphalt, asphalt, 0);

  const lineCol = 0xfacc15;
  const center = gridToIso(0.5, 0.5);

  if (mask & 1) {
    drawIsoBox(g, 0.15, 0, 0.7, 0.2, 3, 0.6, asphalt, asphalt, asphalt, 0);
    const nEdge = gridToIso(0.5, 0.05);
    g.moveTo(center.x, center.y - 3.7).lineTo(nEdge.x, nEdge.y - 3.7).stroke({ width: 1.8, color: lineCol });
  }
  if (mask & 2) {
    drawIsoBox(g, 0.8, 0.15, 0.2, 0.7, 3, 0.6, asphalt, asphalt, asphalt, 0);
    const eEdge = gridToIso(0.95, 0.5);
    g.moveTo(center.x, center.y - 3.7).lineTo(eEdge.x, eEdge.y - 3.7).stroke({ width: 1.8, color: lineCol });
  }
  if (mask & 4) {
    drawIsoBox(g, 0.15, 0.8, 0.7, 0.2, 3, 0.6, asphalt, asphalt, asphalt, 0);
    const sEdge = gridToIso(0.5, 0.95);
    g.moveTo(center.x, center.y - 3.7).lineTo(sEdge.x, sEdge.y - 3.7).stroke({ width: 1.8, color: lineCol });
  }
  if (mask & 8) {
    drawIsoBox(g, 0, 0.15, 0.2, 0.7, 3, 0.6, asphalt, asphalt, asphalt, 0);
    const wEdge = gridToIso(0.05, 0.5);
    g.moveTo(center.x, center.y - 3.7).lineTo(wEdge.x, wEdge.y - 3.7).stroke({ width: 1.8, color: lineCol });
  }

  if (mask === 15) {
    g.circle(center.x, center.y - 4, 3.2).fill({ color: 0xf8fafc, alpha: 0.75 });
  }
}

/**
 * Draws Clash-of-Clans style wooden scaffolding & crane during construction or upgrade
 */
export function drawConstructionScaffold(
  g: Graphics,
  def: BuildingDefinition,
  isUpgrading: boolean,
  progress01: number
): void {
  const w = def.width;
  const h = def.height;

  drawIsoBox(g, 0.04, 0.04, w - 0.08, h - 0.08, 0, 5, 0xd6d3d1, 0xa8a29e, 0x78716c, 0.3);

  const maxH = Math.max(24, def.visualStyle.baseHeight * 0.82);
  const currentH = Math.max(8, maxH * (0.25 + 0.75 * progress01));
  drawIsoBox(
    g,
    0.22,
    0.22,
    w - 0.44,
    h - 0.44,
    5,
    currentH,
    isUpgrading ? def.visualStyle.roofColor : 0xe7e5e4,
    0xd6d3d1,
    0xa8a29e,
    0.25
  );

  // Stacked bricks & planks prop on site
  drawIsoBox(g, 0.1, h - 0.35, 0.32, 0.24, 5, 5, 0xdc2626, 0xb91c1c, 0x7f1d1d, 0.2);

  const corners = [
    gridToIso(0.14, 0.14),
    gridToIso(w - 0.14, 0.14),
    gridToIso(w - 0.14, h - 0.14),
    gridToIso(0.14, h - 0.14)
  ];
  const poleH = currentH + 12;
  for (const pt of corners) {
    g.moveTo(pt.x, pt.y - 5).lineTo(pt.x, pt.y - 5 - poleH).stroke({ width: 2.5, color: 0xb45309 });
  }
  for (let z = 14; z <= poleH; z += 14) {
    g.poly([
      corners[3].x,
      corners[3].y - z,
      corners[2].x,
      corners[2].y - z,
      corners[1].x,
      corners[1].y - z
    ]).stroke({ width: 1.8, color: 0xd97706 });
  }

  if (w >= 2) {
    const center = gridToIso(w * 0.5, h * 0.5);
    const craneTopY = center.y - poleH - 22;
    g.moveTo(center.x, center.y - 5).lineTo(center.x, craneTopY).stroke({ width: 3.2, color: 0xfacc15 });
    g.moveTo(center.x - 10, craneTopY + 4)
      .lineTo(center.x + 25, craneTopY - 6)
      .stroke({ width: 2.8, color: 0xeab308 });
    g.moveTo(center.x + 21, craneTopY - 5)
      .lineTo(center.x + 21, craneTopY + 11)
      .stroke({ width: 1.3, color: 0x1e293b });
  }
}

/**
 * Detailed Farm Plot with split-rail corner posts, water barrel & 5 bespoke 3D crop models!
 */
export function drawFarmPlotArt(
  g: Graphics,
  level: number,
  cropId?: CropId,
  progress01 = 0,
  isReady = false
): void {
  const borderCol = level >= 3 ? 0xd97706 : level === 2 ? 0x92400e : 0x78350f;
  drawIsoBox(g, 0.04, 0.04, 1.92, 1.92, 0, 4.5, 0x5c3a21, borderCol, shadeColor(borderCol, 0.75), 0.3);

  // Deep plowed soil ridges
  for (let row = 0; row < 4; row++) {
    const fy = 0.2 + row * 0.42;
    drawIsoBox(g, 0.16, fy, 1.68, 0.25, 4.5, 2.5, 0x452714, 0x3b2010, 0x2e180b, 0);
  }

  // Rustic wooden corner fence posts + irrigation barrel
  const postCoords = [
    [0.08, 0.08],
    [1.92, 0.08],
    [1.92, 1.92],
    [0.08, 1.92]
  ];
  for (const [px, py] of postCoords) {
    const pt = gridToIso(px, py);
    g.moveTo(pt.x, pt.y - 4).lineTo(pt.x, pt.y - 11).stroke({ width: 2.6, color: 0x92400e });
  }
  drawIsoCylinder(g, 0.2, 1.82, 5.5, 4.5, 8, 0x78350f, 0x38bdf8);

  if (!cropId) return;
  const crop = CROPS_CATALOG[cropId];
  if (!crop) return;

  for (let ix = 0; ix < 3; ix++) {
    for (let iy = 0; iy < 3; iy++) {
      const pt = gridToIso(0.38 + ix * 0.62, 0.38 + iy * 0.62);
      const baseZ = pt.y - 7;

      if (cropId === 'wheat' || cropId === 'corn') {
        // Vertical swaying stalks
        const stalkH = 4 + progress01 * (cropId === 'corn' ? 14 : 11);
        g.moveTo(pt.x - 2, baseZ).lineTo(pt.x - 3, baseZ - stalkH).stroke({ width: 1.8, color: crop.accentHex });
        g.moveTo(pt.x + 2, baseZ).lineTo(pt.x + 3, baseZ - stalkH).stroke({ width: 1.8, color: crop.accentHex });
        g.moveTo(pt.x, baseZ).lineTo(pt.x, baseZ - stalkH - 2).stroke({ width: 2, color: crop.accentHex });
        if (progress01 > 0.5 || isReady) {
          g.ellipse(pt.x - 3, baseZ - stalkH, 2.2, 4).fill({ color: crop.colorHex });
          g.ellipse(pt.x + 3, baseZ - stalkH, 2.2, 4).fill({ color: crop.colorHex });
          g.ellipse(pt.x, baseZ - stalkH - 2, 2.5, 4.5).fill({ color: crop.colorHex });
        }
      } else if (cropId === 'pumpkin') {
        // Broad vine leaves + ribbed plump orange pumpkin
        g.ellipse(pt.x, baseZ - 2, 6 * progress01 + 2, 3.5).fill({ color: crop.accentHex });
        if (progress01 > 0.45 || isReady) {
          const pr = isReady ? 5.2 : 3.2;
          g.ellipse(pt.x - 1.5, baseZ - 4 - pr * 0.4, pr * 0.85, pr * 0.8).fill({ color: 0xea580c });
          g.ellipse(pt.x + 1.5, baseZ - 4 - pr * 0.4, pr * 0.85, pr * 0.8).fill({ color: 0xea580c });
          g.ellipse(pt.x, baseZ - 4 - pr * 0.4, pr * 0.75, pr * 0.85).fill({ color: 0xf97316 });
        }
      } else {
        // Strawberry / Tomato bushes with stakes & berries
        if (cropId === 'tomato') {
          g.moveTo(pt.x, baseZ).lineTo(pt.x, baseZ - 14).stroke({ width: 1.5, color: 0xa16207 });
        }
        const bushR = 3.2 + progress01 * 4.2;
        g.circle(pt.x - 2, baseZ - bushR * 0.6, bushR * 0.8).fill({ color: 0x16a34a });
        g.circle(pt.x + 2, baseZ - bushR * 0.6, bushR * 0.8).fill({ color: 0x15803d });
        g.circle(pt.x, baseZ - bushR * 0.95, bushR * 0.9).fill({ color: 0x22c55e });
        if (progress01 > 0.55 || isReady) {
          const fr = isReady ? 2.6 : 1.7;
          g.circle(pt.x - 2.5, baseZ - bushR * 0.8, fr).fill({ color: crop.colorHex });
          g.circle(pt.x + 2.5, baseZ - bushR * 0.7, fr).fill({ color: crop.colorHex });
          g.circle(pt.x, baseZ - bushR * 1.15, fr).fill({ color: shadeColor(crop.colorHex, 1.1) });
        }
      }
    }
  }
}

/**
 * Bespoke 3D Isometric Architectural Models for ALL 22 Buildings!
 */
export function drawBuildingArt(
  g: Graphics,
  defId: string,
  level: number,
  animPhase = 0
): void {
  const def = BUILDINGS_CATALOG[defId];
  if (!def) return;

  const w = def.width;
  const h = def.height;
  const { roofColor, wallColor, accentColor, baseHeight, archetype } = def.visualStyle;

  // Base manicured lot terrace
  const isGreenLot =
    archetype === 'cottage' ||
    archetype === 'suburban' ||
    archetype === 'park' ||
    archetype === 'wind_turbine' ||
    archetype === 'builder_hut';
  drawIsoBox(
    g,
    0.03,
    0.03,
    w - 0.06,
    h - 0.06,
    0,
    3.5,
    isGreenLot ? 0x6ee7b7 : 0xe2e8f0,
    isGreenLot ? 0x34d399 : 0x94a3b8,
    isGreenLot ? 0x10b981 : 0x64748b,
    0.2
  );

  // Ambient shadow
  const sR = gridToIso(w + 0.12, 0.15);
  const sB = gridToIso(w + 0.12, h + 0.15);
  const sL = gridToIso(0.15, h + 0.15);
  g.poly([sL.x, sL.y, sB.x, sB.y, sR.x, sR.y]).fill({ color: 0x0f172a, alpha: 0.16 });

  const lvBonusH = (level - 1) * 7;

  switch (archetype) {
    // 1. GRAND NEOCLASSICAL TOWN HALL
    case 'town_hall': {
      // Paved civic forecourt + green side hedges
      drawIsoBox(g, 0.12, 0.12, w - 0.24, h - 0.24, 3.5, 2, 0xf1f5f9, 0xcbd5e1, 0x94a3b8, 0.12);
      drawIsoBox(g, 0.2, h - 0.45, 0.7, 0.25, 5.5, 5, 0x22c55e, 0x16a34a, 0x15803d, 0.15);
      drawIsoBox(g, w - 0.9, h - 0.45, 0.7, 0.25, 5.5, 5, 0x22c55e, 0x16a34a, 0x15803d, 0.15);

      // Stepped grand marble entrance stairs on SW front
      drawIsoBox(g, 1.2, h - 0.65, 1.6, 0.55, 5.5, 3, 0xf8fafc, 0xe2e8f0, 0xcbd5e1, 0.15);
      drawIsoBox(g, 1.35, h - 0.8, 1.3, 0.45, 8.5, 3, 0xffffff, 0xe2e8f0, 0xcbd5e1, 0.15);

      // Symmetrical Main Hall Block
      const hallH = 28 + lvBonusH * 0.6;
      drawIsoBox(g, 0.35, 0.35, w - 0.7, h - 0.95, 5.5, hallH, roofColor, wallColor, shadeColor(wallColor, 0.82));
      drawDetailedFacade(g, 0.35, 0.35, w - 0.7, h - 0.95, 6, hallH, Math.min(3, 1 + Math.floor(level / 2)), 0xfef08a);
      drawGableRoof(g, 0.3, 0.3, w - 0.6, h - 0.85, 5.5 + hallH, 10, roofColor, 'x');

      // Classical Front Portico with 4 Marble Columns + Pediment
      const colZ = 11.5;
      const colH = hallH - 5;
      for (let i = 0; i < 4; i++) {
        const cx = 1.32 + i * 0.45;
        drawIsoCylinder(g, cx, h - 0.62, 2.6, colZ, colH, 0xf8fafc, 0xffffff);
      }
      drawGableRoof(g, 1.15, h - 0.85, 1.7, 0.5, colZ + colH, 9, level >= 2 ? 0xf59e0b : roofColor, 'y');

      // Central Clock Tower + Golden Ribbed Dome + Waving Civic Flag
      const towerH = 18 + lvBonusH * 0.5;
      const towerBaseZ = 5.5 + hallH + 5;
      drawIsoBox(g, 1.3, 1.05, 1.4, 1.4, towerBaseZ, towerH, 0xfacc15, wallColor, shadeColor(wallColor, 0.8));

      // Clock dial on SW tower face
      const clockPt = gridToIso(2.0, 2.46);
      const clockY = clockPt.y - towerBaseZ - towerH * 0.52;
      g.circle(clockPt.x, clockY, 6).fill({ color: 0xffffff }).stroke({ width: 1.5, color: 0xd97706 });
      g.moveTo(clockPt.x, clockY).lineTo(clockPt.x, clockY - 4).stroke({ width: 1.3, color: 0x0f172a });
      g.moveTo(clockPt.x, clockY).lineTo(clockPt.x + 3, clockY + 1).stroke({ width: 1.3, color: 0x0f172a });

      // Golden Dome & Spire
      const domeC = gridToIso(2.0, 1.75);
      const domeY = domeC.y - towerBaseZ - towerH;
      g.circle(domeC.x, domeY - 4, 13 + level).fill({ color: level >= 2 ? 0xfacc15 : 0x3b82f6 });
      g.circle(domeC.x - 3, domeY - 7, 5).fill({ color: 0xfef08a, alpha: 0.55 });
      g.moveTo(domeC.x, domeY - 16).lineTo(domeC.x, domeY - 32).stroke({ width: 2, color: 0xf8fafc });
      g.poly([
        domeC.x,
        domeY - 32,
        domeC.x + 12,
        domeY - 28 + Math.sin(animPhase * 3.2) * 1.6,
        domeC.x,
        domeY - 24
      ]).fill({ color: 0xef4444 });
      break;
    }

    // 2. RUSTIC CARPENTER BUILDER HUT (Unmistakable workshop!)
    case 'builder_hut': {
      // Timber cabin on left half [0.18..1.25, 0.2..1.35]
      drawIsoBox(g, 0.18, 0.2, 1.1, 1.15, 3.5, 20, 0x92400e, 0xd97706, 0xb45309);
      // Log cabin horizontal timber lines
      const l1 = gridToIso(0.18, 1.35);
      const l2 = gridToIso(1.28, 1.35);
      for (let z = 8; z <= 20; z += 4.5) {
        g.moveTo(l1.x, l1.y - z).lineTo(l2.x, l2.y - z).stroke({ width: 1, color: 0x78350f });
      }
      drawDetailedFacade(g, 0.18, 0.2, 1.1, 1.15, 3.5, 20, 1, 0xfef08a, 0x451a03, true);
      drawGableRoof(g, 0.12, 0.14, 1.22, 1.27, 23.5, 11, 0xb45309, 'x');

      // Open Work Awning Canopy + Posts on right [1.28..1.85]
      drawIsoBox(g, 1.25, 0.3, 0.58, 1.05, 18, 2.5, 0xf59e0b, 0xd97706, 0x92400e);
      const pA = gridToIso(1.8, 0.35);
      const pB = gridToIso(1.8, 1.3);
      g.moveTo(pA.x, pA.y - 3.5).lineTo(pA.x, pA.y - 18).stroke({ width: 2.2, color: 0x78350f });
      g.moveTo(pB.x, pB.y - 3.5).lineTo(pB.x, pB.y - 18).stroke({ width: 2.2, color: 0x78350f });

      // Stacked wooden lumber planks & red brick pallet in front yard!
      drawIsoBox(g, 0.25, 1.48, 0.72, 0.32, 3.5, 4.5, 0xfbbf24, 0xd97706, 0x92400e);
      drawIsoBox(g, 1.15, 1.48, 0.55, 0.38, 3.5, 6, 0xef4444, 0xdc2626, 0x991b1b);
      break;
    }

    // 3. COZY L-SHAPED FAMILY COTTAGE (Chimney + Front Porch + Flowerboxes)
    case 'cottage': {
      const bodyH = 19 + lvBonusH * 0.55;
      // Main Cottage Wing
      drawIsoBox(g, 0.22, 0.22, 1.56, 1.22, 3.5, bodyH, wallColor, wallColor, shadeColor(wallColor, 0.82));
      drawDetailedFacade(g, 0.22, 0.22, 1.56, 1.22, 3.5, bodyH, level >= 3 ? 2 : 1, 0xfef08a, 0x92400e, true);
      drawGableRoof(
        g,
        0.16,
        0.16,
        1.68,
        1.34,
        3.5 + bodyH,
        13 + level * 1.5,
        level >= 4 ? 0xd97706 : roofColor,
        'x'
      );

      // Covered Wooden Front Porch + Steps
      drawIsoBox(g, 0.55, 1.44, 0.85, 0.4, 3.5, 3, 0xd6d3d1, 0xa8a29e, 0x78716c);
      drawIsoBox(g, 0.52, 1.4, 0.9, 0.42, 14.5, 2.5, roofColor, shadeColor(roofColor, 0.85), shadeColor(roofColor, 0.7));
      const postL = gridToIso(0.56, 1.8);
      const postR = gridToIso(1.38, 1.8);
      g.moveTo(postL.x, postL.y - 6.5).lineTo(postL.x, postL.y - 14.5).stroke({ width: 1.8, color: 0xffffff });
      g.moveTo(postR.x, postR.y - 6.5).lineTo(postR.x, postR.y - 14.5).stroke({ width: 1.8, color: 0xffffff });

      // Red Brick Side Chimney + Gentle Smoke Puff
      drawIsoBox(g, 1.52, 0.35, 0.28, 0.28, 3.5, bodyH + 15, 0x991b1b, 0xb91c1c, 0x7f1d1d);
      const smk = gridToIso(1.66, 0.49);
      const puffOffset = (animPhase * 8) % 10;
      g.circle(smk.x, smk.y - bodyH - 22 - puffOffset, 3.2).fill({ color: 0xf8fafc, alpha: 0.55 });

      // Yard bush & flowerbed
      const fl = gridToIso(0.32, 1.68);
      g.circle(fl.x, fl.y - 6, 5).fill({ color: 0x16a34a });
      g.circle(fl.x - 1.5, fl.y - 8, 1.8).fill({ color: 0xf43f5e });
      g.circle(fl.x + 2, fl.y - 7, 1.8).fill({ color: 0xfacc15 });
      break;
    }

    // 4. TWO-STORY SUBURBAN VILLA WITH GARAGE & BALCONY
    case 'suburban': {
      // Asphalt Driveway + Attached Garage Wing on right [1.18..1.86, 0.55..1.75]
      drawIsoBox(g, 1.2, 1.45, 0.62, 0.5, 3.5, 0.8, 0x475569, 0x334155, 0x1e293b, 0);
      drawIsoBox(g, 1.15, 0.45, 0.72, 1.05, 3.5, 16, 0x334155, wallColor, shadeColor(wallColor, 0.82));
      // White paneled garage door on SW face
      const gd1 = gridToIso(1.22, 1.51);
      const gd2 = gridToIso(1.8, 1.51);
      g.poly([gd1.x, gd1.y - 4, gd2.x, gd2.y - 4, gd2.x, gd2.y - 15, gd1.x, gd1.y - 15])
        .fill({ color: 0xe2e8f0 })
        .stroke({ width: 1.1, color: 0x64748b });
      drawGableRoof(g, 1.12, 0.42, 0.78, 1.12, 19.5, 8, roofColor, 'y');

      // Main Two-Story Residence on left [0.16..1.25, 0.2..1.65]
      const vH = 28 + lvBonusH * 0.6;
      drawIsoBox(g, 0.16, 0.2, 1.12, 1.42, 3.5, vH, wallColor, wallColor, shadeColor(wallColor, 0.82));
      drawDetailedFacade(g, 0.16, 0.2, 1.12, 1.42, 3.5, vH, 2, 0xe0f2fe, 0x0284c7, true);
      // Upper Wood/Glass Balcony over garage roof!
      drawIsoBox(g, 1.18, 0.65, 0.55, 0.65, 19.5, 3.5, 0xbae6fd, 0x38bdf8, 0x0284c7, 0.3);
      drawGableRoof(g, 0.12, 0.16, 1.2, 1.5, 3.5 + vH, 13, roofColor, 'y');
      break;
    }

    // 5. URBAN CONDOMINIUM COMPLEX (Balconies + Water Tank + Lobby Canopy)
    case 'apartment': {
      const floors = Math.min(6, 3 + Math.floor(level * 0.8));
      const apH = 44 + lvBonusH;
      // Main Tower Block
      drawIsoBox(g, 0.25, 0.25, w - 0.5, h - 0.5, 3.5, apH, 0x334155, wallColor, shadeColor(wallColor, 0.78));
      drawDetailedFacade(g, 0.25, 0.25, w - 0.5, h - 0.5, 4, apH, floors, 0xfef08a, 0x475569, true);

      // Projecting Cantilevered Balconies along SW facade!
      for (let fl = 1; fl < floors; fl++) {
        const bz = 6 + (fl * (apH - 8)) / floors;
        drawIsoBox(g, 0.45, h - 0.25, 0.75, 0.18, bz, 3.2, 0xf8fafc, 0x93c5fd, 0x60a5fa, 0.2);
        drawIsoBox(g, 1.75, h - 0.25, 0.75, 0.18, bz, 3.2, 0xf8fafc, 0x93c5fd, 0x60a5fa, 0.2);
      }

      // Rooftop Penthouse + Classic Rooftop Water Tank + HVAC
      drawIsoBox(g, 0.55, 0.55, 1.1, 1.1, 3.5 + apH, 11, roofColor, wallColor, shadeColor(wallColor, 0.8));
      drawIsoCylinder(g, 2.15, 1.0, 8, 3.5 + apH + 4, 12, 0x92400e, 0x78350f);
      break;
    }

    // 6. LUXURY GLASS SKYSCRAPER (Tiered Curtain Wall + Helipad + Spire)
    case 'skyscraper': {
      // Marble Podium Base
      drawIsoBox(g, 0.18, 0.18, w - 0.36, h - 0.36, 3.5, 14, 0xf8fafc, 0xe2e8f0, 0xcbd5e1);
      // Main Glass Shaft
      const tH = 68 + lvBonusH * 1.3;
      drawIsoBox(g, 0.38, 0.38, w - 0.76, h - 0.76, 17.5, tH, 0x0284c7, 0x38bdf8, 0x0369a1);
      drawDetailedFacade(g, 0.38, 0.38, w - 0.76, h - 0.76, 18, tH, 6 + level, 0xe0f2fe, 0x0c4a6e, false);
      // Setback Crown Tier
      drawIsoBox(g, 0.72, 0.72, w - 1.44, h - 1.44, 17.5 + tH, 18, 0x0ea5e9, 0x7dd3fc, 0x0284c7);
      // Rooftop Golden Helipad Ring + Spire
      const topC = gridToIso(w / 2, h / 2);
      const topY = topC.y - 35.5 - tH;
      g.ellipse(topC.x, topY, 13, 6.5).fill({ color: 0x334155 }).stroke({ width: 1.6, color: 0xfacc15 });
      g.moveTo(topC.x, topY - 2).lineTo(topC.x, topY - 24).stroke({ width: 2.2, color: 0xf8fafc });
      g.circle(topC.x, topY - 25, 2.5).fill({ color: 0xef4444 });
      break;
    }

    // 7. RED GAMBREL BARN + METALLIC GRAIN SILOS + CARGO CRATES
    case 'barn': {
      const barnH = 24 + lvBonusH * 0.5;
      // Main Red Barn structure on [0.22..2.05, 0.3..2.5]
      drawIsoBox(g, 0.22, 0.32, 1.85, 2.15, 3.5, barnH, 0x991b1b, 0xdc2626, 0x991b1b);
      // White X-braced Barn Double Doors on SW front!
      const d1 = gridToIso(0.68, 2.48);
      const d2 = gridToIso(1.58, 2.48);
      g.poly([d1.x, d1.y - 4, d2.x, d2.y - 4, d2.x, d2.y - 20, d1.x, d1.y - 20])
        .fill({ color: 0x7f1d1d })
        .stroke({ width: 2, color: 0xffffff });
      g.moveTo(d1.x, d1.y - 4).lineTo(d2.x, d2.y - 20).stroke({ width: 1.6, color: 0xffffff });
      g.moveTo(d2.x, d2.y - 4).lineTo(d1.x, d1.y - 20).stroke({ width: 1.6, color: 0xffffff });

      // Stepped Gambrel Barn Roof
      drawIsoBox(g, 0.32, 0.42, 1.65, 1.95, 3.5 + barnH, 7, 0x7f1d1d, 0xb91c1c, 0x7f1d1d);
      drawGableRoof(g, 0.28, 0.38, 1.73, 2.03, 10.5 + barnH, 11, 0x991b1b, 'y');

      // Tall Cylindrical Silver Grain Silo(s) on right side!
      const siloH = 36 + level * 5;
      drawIsoCylinder(g, 2.48, 0.95, 11, 3.5, siloH, 0xcbd5e1, 0xf8fafc);
      const sTop = gridToIso(2.48, 0.95);
      g.circle(sTop.x, sTop.y - 3.5 - siloH - 2, 10.5).fill({ color: 0xe2e8f0 });

      if (level >= 2) {
        drawIsoCylinder(g, 2.48, 1.85, 9.5, 3.5, siloH * 0.82, 0xcbd5e1, 0xf8fafc);
      }

      // Wooden Goods Crates stacked on front loading dock
      drawIsoBox(g, 2.15, 2.32, 0.42, 0.42, 3.5, 8, 0xf59e0b, 0xd97706, 0x92400e);
      drawIsoBox(g, 2.25, 2.38, 0.32, 0.32, 11.5, 6, 0xfbbf24, 0xd97706, 0x92400e);
      break;
    }

    // 8. MUNICIPAL TREASURY BANK (Marble Columns + Golden Bullion Vault Dome)
    case 'bank': {
      const bH = 30 + lvBonusH * 0.55;
      drawIsoBox(g, 0.2, 0.2, w - 0.4, h - 0.4, 3.5, 5, 0xcbd5e1, 0x94a3b8, 0x64748b);
      drawIsoBox(g, 0.35, 0.35, w - 0.7, h - 0.8, 8.5, bH, 0x0f766e, 0xf8fafc, 0xe2e8f0);
      drawDetailedFacade(g, 0.35, 0.35, w - 0.7, h - 0.8, 8.5, bH, 2, 0xfef08a, 0x0f766e, true);

      // Front Neoclassical Columns + Golden Pediment
      for (let i = 0; i < 4; i++) {
        drawIsoCylinder(g, 0.65 + i * 0.56, h - 0.38, 2.8, 8.5, bH, 0xffffff, 0xf8fafc);
      }
      drawGableRoof(g, 0.32, 0.32, w - 0.64, h - 0.64, 8.5 + bH, 10, 0x0f766e, 'y');
      // Golden Vault Dome on top
      const dc = gridToIso(w / 2, h / 2 - 0.1);
      g.circle(dc.x, dc.y - 16 - bH, 11 + level).fill({ color: 0xfacc15 }).stroke({ width: 1.2, color: 0xfef08a });
      break;
    }

    // 9. ARTISAN BAKERY (Striped Awning + Brick Oven Chimney + 3D Golden Croissant Sign!)
    case 'bakery': {
      const bkH = 22 + lvBonusH * 0.5;
      drawIsoBox(g, 0.22, 0.22, 1.56, 1.38, 3.5, bkH, 0xfb923c, 0xffedd5, 0xfed7aa);
      drawDetailedFacade(g, 0.22, 0.22, 1.56, 1.38, 3.5, bkH, level >= 3 ? 2 : 1, 0xfef08a, 0x9a3412, true);
      // Red & White Striped Storefront Awning!
      for (let s = 0; s < 5; s++) {
        drawIsoBox(
          g,
          0.24 + s * 0.3,
          1.58,
          0.3,
          0.26,
          12,
          3.5,
          s % 2 === 0 ? 0xef4444 : 0xffffff
        );
      }
      // Tall Brick Oven Chimney at rear
      drawIsoBox(g, 0.3, 0.28, 0.32, 0.32, 3.5 + bkH, 13, 0x7c2d12, 0x9a3412, 0x7c2d12);
      // Sculpted 3D Golden Croissant / Bread Sign on Roof!
      const signC = gridToIso(1.05, 0.95);
      const signY = signC.y - 7 - bkH;
      g.ellipse(signC.x, signY - 5, 10, 5.5)
        .fill({ color: 0xf59e0b })
        .stroke({ width: 1.4, color: 0xfef08a });
      g.moveTo(signC.x - 4, signY - 8).lineTo(signC.x - 2, signY - 2).stroke({ width: 1.4, color: 0x92400e });
      g.moveTo(signC.x + 2, signY - 8).lineTo(signC.x + 4, signY - 2).stroke({ width: 1.4, color: 0x92400e });
      break;
    }

    // 10. CENTRAL COFFEE SHOP (Timber Patio + Parasol + 3D Steaming Coffee Cup on Roof!)
    case 'coffee': {
      const cfH = 24 + lvBonusH * 0.5;
      // Wooden Café Deck on front strip
      drawIsoBox(g, 0.14, 1.42, 1.72, 0.48, 3.5, 2, 0xa16207, 0x854d0e, 0x713f12);
      // Main Espresso House
      drawIsoBox(g, 0.2, 0.2, 1.6, 1.25, 3.5, cfH, 0x15803d, 0xfefce8, 0xe7e5e4);
      drawDetailedFacade(g, 0.2, 0.2, 1.6, 1.25, 3.5, cfH, level >= 3 ? 2 : 1, 0xfef08a, 0x14532d, true);
      // Forest Green Awning
      drawIsoBox(g, 0.22, 1.42, 1.56, 0.24, 12.5, 3.5, 0x16a34a, 0x15803d, 0x14532d);

      // Outdoor Bistro Parasol on deck
      const par = gridToIso(1.55, 1.68);
      g.moveTo(par.x, par.y - 5.5).lineTo(par.x, par.y - 14).stroke({ width: 1.6, color: 0x78350f });
      g.ellipse(par.x, par.y - 14, 7.5, 4).fill({ color: 0xfef08a }).stroke({ width: 1, color: 0x15803d });

      // Giant 3D Rooftop Coffee Mug + Handle + Rising Steam!
      drawIsoCylinder(g, 1.0, 0.82, 7.5, 3.5 + cfH, 11, 0xffffff, 0x451a03);
      const cupPt = gridToIso(1.0, 0.82);
      const cupTopY = cupPt.y - 14.5 - cfH;
      g.circle(cupPt.x + 7.5, cupTopY + 5, 3.5).stroke({ width: 2, color: 0xffffff });
      g.moveTo(cupPt.x - 2, cupTopY - 3)
        .lineTo(cupPt.x - 1, cupTopY - 9)
        .stroke({ width: 1.5, color: 0xf8fafc, alpha: 0.7 });
      g.moveTo(cupPt.x + 2.5, cupTopY - 2)
        .lineTo(cupPt.x + 3.5, cupTopY - 8)
        .stroke({ width: 1.5, color: 0xf8fafc, alpha: 0.7 });
      break;
    }

    // 11. 1950s RETRO BURGER DINER (Chrome Trim + Neon + Giant 3D Cheeseburger!)
    case 'burger': {
      const dnH = 24 + lvBonusH * 0.45;
      // Diner main chrome & red hall
      drawIsoBox(g, 0.25, 0.3, 2.45, 1.85, 3.5, dnH, 0xdc2626, 0xf8fafc, 0xe2e8f0);
      // Red & Cyan Neon Cornice Band
      drawIsoBox(g, 0.2, 0.26, 2.55, 1.93, 3.5 + dnH, 4.5, 0xef4444, 0x06b6d4, 0x0891b2);
      drawDetailedFacade(g, 0.25, 0.3, 2.45, 1.85, 4, dnH, 1, 0xa5f3fc, 0xdc2626, true);
      // Drive-in Carhop Canopy in front
      drawIsoBox(g, 0.4, 2.15, 2.1, 0.55, 14, 2.5, 0x06b6d4, 0xf8fafc, 0xcbd5e1);

      // Giant 3D Layered Cheeseburger on Rooftop Pylon!
      const bgPt = gridToIso(1.5, 1.2);
      const bz = 8 + dnH;
      drawIsoCylinder(g, 1.5, 1.2, 10, bz, 3.5, 0xd97706, 0xf59e0b); // Bottom bun
      drawIsoCylinder(g, 1.5, 1.2, 10.5, bz + 3.5, 3, 0x451a03, 0x78350f); // Beef patty
      drawIsoCylinder(g, 1.5, 1.2, 11, bz + 6.5, 1.8, 0x22c55e, 0xfacc15); // Lettuce & Cheese
      g.ellipse(bgPt.x, bgPt.y - bz - 11, 10, 6.5).fill({ color: 0xf59e0b }).stroke({ width: 1, color: 0xfde68a });
      break;
    }

    // 12. ART DECO GRAND CINEMA PALACE (Illuminated Marquee + Red Carpet + Neon Spire)
    case 'cinema': {
      const cnH = 38 + lvBonusH * 0.55;
      // Red Carpet Entrance
      drawIsoBox(g, 1.05, 2.35, 0.9, 0.55, 3.5, 1, 0xdc2626, 0x991b1b, 0x7f1d1d, 0);
      // Main Art Deco Auditorium
      drawIsoBox(g, 0.25, 0.25, 2.5, 2.15, 3.5, cnH, 0x581c87, 0xfaf5ff, 0xe9d5ff);
      // Stepped Gold Art Deco Fins
      drawIsoBox(g, 0.85, 0.55, 1.3, 1.5, 3.5 + cnH, 12, 0xfacc15, 0x7e22ce, 0x6b21a8);
      // Glowing Cantilevered Cinema Marquee over SW Entrance!
      drawIsoBox(g, 0.65, 2.35, 1.7, 0.45, 15, 8, 0x7e22ce, 0xfef08a, 0xfacc15, 0.4);
      break;
    }

    // 13. MEGA SHOPPING GALLERIA MALL (Translucent Glass Barrel Skylight Atrium!)
    case 'mall': {
      const mlH = 36 + lvBonusH * 0.6;
      // Left & Right Retail Wings
      drawIsoBox(g, 0.2, 0.25, 1.35, 3.3, 3.5, mlH, 0x0284c7, 0xf8fafc, 0xe2e8f0);
      drawIsoBox(g, 2.45, 0.25, 1.35, 3.3, 3.5, mlH, 0x0284c7, 0xf8fafc, 0xe2e8f0);
      drawDetailedFacade(g, 0.2, 0.25, 1.35, 3.3, 4, mlH, 3, 0xfef08a, 0x0284c7, false);
      drawDetailedFacade(g, 2.45, 0.25, 1.35, 3.3, 4, mlH, 3, 0xfef08a, 0x0284c7, false);
      // Central Sky-Blue Glass Atrium Vault bridging the wings!
      drawIsoBox(g, 1.45, 0.35, 1.1, 3.1, 3.5, mlH + 8, 0x7dd3fc, 0xbae6fd, 0x38bdf8, 0.35);
      drawGableRoof(g, 1.45, 0.35, 1.1, 3.1, 11.5 + mlH, 9, 0x38bdf8, 'y');
      // Colorful Boutique Awnings
      drawIsoBox(g, 0.3, 3.52, 0.95, 0.22, 12, 3.5, 0xf43f5e);
      drawIsoBox(g, 2.75, 3.52, 0.95, 0.22, 12, 3.5, 0xf59e0b);
      break;
    }

    // 14. POLICE PRECINCT (Shield Star + Antenna Tower + Parked Police Cruiser!)
    case 'police': {
      const plH = 28 + lvBonusH * 0.5;
      // Precinct Building on [0.22..2.1, 0.22..2.35]
      drawIsoBox(g, 0.22, 0.22, 1.9, 2.1, 3.5, plH, 0x1e3a8a, 0xeff6ff, 0xdbeafe);
      drawIsoBox(g, 0.18, 0.18, 1.98, 2.18, 3.5 + plH, 4.5, 0x1d4ed8, 0x2563eb, 0x1e40af);
      drawDetailedFacade(g, 0.22, 0.22, 1.9, 2.1, 4, plH, 2, 0xbae6fd, 0x1e3a8a, true);

      // Golden Shield Emblem on front parapet
      const shPt = gridToIso(1.15, 2.35);
      drawBadgeVectorIcon(g, 'star', shPt.x, shPt.y - plH - 4, 5.5);

      // Rooftop Communications Mast + Red/Blue Beacon
      const ant = gridToIso(0.7, 0.7);
      g.moveTo(ant.x, ant.y - 8 - plH).lineTo(ant.x, ant.y - 28 - plH).stroke({ width: 2, color: 0x94a3b8 });
      g.circle(ant.x, ant.y - 29 - plH, 2.5).fill({ color: Math.sin(animPhase * 6) > 0 ? 0xef4444 : 0x3b82f6 });

      // Side Asphalt Parking Bay + Parked Police Cruiser!
      drawIsoBox(g, 2.12, 0.5, 0.75, 2.2, 3.5, 0.6, 0x334155, 0x334155, 0x334155, 0);
      drawParkedMiniVehicle(g, 2.18, 1.65, 4, 'police');
      break;
    }

    // 15. MUNICIPAL SCHOOL (Red Brick Hall + Clock Belfry Tower + Yellow School Bus!)
    case 'school': {
      const scH = 25 + lvBonusH * 0.5;
      drawIsoBox(g, 0.2, 0.25, 2.6, 1.85, 3.5, scH, 0x9a3412, 0xfed7aa, 0xfdba74);
      drawDetailedFacade(g, 0.2, 0.25, 2.6, 1.85, 4, scH, 2, 0xfef9c3, 0x9a3412, true);
      drawGableRoof(g, 0.16, 0.2, 2.68, 1.95, 3.5 + scH, 10, 0xb91c1c, 'x');

      // Central Belfry / Bell Tower
      drawIsoBox(g, 1.15, 0.85, 0.7, 0.7, 10 + scH, 14, 0xb91c1c, 0xfef3c7, 0xfde68a);
      drawGableRoof(g, 1.1, 0.8, 0.8, 0.8, 24 + scH, 9, 0x991b1b, 'pyramid');

      // Front Bus Lane + Parked Yellow School Bus!
      drawIsoBox(g, 0.3, 2.22, 2.4, 0.62, 3.5, 0.6, 0x475569, 0x334155, 0x1e293b, 0);
      drawParkedMiniVehicle(g, 1.75, 2.32, 4, 'bus');
      break;
    }

    // 16. METROPOLITAN HOSPITAL (Twin Clinical Towers + Red Cross + Helipad + Ambulance!)
    case 'hospital': {
      const hpH = 46 + lvBonusH * 0.7;
      // Main Clinical Wing + Side Diagnostic Wing
      drawIsoBox(g, 0.3, 0.3, 2.5, 2.5, 3.5, hpH, 0xe0f2fe, 0xffffff, 0xe2e8f0);
      drawIsoBox(g, 2.4, 0.6, 1.3, 2.2, 3.5, hpH * 0.72, 0xbae6fd, 0xf8fafc, 0xe2e8f0);
      drawDetailedFacade(g, 0.3, 0.3, 2.5, 2.5, 5, hpH, 4, 0x7dd3fc, 0x0284c7, true);

      // Emergency Drop-Off Canopy + Parked Ambulance!
      drawIsoBox(g, 0.6, 2.8, 1.6, 0.65, 15, 3.5, 0xef4444, 0xffffff, 0xe2e8f0);
      drawIsoBox(g, 0.4, 2.85, 3.2, 0.95, 3.5, 0.6, 0x334155, 0x334155, 0x334155, 0);
      drawParkedMiniVehicle(g, 2.45, 3.05, 4, 'ambulance');

      // Bold 3D Red Cross + Rooftop Helipad
      const hc = gridToIso(1.55, 1.55);
      const hy = hc.y - 4 - hpH;
      g.ellipse(hc.x, hy, 15, 7.5).fill({ color: 0x0284c7 }).stroke({ width: 1.5, color: 0xffffff });
      const crossPt = gridToIso(1.55, 2.82);
      const cy = crossPt.y - hpH + 8;
      g.circle(crossPt.x, cy, 7.5).fill({ color: 0xffffff }).stroke({ width: 1, color: 0xef4444 });
      g.rect(crossPt.x - 4.8, cy - 1.6, 9.6, 3.2).fill({ color: 0xef4444 });
      g.rect(crossPt.x - 1.6, cy - 4.8, 3.2, 9.6).fill({ color: 0xef4444 });
      break;
    }

    // 17. WIND TURBINE POWER STATION (Substation + Tapered Pylon + 3 Rotating Blades)
    case 'wind_turbine': {
      // Concrete foundation + green eco transformer box
      drawIsoBox(g, 0.55, 0.55, 0.9, 0.9, 3.5, 4, 0xcbd5e1, 0x94a3b8, 0x64748b);
      drawIsoBox(g, 0.18, 1.25, 0.52, 0.52, 3.5, 9, 0x10b981, 0xd1fae5, 0xa7f3d0);

      const center = gridToIso(1.0, 1.0);
      const mastH = 56 + level * 6;
      const hubY = center.y - mastH - 8;
      g.poly([
        center.x - 5.2,
        center.y - 7.5,
        center.x + 5.2,
        center.y - 7.5,
        center.x + 2.2,
        hubY,
        center.x - 2.2,
        hubY
      ]).fill({ color: 0xf8fafc }).stroke({ width: 0.8, color: 0x94a3b8 });

      const bladeLen = 26 + level * 3;
      for (let i = 0; i < 3; i++) {
        const angle = animPhase * 2.2 + (i * Math.PI * 2) / 3;
        const bx = center.x + Math.cos(angle) * bladeLen;
        const by = hubY + Math.sin(angle) * bladeLen * 0.72;
        const perpX = -Math.sin(angle) * 2.2;
        const perpY = Math.cos(angle) * 1.6;
        g.poly([center.x - perpX, hubY - perpY, center.x + perpX, hubY + perpY, bx, by]).fill({
          color: 0xffffff
        }).stroke({ width: 0.8, color: 0xbae6fd });
      }
      g.circle(center.x, hubY, 4.8).fill({ color: 0x0284c7 }).stroke({ width: 1.2, color: 0xffffff });
      break;
    }

    // 18. TRAIN STATION TERMINAL (Victorian Brick Hall + Steel Platform Canopy + Cargo)
    case 'train_station': {
      const tsH = 28 + lvBonusH * 0.5;
      // Passenger Platform Deck with yellow safety stripe along back rail
      drawIsoBox(g, 0.1, 0.1, w - 0.2, 0.85, 3.5, 4, 0x94a3b8, 0x64748b, 0x475569);
      const sA = gridToIso(0.15, 0.18);
      const sB = gridToIso(w - 0.15, 0.18);
      g.moveTo(sA.x, sA.y - 7.8).lineTo(sB.x, sB.y - 7.8).stroke({ width: 2.2, color: 0xfacc15 });

      // Platform Steel Canopy Roof
      drawIsoBox(g, 0.2, 0.15, w - 0.4, 0.75, 22, 2.5, 0x334155, 0x475569, 0x1e293b);

      // Main Brick Station Hall
      drawIsoBox(g, 0.55, 0.95, 2.9, 1.75, 3.5, tsH, 0x334155, 0xb91c1c, 0x991b1b);
      drawDetailedFacade(g, 0.55, 0.95, 2.9, 1.75, 4, tsH, 2, 0xfef08a, 0xf8fafc, true);
      drawGableRoof(g, 0.5, 0.9, 3.0, 1.85, 3.5 + tsH, 12, 0x334155, 'x');
      break;
    }

    // 19. SEA PORT TERMINAL (Harbor Gantry Crane + Colorful Shipping Containers + Warehouse!)
    case 'sea_port': {
      // Concrete Harbor Quay Deck
      drawIsoBox(g, 0.08, 0.08, w - 0.16, h - 0.16, 3.5, 3, 0x94a3b8, 0x64748b, 0x475569);
      // Blue Port Customs Warehouse
      drawIsoBox(g, 0.25, 0.25, 1.9, 1.55, 6.5, 24 + lvBonusH * 0.4, 0x0369a1, 0xe0f2fe, 0xbae6fd);
      drawGableRoof(g, 0.22, 0.22, 1.96, 1.61, 30.5 + lvBonusH * 0.4, 8, 0x0284c7, 'x');

      // Stacked Colorful Shipping Containers!
      drawIsoBox(g, 2.45, 0.35, 1.2, 0.55, 6.5, 10, 0xef4444, 0xdc2626, 0x991b1b);
      drawIsoBox(g, 2.45, 0.35, 1.2, 0.55, 16.5, 10, 0x3b82f6, 0x2563eb, 0x1d4ed8);
      drawIsoBox(g, 2.45, 1.05, 1.2, 0.55, 6.5, 10, 0x10b981, 0x059669, 0x047857);

      // Towering Orange Harbor Gantry Crane along front waterfront!
      const cL = gridToIso(0.7, 3.3);
      const cR = gridToIso(2.9, 3.3);
      const craneH = 52;
      g.moveTo(cL.x, cL.y - 6.5).lineTo(cL.x, cL.y - craneH).stroke({ width: 3.5, color: 0xf97316 });
      g.moveTo(cR.x, cR.y - 6.5).lineTo(cR.x, cR.y - craneH).stroke({ width: 3.5, color: 0xf97316 });
      g.moveTo(cL.x - 10, cL.y - craneH)
        .lineTo(cR.x + 22, cR.y - craneH - 8)
        .stroke({ width: 4, color: 0xea580c });
      break;
    }

    // 20. PLAZA FOUNTAIN (Octagonal Basin + 3-Tiered Cascading Water Jets)
    case 'fountain': {
      drawIsoBox(g, 0.15, 0.15, w - 0.3, h - 0.3, 3.5, 6, 0x38bdf8, 0xf1f5f9, 0xcbd5e1);
      const center = gridToIso(w / 2, h / 2);
      g.ellipse(center.x, center.y - 10, 21, 10.5).fill({ color: 0x0ea5e9 }).stroke({ width: 2, color: 0xf8fafc });
      drawIsoCylinder(g, w / 2, h / 2, 5, 10, 10, 0xe2e8f0, 0xffffff);
      g.ellipse(center.x, center.y - 20, 10, 5).fill({ color: 0x38bdf8 }).stroke({ width: 1.4, color: 0xffffff });
      const jetH = 12 + Math.sin(animPhase * 4.5) * 3;
      g.moveTo(center.x, center.y - 20)
        .lineTo(center.x, center.y - 20 - jetH)
        .stroke({ width: 3, color: 0xe0f2fe, alpha: 0.92 });
      g.circle(center.x, center.y - 20 - jetH, 3.8).fill({ color: 0xffffff, alpha: 0.9 });
      break;
    }

    // 21. FLORAL GARDEN PARK (Stone Path + Wooden Bench + Blossom Tree + Streetlamp)
    case 'park': {
      drawIsoBox(g, 0.25, 0.08, 0.5, 0.84, 3.5, 1, 0xe2e8f0, 0xcbd5e1, 0x94a3b8, 0);
      // Park Bench
      drawIsoBox(g, 0.15, 0.62, 0.32, 0.16, 4.5, 3.5, 0xb45309, 0x92400e, 0x78350f);
      // Blossom Tree
      const c = gridToIso(0.62, 0.38);
      g.moveTo(c.x, c.y - 4).lineTo(c.x, c.y - 16).stroke({ width: 3.5, color: 0x78350f });
      g.circle(c.x - 5, c.y - 19, 7.5).fill({ color: 0x16a34a });
      g.circle(c.x + 5, c.y - 19, 7.5).fill({ color: 0x15803d });
      g.circle(c.x, c.y - 23, 9.5).fill({ color: 0x22c55e });
      g.circle(c.x - 3, c.y - 22, 2.2).fill({ color: accentColor });
      g.circle(c.x + 3, c.y - 24, 2.2).fill({ color: 0xfacc15 });
      break;
    }

    // 22. GOLDEN STATUE & SUN OBELISK WONDER
    case 'statue':
    case 'landmark_tower': {
      const isWonder = archetype === 'landmark_tower';
      // Stepped Marble Monument Plinth
      drawIsoBox(g, 0.2, 0.2, w - 0.4, h - 0.4, 3.5, 8, 0xf8fafc, 0xe2e8f0, 0xcbd5e1);
      drawIsoBox(g, 0.45, 0.45, w - 0.9, h - 0.9, 11.5, 10, 0xffffff, 0xe2e8f0, 0x94a3b8);

      const topC = gridToIso(w / 2, h / 2);
      if (isWonder) {
        // Soaring Golden Obelisk + Panoramic Sky Ring + Radiant Sun Crown!
        const spH = 88 + lvBonusH * 1.2;
        drawIsoBox(g, w * 0.36, h * 0.36, w * 0.28, h * 0.28, 21.5, spH, 0xfacc15, 0xfbbf24, 0xd97706);
        drawIsoCylinder(g, w / 2, h / 2, 18, 21.5 + spH * 0.72, 9, 0x0284c7, 0xbae6fd);
        const sunY = topC.y - 28 - spH;
        g.circle(topC.x, sunY, 12).fill({ color: 0xfacc15 }).stroke({ width: 2.5, color: 0xfef08a });
      } else {
        // Heroic Golden Statue Figure on Pedestal
        drawIsoCylinder(g, w / 2, h / 2, 5.5, 21.5, 16, 0xd97706, 0xfacc15);
        const figY = topC.y - 38;
        g.poly([topC.x - 5, figY, topC.x + 5, figY, topC.x + 3.5, figY - 14, topC.x - 3.5, figY - 14]).fill({
          color: 0xfacc15
        });
        g.circle(topC.x, figY - 18, 4.2).fill({ color: 0xfef08a });
      }
      break;
    }
  }
}

export function drawObstacleArt(g: Graphics, kind: ObstacleKind): void {
  const c = gridToIso(0.5, 0.5);
  g.ellipse(c.x, c.y, TILE_W * 0.22, TILE_H * 0.22).fill({ color: 0x0f172a, alpha: 0.18 });

  if (kind === 'pine') {
    g.moveTo(c.x, c.y).lineTo(c.x, c.y - 12).stroke({ width: 4, color: 0x78350f });
    for (let t = 0; t < 3; t++) {
      const baseY = c.y - 8 - t * 9;
      const halfW = 13 - t * 2.8;
      g.poly([c.x - halfW, baseY, c.x + halfW, baseY, c.x, baseY - 15]).fill({
        color: t % 2 === 0 ? 0x15803d : 0x166534
      });
    }
  } else if (kind === 'oak') {
    g.moveTo(c.x, c.y).lineTo(c.x, c.y - 14).stroke({ width: 4.5, color: 0x78350f });
    g.circle(c.x - 6, c.y - 20, 9).fill({ color: 0x16a34a });
    g.circle(c.x + 6, c.y - 19, 8.5).fill({ color: 0x15803d });
    g.circle(c.x, c.y - 25, 10.5).fill({ color: 0x22c55e });
  } else if (kind === 'boulder') {
    drawIsoBox(g, 0.2, 0.2, 0.6, 0.6, 0, 12, 0x94a3b8, 0x64748b, 0x475569, 0.2);
    drawIsoBox(g, 0.32, 0.3, 0.35, 0.35, 12, 5, 0xcbd5e1, 0x94a3b8, 0x64748b, 0.15);
  } else {
    g.circle(c.x, c.y - 5, 8).fill({ color: 0x22c55e });
    g.circle(c.x - 3, c.y - 7, 2.5).fill({ color: 0xf472b6 });
    g.circle(c.x + 3, c.y - 6, 2.5).fill({ color: 0xfacc15 });
  }
}
