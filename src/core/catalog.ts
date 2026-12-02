import {
  BuildingDefinition,
  CropDefinition,
  CropId,
  QuestDefinition,
  TrainRouteDefinition,
  ZoneRequirement
} from './types';

export const GRID_CHUNKS = 6;
export const CHUNK_SIZE = 10;
export const GRID_SIZE = GRID_CHUNKS * CHUNK_SIZE; // 60x60 isometric grid

export const ENERGY_REGEN_MS = 180_000; // 1 Energy every 3 minutes (faster modern pacing)
export const BASE_ENERGY_CAP = 30;
export const BASE_COINS_CAP = 5_000;
export const BASE_GOODS_CAP = 300;
export const BASE_POPULATION_CAP = 40;
export const MAX_DECORATION_BONUS_PCT = 125;

export const CROPS_CATALOG: Record<CropId, CropDefinition> = {
  strawberry: {
    id: 'strawberry',
    name: 'Fresas Frescas',
    seedCostCoins: 15,
    growTimeSec: 20, // Agile early pacing!
    freshWindowSec: 90,
    goodsYield: 35,
    xpReward: 4,
    unlockTownHall: 1,
    colorHex: 0xef4444,
    accentHex: 0x22c55e,
    icon: 'strawberry'
  },
  wheat: {
    id: 'wheat',
    name: 'Trigo Dorado',
    seedCostCoins: 35,
    growTimeSec: 60,
    freshWindowSec: 240,
    goodsYield: 75,
    xpReward: 8,
    unlockTownHall: 1,
    colorHex: 0xfacc15,
    accentHex: 0xca8a04,
    icon: 'wheat'
  },
  corn: {
    id: 'corn',
    name: 'Maíz Dulce',
    seedCostCoins: 75,
    growTimeSec: 180,
    freshWindowSec: 600,
    goodsYield: 165,
    xpReward: 16,
    unlockTownHall: 2,
    colorHex: 0xfde047,
    accentHex: 0x16a34a,
    icon: 'corn'
  },
  tomato: {
    id: 'tomato',
    name: 'Tomates Orgánicos',
    seedCostCoins: 140,
    growTimeSec: 420,
    freshWindowSec: 1200,
    goodsYield: 320,
    xpReward: 28,
    unlockTownHall: 3,
    colorHex: 0xdc2626,
    accentHex: 0x15803d,
    icon: 'tomato'
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Calabaza Real',
    seedCostCoins: 260,
    growTimeSec: 900,
    freshWindowSec: 3600,
    goodsYield: 650,
    xpReward: 55,
    unlockTownHall: 4,
    colorHex: 0xf97316,
    accentHex: 0x166534,
    icon: 'pumpkin'
  }
};

