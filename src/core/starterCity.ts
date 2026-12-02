import { CHUNK_SIZE, GRID_CHUNKS, GRID_SIZE } from './catalog';
import { recomputeRoadConnectivity } from './formulas';
import { CitySaveState, MapObstacle, NeighborCity, ObstacleKind, PlacedBuilding } from './types';

function createInitialNeighbors(): NeighborCity[] {
  return [
    {
      id: 'neighbor_samantha',
      name: 'Villa Samantha',
      mayorName: 'Samantha',
      avatarRole: 'samantha',
      level: 8,
      townHallLevel: 3,
      description: 'Una pintoresca villa florida llena de cafeterías y jardines soleados.',
      dailyHelpsRemaining: 5,
      franchiseSlot: { x: 26, y: 24 },
      buildings: [
        { uid: 'sam_th', defId: 'town_hall', x: 28, y: 28, level: 3, helpedToday: false },
        { uid: 'sam_r1', defId: 'road', x: 27, y: 28, level: 1, helpedToday: false },
        { uid: 'sam_r2', defId: 'road', x: 27, y: 29, level: 1, helpedToday: false },
        { uid: 'sam_r3', defId: 'road', x: 27, y: 30, level: 1, helpedToday: false },
        { uid: 'sam_r4', defId: 'road', x: 27, y: 31, level: 1, helpedToday: false },
        { uid: 'sam_r5', defId: 'road', x: 27, y: 27, level: 1, helpedToday: false },
        { uid: 'sam_r6', defId: 'road', x: 27, y: 26, level: 1, helpedToday: false },
        { uid: 'sam_r7', defId: 'road', x: 28, y: 32, level: 1, helpedToday: false },
        { uid: 'sam_r8', defId: 'road', x: 29, y: 32, level: 1, helpedToday: false },
        { uid: 'sam_r9', defId: 'road', x: 30, y: 32, level: 1, helpedToday: false },
        { uid: 'sam_r10', defId: 'road', x: 31, y: 32, level: 1, helpedToday: false },
        { uid: 'sam_b1', defId: 'coffee_shop', x: 25, y: 28, level: 3, helpedToday: false },
        { uid: 'sam_b2', defId: 'bakery', x: 25, y: 30, level: 2, helpedToday: false },
        { uid: 'sam_b3', defId: 'suburban_villa', x: 28, y: 33, level: 2, helpedToday: false },
        { uid: 'sam_b4', defId: 'suburban_villa', x: 30, y: 33, level: 3, helpedToday: false },
        { uid: 'sam_b5', defId: 'elementary_school', x: 32, y: 29, level: 2, helpedToday: false },
        { uid: 'sam_b6', defId: 'plaza_fountain', x: 25, y: 26, level: 1, helpedToday: false },
        { uid: 'sam_b7', defId: 'farm_plot', x: 22, y: 28, level: 2, helpedToday: false },
        { uid: 'sam_b8', defId: 'farm_plot', x: 22, y: 30, level: 2, helpedToday: false }
      ]
    },
    {
      id: 'neighbor_charlie',
      name: 'Estación Central Charlie',
      mayorName: 'Conductor Charlie',
      avatarRole: 'charlie',
      level: 14,
      townHallLevel: 4,
      description: 'Capital ferroviaria e industrial famosa por su logística impecable.',
      dailyHelpsRemaining: 5,
      franchiseSlot: { x: 33, y: 26 },
      buildings: [
        { uid: 'ch_th', defId: 'town_hall', x: 28, y: 28, level: 4, helpedToday: false },
        { uid: 'ch_r1', defId: 'road', x: 27, y: 28, level: 1, helpedToday: false },
        { uid: 'ch_r2', defId: 'road', x: 27, y: 29, level: 1, helpedToday: false },
        { uid: 'ch_r3', defId: 'road', x: 27, y: 30, level: 1, helpedToday: false },
        { uid: 'ch_r4', defId: 'road', x: 27, y: 31, level: 1, helpedToday: false },
        { uid: 'ch_r5', defId: 'road', x: 28, y: 27, level: 1, helpedToday: false },
        { uid: 'ch_r6', defId: 'road', x: 29, y: 27, level: 1, helpedToday: false },
        { uid: 'ch_r7', defId: 'road', x: 30, y: 27, level: 1, helpedToday: false },
        { uid: 'ch_r8', defId: 'road', x: 31, y: 27, level: 1, helpedToday: false },
        { uid: 'ch_r9', defId: 'road', x: 32, y: 27, level: 1, helpedToday: false },
        { uid: 'ch_ts', defId: 'train_station', x: 28, y: 24, level: 3, helpedToday: false },
        { uid: 'ch_b1', defId: 'burger_diner', x: 24, y: 28, level: 3, helpedToday: false },
        { uid: 'ch_b2', defId: 'grand_cinema', x: 24, y: 31, level: 2, helpedToday: false },
        { uid: 'ch_b3', defId: 'urban_apartments', x: 32, y: 29, level: 3, helpedToday: false },
        { uid: 'ch_b4', defId: 'goods_barn', x: 28, y: 33, level: 3, helpedToday: false },
        { uid: 'ch_b5', defId: 'wind_turbine', x: 35, y: 29, level: 2, helpedToday: false }
      ]
    }
  ];
}

