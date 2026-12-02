import {
  BASE_COINS_CAP,
  BASE_ENERGY_CAP,
  BASE_GOODS_CAP,
  BASE_POPULATION_CAP,
  BUILDINGS_CATALOG,
  CHUNK_SIZE,
  GRID_SIZE,
  MAX_DECORATION_BONUS_PCT
} from './catalog';
import { BuildingDefinition, CitySaveState, PlacedBuilding } from './types';

export function xpRequiredForLevel(mayorLevel: number): number {
  return Math.floor(80 * Math.pow(mayorLevel, 1.38));
}

export function getTownHallLevel(state: CitySaveState): number {
  const th = state.buildings.find((b) => b.defId === 'town_hall');
  return th ? th.level : 1;
}

export function getMasteryStars(def: BuildingDefinition, points: number): 0 | 1 | 2 | 3 {
  if (!def.masteryThresholds) return 0;
  const [bronze, silver, gold] = def.masteryThresholds;
  if (points >= gold) return 3;
  if (points >= silver) return 2;
  if (points >= bronze) return 1;
  return 0;
}

export function getMasteryMultiplier(stars: 0 | 1 | 2 | 3): number {
  switch (stars) {
    case 3:
      return 1.5;
    case 2:
      return 1.25;
    case 1:
      return 1.1;
    default:
      return 1.0;
  }
}

export function getUpgradeCostCoins(def: BuildingDefinition, currentLevel: number): number {
  const mult = def.upgradeCostMultiplier ?? 1.75;
  return Math.floor(def.baseCostCoins * Math.pow(mult, currentLevel));
}

export function getUpgradeTimeSec(def: BuildingDefinition, currentLevel: number): number {
  const mult = def.upgradeTimeMultiplier ?? 1.65;
  return Math.max(8, Math.floor(def.buildTimeSec * Math.pow(mult, currentLevel)));
}

export function getLevelStatMultiplier(level: number): number {
  // Each level boosts yield/population substantially like Clash of Clans
  return 1 + (level - 1) * 0.45;
}

export function getBuildingPopulation(b: PlacedBuilding): number {
  const def = BUILDINGS_CATALOG[b.defId];
  if (!def?.population) return 0;
  if (b.state === 'constructing') return 0;
  if (def.requiresRoad && !b.connectedToRoad) return 0;
  return Math.round(def.population * getLevelStatMultiplier(b.level));
}

export interface CityDerivedCaps {
  populationActive: number;
  populationCap: number;
  coinsCap: number;
  goodsCap: number;
  energyCap: number;
  buildersTotal: number;
  buildersBusy: number;
  populationSpeedBonus: number;
}

export function computeCityCaps(state: CitySaveState): CityDerivedCaps {
  let populationActive = 0;
  let populationCap = BASE_POPULATION_CAP;
  let coinsCap = BASE_COINS_CAP;
  let goodsCap = BASE_GOODS_CAP;
  let energyCap = BASE_ENERGY_CAP + Math.floor((state.mayorLevel - 1) * 1.5);
  let buildersBusy = 0;
  let extraHuts = 0;

  for (const b of state.buildings) {
    const def = BUILDINGS_CATALOG[b.defId];
    if (!def) continue;

    if ((b.state === 'constructing' || b.state === 'upgrading') && b.assignedBuilder) {
      buildersBusy++;
    }

    if (b.defId === 'builder_hut' && b.state !== 'constructing') {
      extraHuts++;
    }

    // Constructing buildings don't grant caps yet; upgrading ones retain their current level bonus
    if (b.state === 'constructing') continue;

    populationActive += getBuildingPopulation(b);

    const activeOk = !def.requiresRoad || b.connectedToRoad;
    const mult = getLevelStatMultiplier(b.level);

    if (activeOk && def.populationCapBonus) {
      populationCap += Math.round(def.populationCapBonus * mult);
    }
    if (activeOk && def.coinsCapBonus) {
      coinsCap += Math.round(def.coinsCapBonus * mult);
    }
    if (activeOk && def.goodsCapBonus) {
      goodsCap += Math.round(def.goodsCapBonus * mult);
    }
    if (def.energyCapBonus) {
      energyCap += def.energyCapBonus * b.level;
    }
  }

  // Base 2 builders + extra builder huts beyond the initial 2
  const buildersTotal = Math.max(state.buildersTotal, 2 + Math.max(0, extraHuts - 2));

  // Higher active population speeds up business sales up to +40%!
  const popRatio = Math.min(1, populationActive / Math.max(50, populationCap * 0.85));
  const populationSpeedBonus = 1 + popRatio * 0.35;

  return {
    populationActive,
    populationCap,
    coinsCap,
    goodsCap,
    energyCap,
    buildersTotal,
    buildersBusy,
    populationSpeedBonus
  };
}

/**
 * Computes Chebyshev edge-to-edge distance between two footprints
 */
export function rectChebyshevDistance(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number
): number {
  const dx = Math.max(0, ax - (bx + bw - 1), bx - (ax + aw - 1));
  const dy = Math.max(0, ay - (by + bh - 1), by - (ay + ah - 1));
  return Math.max(dx, dy);
}

/**
 * Computes Decoration payout bonus % for a placed building
 */