export const BUILDINGS_CATALOG: Record<string, BuildingDefinition> = {
  // ================= INFRASTRUCTURE & CORE =================
  town_hall: {
    id: 'town_hall',
    name: 'Ayuntamiento',
    category: 'community',
    description: 'El corazón cívico de tu ciudad. Mejóralo (estilo Clash of Clans) para desbloquear nuevas eras, edificios y capacidad máxima.',
    width: 4,
    height: 4,
    unlockTownHall: 1,
    maxCountByTH: [1, 1, 1, 1, 1, 1],
    requiresRoad: false,
    requiresBuilder: true,
    isTownHall: true,
    baseCostCoins: 1200,
    buildTimeSec: 30,
    maxLevel: 6,
    upgradeCostMultiplier: 2.4,
    upgradeTimeMultiplier: 2.0,
    populationCapBonus: 60,
    coinsCapBonus: 6000,
    goodsCapBonus: 250,
    energyCapBonus: 3,
    xpBuildReward: 100,
    xpActionReward: 25,
    visualStyle: {
      roofColor: 0x2563eb,
      wallColor: 0xf8fafc,
      accentColor: 0xfbbf24,
      baseHeight: 54,
      archetype: 'town_hall'
    }
  },
  road: {
    id: 'road',
    name: 'Avenida Urbana',
    category: 'infrastructure',
    description: 'Conecta residencias, negocios y edificios cívicos con el Ayuntamiento para que funcionen y circulen vehículos.',
    width: 1,
    height: 1,
    unlockTownHall: 1,
    maxCountByTH: [999, 999, 999, 999, 999, 999],
    requiresRoad: false,
    requiresBuilder: false,
    isRoad: true,
    baseCostCoins: 10,
    buildTimeSec: 0,
    maxLevel: 1,
    xpBuildReward: 1,
    xpActionReward: 0,
    visualStyle: {
      roofColor: 0x475569,
      wallColor: 0xcbd5e1,
      accentColor: 0xfef08a,
      baseHeight: 4,
      archetype: 'road'
    }
  },
  builder_hut: {
    id: 'builder_hut',
    name: 'Caseta de Constructor',
    category: 'infrastructure',
    description: 'Añade +1 Constructor permanente para levantar o mejorar múltiples edificios en paralelo.',
    width: 2,
    height: 2,
    unlockTownHall: 1,
    maxCountByTH: [2, 3, 4, 5, 5, 5],
    requiresRoad: false,
    requiresBuilder: false,
    baseCostCoins: 0,
    baseCostCash: 25,
    buildTimeSec: 0,
    maxLevel: 1,
    xpBuildReward: 40,
    xpActionReward: 0,
    visualStyle: {
      roofColor: 0xd97706,
      wallColor: 0xfef3c7,
      accentColor: 0x78350f,
      baseHeight: 26,
      archetype: 'builder_hut'
    }
  },

  // ================= RESIDENTIAL =================
  cottage: {
    id: 'cottage',
    name: 'Casa Acogedora',
    category: 'residential',
    description: 'Vivienda familiar con jardín. Aumenta la población y genera alquiler rápido.',
    width: 2,
    height: 2,
    unlockTownHall: 1,
    maxCountByTH: [5, 8, 12, 16, 20, 25],
    requiresRoad: true,
    requiresBuilder: true,
    baseCostCoins: 120,
    buildTimeSec: 8,
    maxLevel: 5,
    population: 15,
    rentCoins: 45,
    rentCycleSec: 25,
    masteryThresholds: [6, 18, 40],
    xpBuildReward: 15,
    xpActionReward: 4,
    visualStyle: {
      roofColor: 0xef4444,
      wallColor: 0xfef9c3,
      accentColor: 0x22c55e,
      baseHeight: 28,
      archetype: 'cottage'
    }
  },
  suburban_villa: {
    id: 'suburban_villa',
    name: 'Residencia Suburbana',
    category: 'residential',
    description: 'Amplia casa de dos plantas que atrae familias estables y mayor renta.',
    width: 2,
    height: 2,
    unlockTownHall: 2,
    maxCountByTH: [0, 5, 8, 12, 16, 20],
    requiresRoad: true,
    requiresBuilder: true,
    baseCostCoins: 420,
    buildTimeSec: 18,
    maxLevel: 5,
    population: 35,
    rentCoins: 115,
    rentCycleSec: 55,
    masteryThresholds: [6, 18, 40],
    xpBuildReward: 30,
    xpActionReward: 8,
    visualStyle: {
      roofColor: 0x0284c7,
      wallColor: 0xf1f5f9,
      accentColor: 0x38bdf8,
      baseHeight: 36,
      archetype: 'suburban'
    }
  },
  urban_apartments: {
    id: 'urban_apartments',
    name: 'Condominio Urbano',
    category: 'residential',
    description: 'Edificio residencial de alta densidad ideal para alimentar distritos comerciales.',
    width: 3,
    height: 3,
    unlockTownHall: 3,
    maxCountByTH: [0, 0, 4, 7, 10, 14],
    requiresRoad: true,
    requiresBuilder: true,
    baseCostCoins: 1250,
    buildTimeSec: 35,
    maxLevel: 5,
    population: 95,
    rentCoins: 310,
    rentCycleSec: 110,
    masteryThresholds: [6, 18, 40],
    xpBuildReward: 65,
    xpActionReward: 16,
    visualStyle: {
      roofColor: 0x4f46e5,
      wallColor: 0xe2e8f0,
      accentColor: 0xf59e0b,
      baseHeight: 58,
      archetype: 'apartment'
    }
  },
  sky_tower: {
    id: 'sky_tower',
    name: 'Torre Residencial',
    category: 'residential',
    description: 'Rascacielos de cristal de lujo que dispara la población de tu metrópolis.',
    width: 3,
    height: 3,
    unlockTownHall: 5,
    maxCountByTH: [0, 0, 0, 0, 4, 8],
    requiresRoad: true,
    requiresBuilder: true,
    baseCostCoins: 4800,
    buildTimeSec: 75,
    maxLevel: 5,
    population: 260,
    rentCoins: 880,
    rentCycleSec: 210,
    masteryThresholds: [6, 18, 40],
    xpBuildReward: 160,
    xpActionReward: 35,
    visualStyle: {
      roofColor: 0x0ea5e9,
      wallColor: 0xbae6fd,
      accentColor: 0xfacc15,
      baseHeight: 96,
      archetype: 'skyscraper'
    }
  },

  // ================= FARMING & LOGISTICS =================
  farm_plot: {
    id: 'farm_plot',
    name: 'Parcela Agrícola',
    category: 'farming',
    description: 'Tierra fértil para cultivar productos frescos que se transforman en Mercancías.',
    width: 2,
    height: 2,
    unlockTownHall: 1,
    maxCountByTH: [6, 10, 14, 18, 22, 28],
    requiresRoad: false,
    requiresBuilder: false,
    baseCostCoins: 50,
    buildTimeSec: 0,
    maxLevel: 3,
    masteryThresholds: [8, 25, 60],
    xpBuildReward: 6,
    xpActionReward: 5,
    visualStyle: {
      roofColor: 0x78350f,
      wallColor: 0x92400e,
      accentColor: 0x4ade80,
      baseHeight: 6,
      archetype: 'farm_plot'
    }
  },
  goods_barn: {
    id: 'goods_barn',
    name: 'Almacén de Mercancías',
    category: 'farming',
    description: 'Amplía la reserva máxima de Mercancías (estilo almacenes de Elixir en Clash of Clans).',
    width: 3,
    height: 3,
    unlockTownHall: 1,
    maxCountByTH: [1, 2, 3, 4, 5, 6],
    requiresRoad: true,
    requiresBuilder: true,
    baseCostCoins: 240,
    buildTimeSec: 12,
    maxLevel: 5,
    goodsCapBonus: 350,
    xpBuildReward: 25,
    xpActionReward: 0,
    visualStyle: {
      roofColor: 0xb91c1c,
      wallColor: 0xfee2e2,
      accentColor: 0xfef08a,
      baseHeight: 38,
      archetype: 'barn'
    }
  },
  municipal_bank: {
    id: 'municipal_bank',
    name: 'Tesorería Municipal',
    category: 'community',
    description: 'Bóveda cívica que incrementa la capacidad máxima de Monedas para financiar grandes obras.',
    width: 3,
    height: 3,
    unlockTownHall: 2,
    maxCountByTH: [0, 1, 2, 3, 4, 5],
    requiresRoad: true,
    requiresBuilder: true,
    baseCostCoins: 550,
    buildTimeSec: 20,
    maxLevel: 5,
    coinsCapBonus: 7500,
    xpBuildReward: 40,
    xpActionReward: 0,
    visualStyle: {
      roofColor: 0x0f766e,
      wallColor: 0xf8fafc,
      accentColor: 0xfbbf24,
      baseHeight: 44,
      archetype: 'bank'
    }
  },

  // ================= BUSINESSES =================
  bakery: {
    id: 'bakery',
    name: 'Panadería Artesanal',
    category: 'business',
    description: 'Convierte Mercancías en deliciosos panes y excelentes ganancias en Monedas.',
    width: 2,
    height: 2,
    unlockTownHall: 1,
    maxCountByTH: [3, 5, 7, 9, 12, 15],
    requiresRoad: true,
    requiresBuilder: true,
    baseCostCoins: 180,
    buildTimeSec: 10,
    maxLevel: 5,
    goodsRequired: 30,
    revenueCoins: 145,
    saleCycleSec: 22,
    masteryThresholds: [6, 18, 45],
    xpBuildReward: 20,
    xpActionReward: 6,
    visualStyle: {
      roofColor: 0xf97316,
      wallColor: 0xffedd5,
      accentColor: 0xef4444,
      baseHeight: 30,
      archetype: 'bakery'
    }
  },
  coffee_shop: {
    id: 'coffee_shop',
    name: 'Cafetería Central',
    category: 'business',
    description: 'Punto de encuentro favorito de los ciudadanos. Alta rotación de ventas.',
    width: 2,
    height: 2,
    unlockTownHall: 1,
    maxCountByTH: [2, 4, 6, 8, 10, 12],
    requiresRoad: true,
    requiresBuilder: true,
    baseCostCoins: 290,
    buildTimeSec: 14,
    maxLevel: 5,
    goodsRequired: 45,
    revenueCoins: 230,
    saleCycleSec: 32,
    masteryThresholds: [6, 18, 45],
    xpBuildReward: 26,
    xpActionReward: 8,
    visualStyle: {
      roofColor: 0x15803d,
      wallColor: 0xfefce8,
      accentColor: 0x78350f,
      baseHeight: 32,
      archetype: 'coffee'
    }
  },
  burger_diner: {
    id: 'burger_diner',
    name: 'Restaurante Retro',
    category: 'business',
    description: 'Clásico restaurante con luces de neón que genera fuertes ingresos comerciales.',
    width: 3,
    height: 3,
    unlockTownHall: 2,
    maxCountByTH: [0, 3, 5, 7, 9, 12],
    requiresRoad: true,
    requiresBuilder: true,
    baseCostCoins: 720,
    buildTimeSec: 25,
    maxLevel: 5,
    goodsRequired: 95,
    revenueCoins: 520,
    saleCycleSec: 50,
    masteryThresholds: [6, 18, 45],
    xpBuildReward: 50,
    xpActionReward: 15,
    visualStyle: {
      roofColor: 0xdc2626,
      wallColor: 0xf8fafc,
      accentColor: 0x06b6d4,
      baseHeight: 38,
      archetype: 'burger'
    }
  },
  grand_cinema: {
    id: 'grand_cinema',
    name: 'Gran Cine Palace',
    category: 'business',
    description: 'Centro de entretenimiento nocturno con marquesina luminosa y gran margen comercial.',
    width: 3,
    height: 3,
    unlockTownHall: 3,
    maxCountByTH: [0, 0, 2, 4, 6, 8],
    requiresRoad: true,
    requiresBuilder: true,
    baseCostCoins: 1900,
    buildTimeSec: 45,
    maxLevel: 5,
    goodsRequired: 190,
    revenueCoins: 1120,
    saleCycleSec: 85,
    masteryThresholds: [6, 18, 45],
    xpBuildReward: 95,
    xpActionReward: 26,
    visualStyle: {
      roofColor: 0x7e22ce,
      wallColor: 0xfaf5ff,
      accentColor: 0xfacc15,
      baseHeight: 50,
      archetype: 'cinema'
    }
  },
  mega_mall: {
    id: 'mega_mall',
    name: 'Centro Comercial Galería',
    category: 'business',
    description: 'El motor económico definitivo de una metrópolis avanzada.',
    width: 4,
    height: 4,
    unlockTownHall: 4,
    maxCountByTH: [0, 0, 0, 2, 3, 5],
    requiresRoad: true,
    requiresBuilder: true,
    baseCostCoins: 4600,
    buildTimeSec: 70,
    maxLevel: 5,
    goodsRequired: 380,
    revenueCoins: 2450,
    saleCycleSec: 130,
    masteryThresholds: [6, 18, 45],
    xpBuildReward: 180,
    xpActionReward: 48,
    visualStyle: {
      roofColor: 0x0284c7,
      wallColor: 0xf8fafc,
      accentColor: 0xf43f5e,
      baseHeight: 62,
      archetype: 'mall'
    }
  },

  // ================= COMMUNITY & UTILITIES =================
  police_station: {
    id: 'police_station',
    name: 'Comisaría Cívica',
    category: 'community',
    description: 'Brinda seguridad ciudadana y eleva el Tope de Población de tu ciudad.',
    width: 3,
    height: 3,
    unlockTownHall: 1,
    maxCountByTH: [1, 2, 3, 4, 5, 6],
    requiresRoad: true,
    requiresBuilder: true,
    baseCostCoins: 260,
    buildTimeSec: 14,
    maxLevel: 5,
    populationCapBonus: 65,
    xpBuildReward: 30,
    xpActionReward: 0,
    visualStyle: {
      roofColor: 0x1d4ed8,
      wallColor: 0xeff6ff,
      accentColor: 0x38bdf8,
      baseHeight: 38,
      archetype: 'police'
    }
  },
  elementary_school: {
    id: 'elementary_school',
    name: 'Escuela Municipal',
    category: 'community',
    description: 'Educación para las nuevas familias. Gran impulso al límite poblacional.',
    width: 3,
    height: 3,
    unlockTownHall: 2,
    maxCountByTH: [0, 2, 3, 4, 5, 6],
    requiresRoad: true,
    requiresBuilder: true,
    baseCostCoins: 680,
    buildTimeSec: 24,
    maxLevel: 5,
    populationCapBonus: 140,
    xpBuildReward: 55,
    xpActionReward: 0,
    visualStyle: {
      roofColor: 0xb45309,
      wallColor: 0xfef3c7,
      accentColor: 0xef4444,
      baseHeight: 42,
      archetype: 'school'
    }
  },
  city_hospital: {
    id: 'city_hospital',
    name: 'Hospital Metropolitano',
    category: 'community',
    description: 'Salud de primer nivel que permite sostener rascacielos y alta densidad urbana.',
    width: 4,
    height: 4,
    unlockTownHall: 4,
    maxCountByTH: [0, 0, 0, 2, 3, 4],
    requiresRoad: true,
    requiresBuilder: true,
    baseCostCoins: 2900,
    buildTimeSec: 55,
    maxLevel: 5,
    populationCapBonus: 360,
    xpBuildReward: 135,
    xpActionReward: 0,
    visualStyle: {
      roofColor: 0x0ea5e9,
      wallColor: 0xffffff,
      accentColor: 0xef4444,
      baseHeight: 64,
      archetype: 'hospital'
    }
  },
  wind_turbine: {
    id: 'wind_turbine',
    name: 'Parque Eólico',
    category: 'community',
    description: 'Energía limpia que aumenta permanentemente tu Tope Máximo de Energía (+6 por nivel).',
    width: 2,
    height: 2,
    unlockTownHall: 2,
    maxCountByTH: [0, 2, 3, 4, 5, 6],
    requiresRoad: false,
    requiresBuilder: true,
    baseCostCoins: 850,
    buildTimeSec: 22,
    maxLevel: 4,
    energyCapBonus: 6,
    xpBuildReward: 50,
    xpActionReward: 0,
    visualStyle: {
      roofColor: 0x38bdf8,
      wallColor: 0xf8fafc,
      accentColor: 0x10b981,
      baseHeight: 68,
      archetype: 'wind_turbine'
    }
  },
  train_station: {
    id: 'train_station',
    name: 'Estación de Tren (Charlie)',
    category: 'community',
    description: 'Desbloquea despachos ferroviarios para importar grandes lotes de Mercancías y Permisos.',
    width: 4,
    height: 3,
    unlockTownHall: 2,
    maxCountByTH: [0, 1, 1, 1, 1, 1],
    requiresRoad: true,
    requiresBuilder: true,
    isTrainStation: true,
    baseCostCoins: 600,
    buildTimeSec: 20,
    maxLevel: 4,
    populationCapBonus: 40,
    xpBuildReward: 80,
    xpActionReward: 15,
    visualStyle: {
      roofColor: 0x334155,
      wallColor: 0xf1f5f9,
      accentColor: 0xdc2626,
      baseHeight: 42,
      archetype: 'train_station'
    }
  },
  sea_port: {
    id: 'sea_port',
    name: 'Puerto Comercial (Marina)',
    category: 'community',
    description: 'Habilita rutas marítimas de comercio internacional, Mercancías masivas y Permisos de Zona.',
    width: 4,
    height: 4,
    unlockTownHall: 3,
    maxCountByTH: [0, 0, 1, 1, 1, 1],
    requiresRoad: true,
    requiresBuilder: true,
    isSeaPort: true,
    baseCostCoins: 1650,
    buildTimeSec: 40,
    maxLevel: 4,
    goodsCapBonus: 400,
    xpBuildReward: 120,
    xpActionReward: 25,
    visualStyle: {
      roofColor: 0x0369a1,
      wallColor: 0xf8fafc,
      accentColor: 0xf97316,
      baseHeight: 44,
      archetype: 'sea_port'
    }
  },

  // ================= DECORATIONS & WONDERS =================
  flower_park: {
    id: 'flower_park',
    name: 'Jardín Floral',
    category: 'decoration',
    description: 'Otorga +8% de bonificación de pago a casas y negocios en un radio de 3 celdas.',
    width: 1,
    height: 1,
    unlockTownHall: 1,
    maxCountByTH: [12, 20, 30, 40, 50, 60],
    requiresRoad: false,
    requiresBuilder: false,
    baseCostCoins: 65,
    buildTimeSec: 0,
    maxLevel: 1,
    bonusPercent: 8,
    bonusRadius: 3,
    xpBuildReward: 5,
    xpActionReward: 0,
    visualStyle: {
      roofColor: 0x22c55e,
      wallColor: 0x16a34a,
      accentColor: 0xf472b6,
      baseHeight: 12,
      archetype: 'park'
    }
  },
  plaza_fountain: {
    id: 'plaza_fountain',
    name: 'Fuente de la Plaza',
    category: 'decoration',
    description: 'Hermosa fuente de agua cristalina que otorga +18% de bono en un radio de 3 celdas.',
    width: 2,
    height: 2,
    unlockTownHall: 1,
    maxCountByTH: [4, 8, 12, 16, 20, 25],
    requiresRoad: false,
    requiresBuilder: false,
    baseCostCoins: 220,
    buildTimeSec: 0,
    maxLevel: 1,
    bonusPercent: 18,
    bonusRadius: 3,
    xpBuildReward: 18,
    xpActionReward: 0,
    visualStyle: {
      roofColor: 0x38bdf8,
      wallColor: 0xe2e8f0,
      accentColor: 0x0284c7,
      baseHeight: 22,
      archetype: 'fountain'
    }
  },
  mayor_statue: {
    id: 'mayor_statue',
    name: 'Estatua Dorada',
    category: 'decoration',
    description: 'Monumento prestigioso que impulsa +32% los cobros cercanos (radio 4 celdas).',
    width: 2,
    height: 2,
    unlockTownHall: 2,
    maxCountByTH: [0, 3, 5, 7, 10, 12],
    requiresRoad: false,
    requiresBuilder: false,
    baseCostCoins: 0,
    baseCostCash: 12,
    buildTimeSec: 0,
    maxLevel: 1,
    bonusPercent: 32,
    bonusRadius: 4,
    xpBuildReward: 45,
    xpActionReward: 0,
    visualStyle: {
      roofColor: 0xfacc15,
      wallColor: 0xcbd5e1,
      accentColor: 0xeab308,
      baseHeight: 40,
      archetype: 'statue'
    }
  },
  sun_obelisk_wonder: {
    id: 'sun_obelisk_wonder',
    name: 'Gran Torre del Sol (Maravilla)',
    category: 'decoration',
    description: 'Maravilla icónica que embellece el horizonte e impulsa +55% en un gran radio de 6 celdas.',
    width: 3,
    height: 3,
    unlockTownHall: 4,
    maxCountByTH: [0, 0, 0, 1, 2, 2],
    requiresRoad: true,
    requiresBuilder: true,
    baseCostCoins: 3800,
    buildTimeSec: 60,
    maxLevel: 3,
    bonusPercent: 55,
    bonusRadius: 6,
    xpBuildReward: 200,
    xpActionReward: 0,
    visualStyle: {
      roofColor: 0xf59e0b,
      wallColor: 0xfef3c7,
      accentColor: 0x38bdf8,
      baseHeight: 110,
      archetype: 'landmark_tower'
    }
  }
};