export function createStarterCity(now = Date.now()): CitySaveState {
  // Center 4 chunks unlocked: (2,2), (2,3), (3,2), (3,3) => tiles x: 20..39, y: 20..39
  const unlockedZones = ['2,2', '2,3', '3,2', '3,3'];

  const buildings: PlacedBuilding[] = [
    // Town Hall at center (28, 26) [4x4 -> 28..31, 26..29]
    {
      uid: 'b_town_hall',
      defId: 'town_hall',
      x: 28,
      y: 26,
      level: 1,
      state: 'idle',
      stateStartedAt: now,
      stateEndsAt: now,
      connectedToRoad: true,
      masteryPoints: 0
    },
    // 2 Initial Builder Huts (Clash of Clans style!)
    {
      uid: 'b_hut_1',
      defId: 'builder_hut',
      x: 33,
      y: 26,
      level: 1,
      state: 'idle',
      stateStartedAt: now,
      stateEndsAt: now,
      connectedToRoad: true,
      masteryPoints: 0
    },
    {
      uid: 'b_hut_2',
      defId: 'builder_hut',
      x: 33,
      y: 28,
      level: 1,
      state: 'idle',
      stateStartedAt: now,
      stateEndsAt: now,
      connectedToRoad: true,
      masteryPoints: 0
    },
    // Cozy starter Cottage (ready to collect rent immediately for instant satisfaction!)
    {
      uid: 'b_cottage_1',
      defId: 'cottage',
      x: 25,
      y: 27,
      level: 1,
      state: 'ready',
      stateStartedAt: now - 30000,
      stateEndsAt: now,
      connectedToRoad: true,
      masteryPoints: 0
    },
    // Starter Bakery (ready to sell or stocked!)
    {
      uid: 'b_bakery_1',
      defId: 'bakery',
      x: 25,
      y: 31,
      level: 1,
      state: 'ready',
      stateStartedAt: now - 30000,
      stateEndsAt: now,
      connectedToRoad: true,
      masteryPoints: 0
    },
    // Starter Goods Barn
    {
      uid: 'b_barn_1',
      defId: 'goods_barn',
      x: 31,
      y: 31,
      level: 1,
      state: 'idle',
      stateStartedAt: now,
      stateEndsAt: now,
      connectedToRoad: true,
      masteryPoints: 0
    },
    // 2 Starter Farm Plots (one ripe with strawberries!)
    {
      uid: 'b_farm_1',
      defId: 'farm_plot',
      x: 22,
      y: 27,
      level: 1,
      state: 'ready',
      cropId: 'strawberry',
      stateStartedAt: now - 25000,
      stateEndsAt: now,
      connectedToRoad: true,
      masteryPoints: 0
    },
    {
      uid: 'b_farm_2',
      defId: 'farm_plot',
      x: 22,
      y: 29,
      level: 1,
      state: 'idle',
      stateStartedAt: now,
      stateEndsAt: now,
      connectedToRoad: true,
      masteryPoints: 0
    },
    // Starter Fountain decoration giving bonus to Cottage & Bakery
    {
      uid: 'b_fountain_1',
      defId: 'plaza_fountain',
      x: 25,
      y: 29,
      level: 1,
      state: 'idle',
      stateStartedAt: now,
      stateEndsAt: now,
      connectedToRoad: true,
      masteryPoints: 0
    }
  ];

  // Add initial L-shaped Main Avenue connecting Town Hall, Cottage, Bakery, and Barn
  const roadCoords: [number, number][] = [
    [27, 26],
    [27, 27],
    [27, 28],
    [27, 29],
    [27, 30],
    [27, 31],
    [27, 32],
    [28, 30],
    [29, 30],
    [30, 30],
    [31, 30],
    [32, 30],
    [33, 30]
  ];

  roadCoords.forEach(([rx, ry], idx) => {
    buildings.push({
      uid: `b_road_init_${idx}`,
      defId: 'road',
      x: rx,
      y: ry,
      level: 1,
      state: 'idle',
      stateStartedAt: now,
      stateEndsAt: now,
      connectedToRoad: true,
      masteryPoints: 0
    });
  });

  recomputeRoadConnectivity(buildings);

  // Generate scenic obstacles (trees, rocks, flower bushes) in outer edges & locked zones
  const occupied = new Set<string>();
  for (const b of buildings) {
    for (let dx = -1; dx <= 4; dx++) {
      for (let dy = -1; dy <= 4; dy++) {
        occupied.add(`${b.x + dx},${b.y + dy}`);
      }
    }
  }

  const obstacles: MapObstacle[] = [];
  const kinds: ObstacleKind[] = ['pine', 'oak', 'boulder', 'flower_bush'];
  let seed = 133742;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let cx = 0; cx < GRID_CHUNKS; cx++) {
    for (let cy = 0; cy < GRID_CHUNKS; cy++) {
      const isCenter = cx >= 2 && cx <= 3 && cy >= 2 && cy <= 3;
      const count = isCenter ? 4 : 11;
      for (let i = 0; i < count; i++) {
        const ox = cx * CHUNK_SIZE + Math.floor(rand() * CHUNK_SIZE);
        const oy = cy * CHUNK_SIZE + Math.floor(rand() * CHUNK_SIZE);
        // Leave coastal strip (y >= 56) & northern rail (y <= 2) clear
        if (oy <= 2 || oy >= GRID_SIZE - 4) continue;
        // Leave center plaza clean
        if (ox >= 21 && ox <= 35 && oy >= 24 && oy <= 34) continue;
        const key = `${ox},${oy}`;
        if (occupied.has(key)) continue;
        occupied.add(key);

        const kind = kinds[Math.floor(rand() * kinds.length)];
        obstacles.push({
          uid: `obs_${cx}_${cy}_${i}`,
          kind,
          x: ox,
          y: oy,
          clearCostCoins: kind === 'boulder' ? 45 : 20
        });
      }
    }
  }

  const today = new Date(now).toISOString().slice(0, 10);

  return {
    version: 1,
    cityName: 'Nueva Esperanza',
    coins: 950,
    goods: 120,
    cash: 30,
    energy: 30,
    lastEnergyTickAt: now,
    xp: 0,
    mayorLevel: 1,
    zoningPermits: 2,
    reputationHearts: 5,
    buildersTotal: 2,
    unlockedZones,
    buildings,
    obstacles,
    completedQuests: [],
    stats: {
      totalCropsHarvested: 0,
      totalBusinessesCollected: 0,
      totalNeighborHelps: 0,
      totalTrainsSent: 0
    },
    activeTrain: null,
    activeShip: null,
    neighbors: createInitialNeighbors(),
    lastNeighborResetDay: today,
    lastSavedAt: now
  };
}