export function getDecorationBonusPct(target: PlacedBuilding, allBuildings: PlacedBuilding[]): number {
  const tDef = BUILDINGS_CATALOG[target.defId];
  if (!tDef || (tDef.category !== 'residential' && tDef.category !== 'business')) {
    return 0;
  }

  let bonusSum = 0;
  for (const other of allBuildings) {
    if (other.uid === target.uid || other.state === 'constructing') continue;
    const oDef = BUILDINGS_CATALOG[other.defId];
    if (!oDef?.bonusPercent) continue;

    const radius = oDef.bonusRadius ?? 3;
    const dist = rectChebyshevDistance(
      target.x,
      target.y,
      tDef.width,
      tDef.height,
      other.x,
      other.y,
      oDef.width,
      oDef.height
    );
    if (dist <= radius) {
      bonusSum += Math.round(oDef.bonusPercent * getLevelStatMultiplier(other.level));
    }
  }

  return Math.min(MAX_DECORATION_BONUS_PCT, bonusSum);
}

export function getResidentialPayout(target: PlacedBuilding, allBuildings: PlacedBuilding[]): number {
  const def = BUILDINGS_CATALOG[target.defId];
  if (!def?.rentCoins) return 0;
  const levelMult = getLevelStatMultiplier(target.level);
  const decorMult = 1 + getDecorationBonusPct(target, allBuildings) / 100;
  const stars = getMasteryStars(def, target.masteryPoints);
  const masteryMult = getMasteryMultiplier(stars);
  return Math.round(def.rentCoins * levelMult * decorMult * masteryMult);
}

export function getBusinessGoodsCost(target: PlacedBuilding): number {
  const def = BUILDINGS_CATALOG[target.defId];
  if (!def?.goodsRequired) return 0;
  return Math.round(def.goodsRequired * (1 + (target.level - 1) * 0.35));
}

export function getBusinessPayout(target: PlacedBuilding, allBuildings: PlacedBuilding[]): number {
  const def = BUILDINGS_CATALOG[target.defId];
  if (!def?.revenueCoins) return 0;
  const levelMult = getLevelStatMultiplier(target.level);
  const decorMult = 1 + getDecorationBonusPct(target, allBuildings) / 100;
  const stars = getMasteryStars(def, target.masteryPoints);
  const masteryMult = getMasteryMultiplier(stars);
  return Math.round(def.revenueCoins * levelMult * decorMult * masteryMult);
}

export function isZoneUnlocked(unlockedZones: Set<string>, tileX: number, tileY: number): boolean {
  if (tileX < 0 || tileY < 0 || tileX >= GRID_SIZE || tileY >= GRID_SIZE) return false;
  const cx = Math.floor(tileX / CHUNK_SIZE);
  const cy = Math.floor(tileY / CHUNK_SIZE);
  return unlockedZones.has(`${cx},${cy}`);
}

/**
 * Recomputes BFS road connectivity starting from all road tiles adjacent to Town Hall.
 * Any building requiring road must touch at least one connected road tile!
 */
export function recomputeRoadConnectivity(buildings: PlacedBuilding[]): Set<string> {
  const roadTileSet = new Set<string>();
  let townHall: PlacedBuilding | undefined;

  for (const b of buildings) {
    if (b.defId === 'road') {
      roadTileSet.add(`${b.x},${b.y}`);
    } else if (b.defId === 'town_hall') {
      townHall = b;
    }
  }

  const reachableRoads = new Set<string>();
  const queue: [number, number][] = [];

  if (townHall) {
    const thDef = BUILDINGS_CATALOG.town_hall;
    // Check perimeter around Town Hall
    for (let x = townHall.x - 1; x <= townHall.x + thDef.width; x++) {
      for (let y = townHall.y - 1; y <= townHall.y + thDef.height; y++) {
        // Exclude corners (must share an edge)
        const outsideX = x < townHall.x || x >= townHall.x + thDef.width;
        const outsideY = y < townHall.y || y >= townHall.y + thDef.height;
        if (outsideX && outsideY) continue;
        const key = `${x},${y}`;
        if (roadTileSet.has(key) && !reachableRoads.has(key)) {
          reachableRoads.add(key);
          queue.push([x, y]);
        }
      }
    }
  }

  // BFS along 4 cardinal directions
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1]
  ];
  let head = 0;
  while (head < queue.length) {
    const [cx, cy] = queue[head++];
    for (const [dx, dy] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      const nKey = `${nx},${ny}`;
      if (roadTileSet.has(nKey) && !reachableRoads.has(nKey)) {
        reachableRoads.add(nKey);
        queue.push([nx, ny]);
      }
    }
  }

  // Mark buildings
  for (const b of buildings) {
    const def = BUILDINGS_CATALOG[b.defId];
    if (!def) continue;
    if (!def.requiresRoad) {
      b.connectedToRoad = true;
      continue;
    }
    let connected = false;
    for (let x = b.x - 1; x <= b.x + def.width && !connected; x++) {
      for (let y = b.y - 1; y <= b.y + def.height && !connected; y++) {
        const outsideX = x < b.x || x >= b.x + def.width;
        const outsideY = y < b.y || y >= b.y + def.height;
        if (outsideX && outsideY) continue;
        if (reachableRoads.has(`${x},${y}`)) {
          connected = true;
        }
      }
    }
    b.connectedToRoad = connected;
  }

  return reachableRoads;
}

/**
 * Computes 4-bit road neighbor mask: N(1) + E(2) + S(4) + W(8)
 * In grid coordinates: N = (x, y-1), E = (x+1, y), S = (x, y+1), W = (x-1, y)
 */
export function getRoadBitmask(x: number, y: number, roadTiles: Set<string>): number {
  let mask = 0;
  if (roadTiles.has(`${x},${y - 1}`)) mask |= 1;
  if (roadTiles.has(`${x + 1},${y}`)) mask |= 2;
  if (roadTiles.has(`${x},${y + 1}`)) mask |= 4;
  if (roadTiles.has(`${x - 1},${y}`)) mask |= 8;
  return mask;
}
