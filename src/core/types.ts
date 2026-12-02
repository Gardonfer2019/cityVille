export type BuildingCategory =
  | 'residential'
  | 'business'
  | 'community'
  | 'farming'
  | 'decoration'
  | 'infrastructure'
  | 'obstacle';

export type CropId = 'strawberry' | 'wheat' | 'corn' | 'tomato' | 'pumpkin';

export interface CropDefinition {
  id: CropId;
  name: string;
  seedCostCoins: number;
  growTimeSec: number;
  freshWindowSec: number; // +25% Fresh Harvest bonus window
  goodsYield: number;
  xpReward: number;
  unlockTownHall: number;
  colorHex: number;
  accentHex: number;
  icon: string;
}

export interface BuildingDefinition {
  id: string;
  name: string;
  category: BuildingCategory;
  description: string;
  width: number;
  height: number;
  unlockTownHall: number;
  /** Max allowed instances indexed by Town Hall level (index 0 = TH1, index 5 = TH6) */
  maxCountByTH: [number, number, number, number, number, number];
  requiresRoad: boolean;
  requiresBuilder: boolean;
  isRoad?: boolean;
  isTownHall?: boolean;
  isTrainStation?: boolean;
  isSeaPort?: boolean;
  baseCostCoins: number;
  baseCostCash?: number;
  buildTimeSec: number;
  maxLevel: number;
  upgradeCostMultiplier?: number; // default 1.75
  upgradeTimeMultiplier?: number; // default 1.65

  // Residential stats (base at level 1)
  population?: number;
  rentCoins?: number;
  rentCycleSec?: number;

  // Business stats (base at level 1)
  goodsRequired?: number;
  revenueCoins?: number;
  saleCycleSec?: number;

  // Community / Storage / Energy stats (base at level 1)
  populationCapBonus?: number;
  energyCapBonus?: number;
  coinsCapBonus?: number;
  goodsCapBonus?: number;

  // Decoration stats
  bonusPercent?: number;
  bonusRadius?: number;

  // Mastery thresholds [Bronze, Silver, Gold]
  masteryThresholds?: [number, number, number];

  xpBuildReward: number;
  xpActionReward: number;

  // Visual styling hints for our stylized isometric art generator
  visualStyle: {
    roofColor: number;
    wallColor: number;
    accentColor: number;
    baseHeight: number; // isometric extrusion in px at level 1
    archetype:
      | 'town_hall'
      | 'cottage'
      | 'suburban'
      | 'apartment'
      | 'skyscraper'
      | 'bakery'
      | 'coffee'
      | 'burger'
      | 'cinema'
      | 'mall'
      | 'farm_plot'
      | 'barn'
      | 'bank'
      | 'police'
      | 'school'
      | 'hospital'
      | 'wind_turbine'
      | 'fountain'
      | 'park'
      | 'statue'
      | 'landmark_tower'
      | 'road'
      | 'train_station'
      | 'sea_port'
      | 'builder_hut';
  };
}

export type EntityState =
  | 'constructing'
  | 'upgrading'
  | 'idle'
  | 'working'
  | 'ready'
  | 'out_of_stock';

export interface PlacedBuilding {
  uid: string;
  defId: string;
  x: number;
  y: number;
  level: number;
  state: EntityState;
  stateStartedAt: number;
  stateEndsAt: number;
  connectedToRoad: boolean;
  cropId?: CropId;
  masteryPoints: number;
  assignedBuilder?: boolean;
}

export type ObstacleKind = 'pine' | 'oak' | 'boulder' | 'flower_bush';

export interface MapObstacle {
  uid: string;
  kind: ObstacleKind;
  x: number;
  y: number;
  clearCostCoins: number;
}

export interface ZoneRequirement {
  cx: number;
  cy: number;
  name: string;
  minTownHall: number;
  minPopulation: number;
  permitsRequired: number;
  coinsRequired: number;
}

export interface TrainRouteDefinition {
  id: string;
  name: string;
  destination: string;
  durationSec: number;
  costCoins: number;
  goodsReward: number;
  xpReward: number;
  permitChance: number;
  minTownHall: number;
}

export interface ActiveDispatch {
  routeId: string;
  startedAt: number;
  endsAt: number;
  readyToClaim: boolean;
}

export type QuestObjectiveType =
  | 'build_count'
  | 'upgrade_building_level'
  | 'reach_population'
  | 'harvest_crops'
  | 'collect_business'
  | 'place_roads'
  | 'unlock_zones'
  | 'visit_neighbor'
  | 'send_train';

export interface QuestObjective {
  id: string;
  description: string;
  type: QuestObjectiveType;
  targetId?: string; // specific building defId or cropId if applicable
  requiredAmount: number;
}

export interface QuestDefinition {
  id: string;
  character: 'samantha' | 'charlie' | 'marina';
  title: string;
  dialogue: string;
  minTownHall: number;
  prerequisiteQuestId?: string;
  objectives: QuestObjective[];
  rewards: {
    coins?: number;
    goods?: number;
    xp?: number;
    cash?: number;
    energy?: number;
    permits?: number;
  };
}

export interface NeighborBuilding {
  uid: string;
  defId: string;
  x: number;
  y: number;
  level: number;
  helpedToday: boolean;
  isPlayerFranchise?: boolean;
}

export interface NeighborCity {
  id: string;
  name: string;
  mayorName: string;
  avatarRole: 'samantha' | 'charlie' | 'marina' | 'friend';
  level: number;
  townHallLevel: number;
  description: string;
  dailyHelpsRemaining: number;
  franchiseSlot: { x: number; y: number; installedDefId?: string; lastCollectedAt?: number };
  buildings: NeighborBuilding[];
}

export interface FloatingFXEvent {
  id: string;
  worldGridX: number;
  worldGridY: number;
  text: string;
  kind: 'coins' | 'goods' | 'xp' | 'energy' | 'cash' | 'permit' | 'info' | 'warning';
  createdAt: number;
}

export interface GameStatsCounters {
  totalCropsHarvested: number;
  totalBusinessesCollected: number;
  totalNeighborHelps: number;
  totalTrainsSent: number;
}

export interface CitySaveState {
  version: number;
  cityName: string;
  coins: number;
  goods: number;
  cash: number;
  energy: number;
  lastEnergyTickAt: number;
  xp: number;
  mayorLevel: number;
  zoningPermits: number;
  reputationHearts: number;
  buildersTotal: number;
  unlockedZones: string[]; // "cx,cy"
  buildings: PlacedBuilding[];
  obstacles: MapObstacle[];
  completedQuests: string[];
  stats: GameStatsCounters;
  activeTrain: ActiveDispatch | null;
  activeShip: ActiveDispatch | null;
  neighbors: NeighborCity[];
  lastNeighborResetDay: string;
  lastSavedAt: number;
}