export const TRAIN_ROUTES: TrainRouteDefinition[] = [
  {
    id: 'train_samantha',
    name: 'Expreso Villa Samantha',
    destination: 'Villa Samantha',
    durationSec: 35,
    costCoins: 60,
    goodsReward: 140,
    xpReward: 15,
    permitChance: 0.35,
    minTownHall: 2
  },
  {
    id: 'train_valley',
    name: 'Carguero del Valle',
    destination: 'Valle Agrícola',
    durationSec: 120,
    costCoins: 180,
    goodsReward: 380,
    xpReward: 35,
    permitChance: 0.6,
    minTownHall: 2
  },
  {
    id: 'train_metro',
    name: 'Transcontinental Industrial',
    destination: 'Capital Central',
    durationSec: 300,
    costCoins: 420,
    goodsReward: 900,
    xpReward: 80,
    permitChance: 0.9,
    minTownHall: 3
  }
];

export const SHIP_ROUTES: TrainRouteDefinition[] = [
  {
    id: 'ship_island',
    name: 'Ferry Costero',
    destination: 'Isla Esmeralda',
    durationSec: 60,
    costCoins: 150,
    goodsReward: 340,
    xpReward: 30,
    permitChance: 0.55,
    minTownHall: 3
  },
  {
    id: 'ship_atlantic',
    name: 'Buque Portacontenedores',
    destination: 'Puerto Atlántico',
    durationSec: 240,
    costCoins: 500,
    goodsReward: 1150,
    xpReward: 95,
    permitChance: 1.0,
    minTownHall: 4
  }
];

export const QUESTS_CATALOG: QuestDefinition[] = [
  {
    id: 'q1_welcome',
    character: 'samantha',
    title: '¡Bienvenido, Alcalde!',
    dialogue:
      '¡Hola! Soy Samantha, tu asesora urbana. Construyamos una Casa Acogedora conectada a la calle y sembremos Fresas para alimentar nuestra economía.',
    minTownHall: 1,
    objectives: [
      {
        id: 'obj_cottages',
        description: 'Ten al menos 2 Casas Acogedoras en la ciudad',
        type: 'build_count',
        targetId: 'cottage',
        requiredAmount: 2
      },
      {
        id: 'obj_harvest',
        description: 'Cosecha 2 Parcelas Agrícolas',
        type: 'harvest_crops',
        requiredAmount: 2
      }
    ],
    rewards: { coins: 350, goods: 80, xp: 40, cash: 5 }
  },
  {
    id: 'q2_open_business',
    character: 'samantha',
    title: 'Aroma a Pan Recién Hecho',
    dialogue:
      'Con vecinos mudándose y mercancías listas en el granero, ¡es hora de abrir una Cafetería o Panadería y hacer nuestra primera venta!',
    minTownHall: 1,
    prerequisiteQuestId: 'q1_welcome',
    objectives: [
      {
        id: 'obj_coffee',
        description: 'Ten al menos 1 Cafetería Central o 2 Panaderías',
        type: 'build_count',
        targetId: 'bakery',
        requiredAmount: 1
      },
      {
        id: 'obj_sales',
        description: 'Cobra ganancias de Negocios 2 veces',
        type: 'collect_business',
        requiredAmount: 2
      }
    ],
    rewards: { coins: 500, xp: 60, energy: 10, permits: 1 }
  },
  {
    id: 'q3_civic_growth',
    character: 'samantha',
    title: 'Orgullo Cívico y Evolución',
    dialogue:
      'Embellece el barrio con una Fuente o Jardín para multiplicar tus cobros, construye una Comisaría y mejora cualquier casa al Nivel 2.',
    minTownHall: 1,
    prerequisiteQuestId: 'q2_open_business',
    objectives: [
      {
        id: 'obj_police',
        description: 'Construye 1 Comisaría Cívica',
        type: 'build_count',
        targetId: 'police_station',
        requiredAmount: 1
      },
      {
        id: 'obj_upgrade_cottage',
        description: 'Mejora una Casa Acogedora a Nivel 2',
        type: 'upgrade_building_level',
        targetId: 'cottage',
        requiredAmount: 2
      },
      {
        id: 'obj_pop_55',
        description: 'Alcanza 55 habitantes activos',
        type: 'reach_population',
        requiredAmount: 55
      }
    ],
    rewards: { coins: 900, goods: 120, xp: 100, cash: 8, permits: 2 }
  },
  {
    id: 'q4_town_hall_2',
    character: 'samantha',
    title: 'Rumbo a Villa en Crecimiento',
    dialogue:
      '¡Tu asentamiento prospera! Mejora el Ayuntamiento a Nivel 2 para desbloquear la Estación de Tren, Restaurantes, Escuelas y Energía Eólica.',
    minTownHall: 1,
    prerequisiteQuestId: 'q3_civic_growth',
    objectives: [
      {
        id: 'obj_th2',
        description: 'Mejora tu Ayuntamiento a Nivel 2',
        type: 'upgrade_building_level',
        targetId: 'town_hall',
        requiredAmount: 2
      },
      {
        id: 'obj_visit_sam',
        description: 'Visita una ciudad vecina y realiza 2 ayudas',
        type: 'visit_neighbor',
        requiredAmount: 2
      }
    ],
    rewards: { coins: 1500, goods: 200, xp: 160, cash: 15, permits: 2 }
  },
  {
    id: 'q5_railway_age',
    character: 'charlie',
    title: '¡Todos a Bordo con Charlie!',
    dialogue:
      '¡Qué tal, Alcalde! Soy el Conductor Charlie. Construye la Estación de Tren y despacha tu primer convoy de suministro.',
    minTownHall: 2,
    prerequisiteQuestId: 'q4_town_hall_2',
    objectives: [
      {
        id: 'obj_station',
        description: 'Construye la Estación de Tren',
        type: 'build_count',
        targetId: 'train_station',
        requiredAmount: 1
      },
      {
        id: 'obj_send_train',
        description: 'Despacha 1 Tren de Carga',
        type: 'send_train',
        requiredAmount: 1
      }
    ],
    rewards: { coins: 1800, goods: 300, xp: 200, permits: 3, cash: 10 }
  },
  {
    id: 'q6_expand_borders',
    character: 'samantha',
    title: 'Nuevos Horizontes Urbanos',
    dialogue:
      'Usa tus Permisos de Zonificación para expandir las fronteras de la ciudad y supera los 140 habitantes.',
    minTownHall: 2,
    prerequisiteQuestId: 'q5_railway_age',
    objectives: [
      {
        id: 'obj_zone',
        description: 'Ten al menos 5 zonas desbloqueadas en el mapa',
        type: 'unlock_zones',
        requiredAmount: 5
      },
      {
        id: 'obj_pop_140',
        description: 'Alcanza 140 habitantes activos',
        type: 'reach_population',
        requiredAmount: 140
      }
    ],
    rewards: { coins: 2800, goods: 400, xp: 280, cash: 20, permits: 3 }
  },
  {
    id: 'q7_maritime_metropolis',
    character: 'marina',
    title: 'Puerto de Aguas Profundas',
    dialogue:
      '¡Saludos desde el muelle! Eleva tu Ayuntamiento a Nivel 3 y construye el Puerto Comercial para abrir tu ciudad al comercio mundial.',
    minTownHall: 2,
    prerequisiteQuestId: 'q6_expand_borders',
    objectives: [
      {
        id: 'obj_th3',
        description: 'Mejora tu Ayuntamiento a Nivel 3',
        type: 'upgrade_building_level',
        targetId: 'town_hall',
        requiredAmount: 3
      },
      {
        id: 'obj_port',
        description: 'Construye el Puerto Comercial',
        type: 'build_count',
        targetId: 'sea_port',
        requiredAmount: 1
      }
    ],
    rewards: { coins: 4500, goods: 600, xp: 450, cash: 30, permits: 4 }
  }
];

export function getZoneRequirement(cx: number, cy: number): ZoneRequirement {
  // Distance from starter center chunks (2,2)-(3,3)
  const dx = cx < 2 ? 2 - cx : cx > 3 ? cx - 3 : 0;
  const dy = cy < 2 ? 2 - cy : cy > 3 ? cy - 3 : 0;
  const dist = dx + dy;

  const names = [
    'Colinas del Norte',
    'Pradera Soleada',
    'Ribera Esmeralda',
    'Valle del Tren',
    'Bahía del Puerto',
    'Distrito Alto'
  ];
  const name = cy === 5 ? 'Costa Portuaria' : cy === 0 ? 'Paso Ferroviario' : names[(cx + cy) % names.length];

  if (dist === 0) {
    return {
      cx,
      cy,
      name: 'Valle Fundacional',
      minTownHall: 1,
      minPopulation: 0,
      permitsRequired: 0,
      coinsRequired: 0
    };
  }

  return {
    cx,
    cy,
    name,
    minTownHall: Math.min(5, Math.max(1, dist)),
    minPopulation: dist * 45,
    permitsRequired: Math.max(1, dist),
    coinsRequired: 400 * dist * dist
  };
}
