import {
  BUILDINGS_CATALOG,
  CHUNK_SIZE,
  CROPS_CATALOG,
  ENERGY_REGEN_MS,
  getZoneRequirement,
  GRID_SIZE,
  QUESTS_CATALOG,
  SHIP_ROUTES,
  TRAIN_ROUTES
} from './catalog';
import {
  computeCityCaps,
  getBuildingPopulation,
  getBusinessGoodsCost,
  getBusinessPayout,
  getMasteryStars,
  getResidentialPayout,
  getTownHallLevel,
  getUpgradeCostCoins,
  getUpgradeTimeSec,
  isZoneUnlocked,
  recomputeRoadConnectivity,
  xpRequiredForLevel
} from './formulas';
import {
  CitySaveState,
  CropId,
  FloatingFXEvent,
  PlacedBuilding,
  QuestDefinition,
  QuestObjective
} from './types';

export interface ActionResult {
  ok: boolean;
  reason?: string;
  fx?: FloatingFXEvent[];
}

let fxCounter = 1;
function makeFX(
  x: number,
  y: number,
  text: string,
  kind: FloatingFXEvent['kind']
): FloatingFXEvent {
  return {
    id: `fx_${Date.now()}_${fxCounter++}`,
    worldGridX: x,
    worldGridY: y,
    text,
    kind,
    createdAt: Date.now()
  };
}

export function grantXP(
  state: CitySaveState,
  amount: number,
  fxList: FloatingFXEvent[],
  gx: number,
  gy: number
): void {
  if (amount <= 0) return;
  state.xp += amount;
  fxList.push(makeFX(gx, gy, `+${amount} XP`, 'xp'));

  let needed = xpRequiredForLevel(state.mayorLevel);
  while (state.xp >= needed) {
    state.xp -= needed;
    state.mayorLevel += 1;
    const caps = computeCityCaps(state);
    state.energy = Math.max(state.energy, caps.energyCap);
    state.cash += 3;
    fxList.push(makeFX(gx, gy - 0.6, `NIVEL ${state.mayorLevel} · Energia 100% · +3 Cash`, 'cash'));
    needed = xpRequiredForLevel(state.mayorLevel);
  }
}

export function canPlaceFootprint(
  state: CitySaveState,
  x: number,
  y: number,
  w: number,
  h: number,
  movingUid?: string
): { valid: boolean; reason?: string } {
  if (x < 0 || y < 0 || x + w > GRID_SIZE || y + h > GRID_SIZE) {
    return { valid: false, reason: 'Fuera de los límites del mapa' };
  }

  const unlockedSet = new Set(state.unlockedZones);
  for (let tx = x; tx < x + w; tx++) {
    for (let ty = y; ty < y + h; ty++) {
      if (!isZoneUnlocked(unlockedSet, tx, ty)) {
        return { valid: false, reason: 'Parcela bloqueada (Requiere expandir zona)' };
      }
    }
  }

  for (const b of state.buildings) {
    if (b.uid === movingUid) continue;
    const bDef = BUILDINGS_CATALOG[b.defId];
    if (!bDef) continue;
    const overlapX = x < b.x + bDef.width && x + w > b.x;
    const overlapY = y < b.y + bDef.height && y + h > b.y;
    if (overlapX && overlapY) {
      return { valid: false, reason: 'Espacio ocupado por otra construcción' };
    }
  }

  for (const obs of state.obstacles) {
    if (obs.x >= x && obs.x < x + w && obs.y >= y && obs.y < y + h) {
      return { valid: false, reason: 'Despeja primero los árboles o rocas del terreno' };
    }
  }

  return { valid: true };
}

export function tickSimulation(state: CitySaveState, now = Date.now()): FloatingFXEvent[] {
  const fx: FloatingFXEvent[] = [];
  const caps = computeCityCaps(state);

  const today = new Date(now).toISOString().slice(0, 10);
  if (state.lastNeighborResetDay !== today) {
    state.lastNeighborResetDay = today;
    for (const n of state.neighbors) {
      n.dailyHelpsRemaining = 5;
      for (const nb of n.buildings) {
        nb.helpedToday = false;
      }
    }
  }

  if (state.energy < caps.energyCap) {
    const elapsed = now - state.lastEnergyTickAt;
    if (elapsed >= ENERGY_REGEN_MS) {
      const gained = Math.floor(elapsed / ENERGY_REGEN_MS);
      state.energy = Math.min(caps.energyCap, state.energy + gained);
      state.lastEnergyTickAt += gained * ENERGY_REGEN_MS;
    }
  } else {
    state.lastEnergyTickAt = now;
  }

  let roadGraphDirty = false;
  for (const b of state.buildings) {
    const def = BUILDINGS_CATALOG[b.defId];
    if (!def) continue;

    if (b.state === 'constructing' || b.state === 'upgrading') {
      if (now >= b.stateEndsAt) {
        const wasUpgrading = b.state === 'upgrading';
        if (wasUpgrading) {
          b.level = Math.min(def.maxLevel, b.level + 1);
        }
        b.assignedBuilder = false;
        b.state = 'idle';
        roadGraphDirty = true;

        fx.push(
          makeFX(
            b.x + def.width / 2,
            b.y + def.height / 2,
            wasUpgrading ? `${def.name} Nv.${b.level}` : `${def.name} completado`,
            'info'
          )
        );
        grantXP(
          state,
          wasUpgrading ? Math.round(def.xpBuildReward * 0.85 * b.level) : def.xpBuildReward,
          fx,
          b.x + def.width / 2,
          b.y + def.height / 2
        );
      }
      continue;
    }

    if (def.category === 'residential' && def.rentCycleSec) {
      if (!b.connectedToRoad) continue;
      if (b.state === 'idle') {
        b.state = 'working';
        b.stateStartedAt = now;
        b.stateEndsAt = now + def.rentCycleSec * 1000;
      } else if (b.state === 'working' && now >= b.stateEndsAt) {
        b.state = 'ready';
      }
    }

    if (def.category === 'business' && def.saleCycleSec) {
      if (!b.connectedToRoad) continue;
      if (b.state === 'idle') {
        const needed = getBusinessGoodsCost(b);
        if (state.goods >= needed) {
          state.goods -= needed;
          const durationMs = Math.max(
            5000,
            Math.round((def.saleCycleSec * 1000) / caps.populationSpeedBonus)
          );
          b.state = 'working';
          b.stateStartedAt = now;
          b.stateEndsAt = now + durationMs;
        } else {
          b.state = 'out_of_stock';
        }
      } else if (b.state === 'working' && now >= b.stateEndsAt) {
        b.state = 'ready';
      }
    }

    if (def.id === 'farm_plot' && b.cropId && b.state === 'working') {
      if (now >= b.stateEndsAt) {
        b.state = 'ready';
      }
    }
  }

  if (roadGraphDirty) {
    recomputeRoadConnectivity(state.buildings);
  }

  if (state.activeTrain && !state.activeTrain.readyToClaim && now >= state.activeTrain.endsAt) {
    state.activeTrain.readyToClaim = true;
    fx.push(makeFX(28, 24, 'Tren de Carga en estacion', 'goods'));
  }
  if (state.activeShip && !state.activeShip.readyToClaim && now >= state.activeShip.endsAt) {
    state.activeShip.readyToClaim = true;
    fx.push(makeFX(30, 38, 'Barco Mercante en puerto', 'goods'));
  }

  state.lastSavedAt = now;
  return fx;
}

export function buildEntity(
  state: CitySaveState,
  defId: string,
  x: number,
  y: number,
  now = Date.now()
): ActionResult {
  const def = BUILDINGS_CATALOG[defId];
  if (!def) return { ok: false, reason: 'Edificio desconocido' };

  const thLevel = getTownHallLevel(state);
  if (thLevel < def.unlockTownHall) {
    return {
      ok: false,
      reason: `Requiere Ayuntamiento Nivel ${def.unlockTownHall}`
    };
  }

  const currentCount = state.buildings.filter((b) => b.defId === defId).length;
  const maxAllowed = def.maxCountByTH[Math.min(5, thLevel - 1)];
  if (currentCount >= maxAllowed) {
    return {
      ok: false,
      reason: `Límite alcanzado (${currentCount}/${maxAllowed}). Mejora tu Ayuntamiento.`
    };
  }

  const caps = computeCityCaps(state);
  if (def.population && caps.populationActive + def.population > caps.populationCap) {
    return {
      ok: false,
      reason: `Tope de población lleno (${caps.populationActive}/${caps.populationCap}). Construye Edificios Cívicos.`
    };
  }

  if (def.requiresBuilder && caps.buildersBusy >= caps.buildersTotal) {
    return {
      ok: false,
      reason: `Todos tus Constructores (${caps.buildersTotal}/${caps.buildersTotal}) están ocupados.`
    };
  }

  const costCash = def.baseCostCash ?? 0;
  const effectiveCash =
    defId === 'builder_hut' ? costCash * Math.max(1, currentCount - 1) : costCash;

  if (state.coins < def.baseCostCoins) {
    return { ok: false, reason: `Monedas insuficientes (${def.baseCostCoins} necesarias)` };
  }
  if (state.cash < effectiveCash) {
    return { ok: false, reason: `City Cash insuficiente (${effectiveCash} necesarios)` };
  }

  const check = canPlaceFootprint(state, x, y, def.width, def.height);
  if (!check.valid) {
    return { ok: false, reason: check.reason };
  }

  state.coins -= def.baseCostCoins;
  state.cash -= effectiveCash;

  const fx: FloatingFXEvent[] = [];
  const isInstant = def.buildTimeSec <= 0 || !def.requiresBuilder;

  const entity: PlacedBuilding = {
    uid: `b_${defId}_${now}_${Math.floor(Math.random() * 9999)}`,
    defId,
    x,
    y,
    level: 1,
    state: isInstant ? 'idle' : 'constructing',
    stateStartedAt: now,
    stateEndsAt: isInstant ? now : now + def.buildTimeSec * 1000,
    connectedToRoad: !def.requiresRoad,
    masteryPoints: 0,
    assignedBuilder: !isInstant
  };

  state.buildings.push(entity);
  if (defId === 'builder_hut') {
    state.buildersTotal += 1;
  }

  recomputeRoadConnectivity(state.buildings);

  if (def.baseCostCoins > 0) {
    fx.push(makeFX(x + def.width / 2, y + def.height / 2, `-${def.baseCostCoins}`, 'coins'));
  }
  if (isInstant && def.xpBuildReward > 0) {
    grantXP(state, def.xpBuildReward, fx, x + def.width / 2, y + def.height / 2);
  }

  return { ok: true, fx };
}

export function moveEntity(
  state: CitySaveState,
  uid: string,
  newX: number,
  newY: number
): ActionResult {
  const b = state.buildings.find((item) => item.uid === uid);
  if (!b) return { ok: false, reason: 'Edificio no encontrado' };
  const def = BUILDINGS_CATALOG[b.defId];
  const check = canPlaceFootprint(state, newX, newY, def.width, def.height, uid);
  if (!check.valid) return { ok: false, reason: check.reason };

  b.x = newX;
  b.y = newY;
  recomputeRoadConnectivity(state.buildings);
  return {
    ok: true,
    fx: [makeFX(newX + def.width / 2, newY + def.height / 2, 'Reubicado', 'info')]
  };
}

export function demolishEntity(state: CitySaveState, uid: string): ActionResult {
  const idx = state.buildings.findIndex((item) => item.uid === uid);
  if (idx === -1) return { ok: false, reason: 'No encontrado' };
  const b = state.buildings[idx];
  const def = BUILDINGS_CATALOG[b.defId];
  if (def.isTownHall || b.defId === 'builder_hut') {
    return { ok: false, reason: 'Este edificio esencial no se puede demoler' };
  }

  const refund = Math.floor(def.baseCostCoins * 0.4);
  const caps = computeCityCaps(state);
  state.coins = Math.min(caps.coinsCap, state.coins + refund);
  state.buildings.splice(idx, 1);
  recomputeRoadConnectivity(state.buildings);

  return {
    ok: true,
    fx: [makeFX(b.x + def.width / 2, b.y + def.height / 2, `+${refund}`, 'coins')]
  };
}

export function interactWithBuilding(
  state: CitySaveState,
  uid: string,
  selectedCrop: CropId = 'strawberry',
  now = Date.now()
): ActionResult {
  const b = state.buildings.find((item) => item.uid === uid);
  if (!b) return { ok: false, reason: 'Edificio no encontrado' };
  const def = BUILDINGS_CATALOG[b.defId];
  if (!def) return { ok: false, reason: 'Definición inválida' };

  const cx = b.x + def.width / 2;
  const cy = b.y + def.height / 2;
  const fx: FloatingFXEvent[] = [];
  const caps = computeCityCaps(state);

  if (b.state === 'constructing' || b.state === 'upgrading') {
    return { ok: false, reason: 'Obra en progreso. Puedes acelerarla desde el panel.' };
  }

  if (def.requiresRoad && !b.connectedToRoad) {
    return {
      ok: false,
      reason: 'Sin conexión vial. Conéctalo con carreteras hasta el Ayuntamiento.'
    };
  }

  if (def.category === 'residential' && b.state === 'ready') {
    if (state.energy < 1) {
      return { ok: false, reason: 'Sin Energía disponible. Espera regeneración o recarga.' };
    }
    state.energy -= 1;
    const payout = getResidentialPayout(b, state.buildings);
    const prevStars = getMasteryStars(def, b.masteryPoints);
    b.masteryPoints += 1;
    const newStars = getMasteryStars(def, b.masteryPoints);

    state.coins = Math.min(caps.coinsCap, state.coins + payout);
    b.state = 'working';
    b.stateStartedAt = now;
    b.stateEndsAt = now + (def.rentCycleSec ?? 30) * 1000;

    fx.push(makeFX(cx, cy, `+${payout}`, 'coins'));
    grantXP(state, def.xpActionReward, fx, cx, cy - 0.3);
    if (newStars > prevStars) {
      fx.push(makeFX(cx, cy - 0.8, `Maestria Nivel ${newStars}`, 'cash'));
    }
    return { ok: true, fx };
  }

  if (def.category === 'business') {
    if (b.state === 'ready') {
      if (state.energy < 1) {
        return { ok: false, reason: 'Sin Energía disponible. Espera regeneración o recarga.' };
      }
      state.energy -= 1;
      const payout = getBusinessPayout(b, state.buildings);
      const prevStars = getMasteryStars(def, b.masteryPoints);
      b.masteryPoints += 1;
      const newStars = getMasteryStars(def, b.masteryPoints);

      state.coins = Math.min(caps.coinsCap, state.coins + payout);
      state.stats.totalBusinessesCollected += 1;

      const needed = getBusinessGoodsCost(b);
      if (state.goods >= needed) {
        state.goods -= needed;
        const durationMs = Math.max(
          5000,
          Math.round(((def.saleCycleSec ?? 30) * 1000) / caps.populationSpeedBonus)
        );
        b.state = 'working';
        b.stateStartedAt = now;
        b.stateEndsAt = now + durationMs;
      } else {
        b.state = 'out_of_stock';
      }

      fx.push(makeFX(cx, cy, `+${payout}`, 'coins'));
      grantXP(state, def.xpActionReward, fx, cx, cy - 0.3);
      if (newStars > prevStars) {
        fx.push(makeFX(cx, cy - 0.8, `Maestria Comercial ${newStars}`, 'cash'));
      }
      return { ok: true, fx };
    }

    if (b.state === 'out_of_stock' || b.state === 'idle') {
      const needed = getBusinessGoodsCost(b);
      if (state.goods < needed) {
        return {
          ok: false,
          reason: `Faltan Mercancías (${state.goods}/${needed}). Cosecha cultivos o envía el tren.`
        };
      }
      state.goods -= needed;
      const durationMs = Math.max(
        5000,
        Math.round(((def.saleCycleSec ?? 30) * 1000) / caps.populationSpeedBonus)
      );
      b.state = 'working';
      b.stateStartedAt = now;
      b.stateEndsAt = now + durationMs;
      fx.push(makeFX(cx, cy, `-${needed} Abastecido`, 'goods'));
      return { ok: true, fx };
    }
  }

  if (def.id === 'farm_plot') {
    if (b.state === 'ready' && b.cropId) {
      if (state.energy < 1) {
        return { ok: false, reason: 'Sin Energía disponible. Espera regeneración o recarga.' };
      }
      const crop = CROPS_CATALOG[b.cropId];
      const isFresh = now <= b.stateEndsAt + crop.freshWindowSec * 1000;
      const levelMult = 1 + (b.level - 1) * 0.3;
      const stars = getMasteryStars(def, b.masteryPoints);
      const masteryMult = 1 + stars * 0.12;
      const rawYield = Math.round(
        crop.goodsYield * levelMult * masteryMult * (isFresh ? 1.25 : 1.0)
      );

      if (state.goods >= caps.goodsCap) {
        return {
          ok: false,
          reason: `Almacén de Mercancías lleno (${caps.goodsCap}). Abastece tiendas o mejora el Almacén.`
        };
      }

      state.energy -= 1;
      state.goods = Math.min(caps.goodsCap, state.goods + rawYield);
      state.stats.totalCropsHarvested += 1;
      b.masteryPoints += 1;
      b.state = 'idle';
      b.cropId = undefined;

      fx.push(makeFX(cx, cy, `+${rawYield}${isFresh ? ' Fresco' : ''}`, 'goods'));
      grantXP(state, crop.xpReward, fx, cx, cy - 0.3);
      return { ok: true, fx };
    }

    if (b.state === 'idle') {
      const crop = CROPS_CATALOG[selectedCrop];
      const thLevel = getTownHallLevel(state);
      if (thLevel < crop.unlockTownHall) {
        return {
          ok: false,
          reason: `${crop.name} requiere Ayuntamiento Nivel ${crop.unlockTownHall}`
        };
      }
      if (state.coins < crop.seedCostCoins) {
        return { ok: false, reason: `Necesitas ${crop.seedCostCoins} Monedas para semillas` };
      }
      state.coins -= crop.seedCostCoins;
      b.cropId = crop.id;
      b.state = 'working';
      b.stateStartedAt = now;
      b.stateEndsAt = now + crop.growTimeSec * 1000;
      fx.push(makeFX(cx, cy, `${crop.name} (-${crop.seedCostCoins})`, 'info'));
      return { ok: true, fx };
    }
  }

  return { ok: false, reason: 'En producción...' };
}

export function upgradeBuilding(state: CitySaveState, uid: string, now = Date.now()): ActionResult {
  const b = state.buildings.find((item) => item.uid === uid);
  if (!b) return { ok: false, reason: 'Edificio no encontrado' };
  const def = BUILDINGS_CATALOG[b.defId];
  if (b.level >= def.maxLevel) {
    return { ok: false, reason: 'Nivel máximo alcanzado' };
  }
  if (b.state === 'constructing' || b.state === 'upgrading') {
    return { ok: false, reason: 'Ya está en obra' };
  }

  const thLevel = getTownHallLevel(state);
  if (!def.isTownHall && b.level >= thLevel + 1) {
    return {
      ok: false,
      reason: `Mejora primero tu Ayuntamiento a Nivel ${b.level} para seguir evolucionando este edificio.`
    };
  }

  const caps = computeCityCaps(state);
  if (def.population) {
    const nextPop = Math.round(def.population * (1 + b.level * 0.45));
    const currPop = getBuildingPopulation(b);
    if (caps.populationActive + (nextPop - currPop) > caps.populationCap) {
      return {
        ok: false,
        reason: `Necesitas más Tope de Población (${caps.populationActive}/${caps.populationCap}) antes de ampliar esta residencia.`
      };
    }
  }

  if (caps.buildersBusy >= caps.buildersTotal) {
    return {
      ok: false,
      reason: `Todos tus Constructores (${caps.buildersTotal}/${caps.buildersTotal}) están ocupados.`
    };
  }

  const cost = getUpgradeCostCoins(def, b.level);
  if (state.coins < cost) {
    return { ok: false, reason: `Monedas insuficientes (${cost} necesarias)` };
  }

  const durationSec = getUpgradeTimeSec(def, b.level);
  state.coins -= cost;
  b.state = 'upgrading';
  b.stateStartedAt = now;
  b.stateEndsAt = now + durationSec * 1000;
  b.assignedBuilder = true;

  return {
    ok: true,
    fx: [makeFX(b.x + def.width / 2, b.y + def.height / 2, `Mejorando (-${cost})`, 'coins')]
  };
}

export function rushBuildingWithCash(
  state: CitySaveState,
  uid: string,
  now = Date.now()
): ActionResult {
  const b = state.buildings.find((item) => item.uid === uid);
  if (!b) return { ok: false, reason: 'No encontrado' };
  if (b.state !== 'constructing' && b.state !== 'upgrading' && b.state !== 'working') {
    return { ok: false, reason: 'No hay temporizador activo' };
  }
  const remSec = Math.max(1, Math.ceil((b.stateEndsAt - now) / 1000));
  const cashCost = Math.max(1, Math.ceil(remSec / 30));
  if (state.cash < cashCost) {
    return { ok: false, reason: `Necesitas ${cashCost} City Cash` };
  }

  state.cash -= cashCost;
  b.stateEndsAt = now - 1;
  const fx = tickSimulation(state, now);
  return { ok: true, fx };
}

export function clearObstacle(state: CitySaveState, obsUid: string): ActionResult {
  const idx = state.obstacles.findIndex((o) => o.uid === obsUid);
  if (idx === -1) return { ok: false, reason: 'Obstáculo no encontrado' };
  const obs = state.obstacles[idx];

  const unlockedSet = new Set(state.unlockedZones);
  if (!isZoneUnlocked(unlockedSet, obs.x, obs.y)) {
    return { ok: false, reason: 'Desbloquea esta zona antes de despejar el terreno' };
  }

  if (state.energy < 1) {
    return { ok: false, reason: 'Requiere 1 punto de Energía' };
  }
  if (state.coins < obs.clearCostCoins) {
    return { ok: false, reason: `Requiere ${obs.clearCostCoins} Monedas` };
  }

  state.energy -= 1;
  state.coins -= obs.clearCostCoins;
  state.obstacles.splice(idx, 1);

  const fx: FloatingFXEvent[] = [];
  grantXP(state, 6, fx, obs.x + 0.5, obs.y + 0.5);

  if (Math.random() < 0.35) {
    const bonusCash = obs.kind === 'boulder' ? 2 : 1;
    state.cash += bonusCash;
    fx.push(makeFX(obs.x + 0.5, obs.y, `+${bonusCash} City Cash`, 'cash'));
  }

  return { ok: true, fx };
}

export function unlockZoneChunk(state: CitySaveState, cx: number, cy: number): ActionResult {
  const key = `${cx},${cy}`;
  if (state.unlockedZones.includes(key)) {
    return { ok: false, reason: 'Esta zona ya está desbloqueada' };
  }

  const adj = [
    `${cx + 1},${cy}`,
    `${cx - 1},${cy}`,
    `${cx},${cy + 1}`,
    `${cx},${cy - 1}`
  ];
  if (!adj.some((k) => state.unlockedZones.includes(k))) {
    return { ok: false, reason: 'Debes expandir hacia una parcela contigua a tu territorio' };
  }

  const req = getZoneRequirement(cx, cy);
  const thLevel = getTownHallLevel(state);
  const caps = computeCityCaps(state);

  if (thLevel < req.minTownHall) {
    return { ok: false, reason: `Requiere Ayuntamiento Nivel ${req.minTownHall}` };
  }
  if (caps.populationActive < req.minPopulation) {
    return {
      ok: false,
      reason: `Requiere ${req.minPopulation} habitantes activos (Tienes ${caps.populationActive})`
    };
  }
  if (state.zoningPermits < req.permitsRequired) {
    return {
      ok: false,
      reason: `Faltan Permisos de Zonificación (${state.zoningPermits}/${req.permitsRequired})`
    };
  }
  if (state.coins < req.coinsRequired) {
    return { ok: false, reason: `Requiere ${req.coinsRequired} Monedas` };
  }

  state.zoningPermits -= req.permitsRequired;
  state.coins -= req.coinsRequired;
  state.unlockedZones.push(key);

  const gx = cx * CHUNK_SIZE + CHUNK_SIZE / 2;
  const gy = cy * CHUNK_SIZE + CHUNK_SIZE / 2;
  const fx: FloatingFXEvent[] = [makeFX(gx, gy, `Zona ${req.name} Anexada`, 'permit')];
  grantXP(state, 50, fx, gx, gy - 0.5);

  return { ok: true, fx };
}

export function refillEnergyWithCash(state: CitySaveState): ActionResult {
  const caps = computeCityCaps(state);
  if (state.energy >= caps.energyCap) {
    return { ok: false, reason: 'Tu barra de Energía ya está al máximo' };
  }
  const cost = 4;
  if (state.cash < cost) {
    return { ok: false, reason: `Necesitas ${cost} City Cash` };
  }
  state.cash -= cost;
  state.energy = caps.energyCap;
  return {
    ok: true,
    fx: [makeFX(29, 27, 'Energia al 100%', 'energy')]
  };
}

export function dispatchLogistics(
  state: CitySaveState,
  kind: 'train' | 'ship',
  routeId: string,
  now = Date.now()
): ActionResult {
  const routes = kind === 'train' ? TRAIN_ROUTES : SHIP_ROUTES;
  const route = routes.find((r) => r.id === routeId);
  if (!route) return { ok: false, reason: 'Ruta inválida' };

  const requiredBuildingId = kind === 'train' ? 'train_station' : 'sea_port';
  const station = state.buildings.find(
    (b) => b.defId === requiredBuildingId && b.state !== 'constructing'
  );
  if (!station) {
    return {
      ok: false,
      reason:
        kind === 'train'
          ? 'Construye primero la Estación de Tren'
          : 'Construye primero el Puerto Comercial'
    };
  }

  const slot = kind === 'train' ? state.activeTrain : state.activeShip;
  if (slot) return { ok: false, reason: 'Ya hay un envío en curso' };

  if (state.coins < route.costCoins) {
    return { ok: false, reason: `Necesitas ${route.costCoins} Monedas` };
  }

  state.coins -= route.costCoins;
  const dispatch = {
    routeId: route.id,
    startedAt: now,
    endsAt: now + route.durationSec * 1000,
    readyToClaim: false
  };
  if (kind === 'train') {
    state.activeTrain = dispatch;
    state.stats.totalTrainsSent += 1;
  } else {
    state.activeShip = dispatch;
  }

  return {
    ok: true,
    fx: [
      makeFX(
        station.x + 2,
        station.y + 1.5,
        kind === 'train' ? 'Tren en ruta' : 'Barco en ruta',
        'info'
      )
    ]
  };
}

export function claimLogistics(state: CitySaveState, kind: 'train' | 'ship'): ActionResult {
  const slot = kind === 'train' ? state.activeTrain : state.activeShip;
  if (!slot || !slot.readyToClaim) return { ok: false, reason: 'Aún en tránsito' };

  const routes = kind === 'train' ? TRAIN_ROUTES : SHIP_ROUTES;
  const route = routes.find((r) => r.id === slot.routeId);
  if (!route) return { ok: false, reason: 'Ruta desconocida' };

  const station = state.buildings.find(
    (b) => b.defId === (kind === 'train' ? 'train_station' : 'sea_port')
  );
  const gx = station ? station.x + 2 : 29;
  const gy = station ? station.y + 1.5 : 28;

  const caps = computeCityCaps(state);
  const stationMult = station ? 1 + (station.level - 1) * 0.25 : 1;
  const totalGoods = Math.round(route.goodsReward * stationMult);

  state.goods = Math.min(caps.goodsCap, state.goods + totalGoods);
  if (kind === 'train') state.activeTrain = null;
  else state.activeShip = null;

  const fx: FloatingFXEvent[] = [makeFX(gx, gy, `+${totalGoods} Mercancias`, 'goods')];
  grantXP(state, route.xpReward, fx, gx, gy - 0.4);

  if (Math.random() <= route.permitChance) {
    state.zoningPermits += 1;
    fx.push(makeFX(gx, gy - 0.8, '+1 Permiso de Zona', 'permit'));
  }

  return { ok: true, fx };
}

export function helpNeighborBuilding(
  state: CitySaveState,
  neighborId: string,
  buildingUid: string
): ActionResult {
  const neighbor = state.neighbors.find((n) => n.id === neighborId);
  if (!neighbor) return { ok: false, reason: 'Vecino no encontrado' };
  if (neighbor.dailyHelpsRemaining <= 0) {
    return { ok: false, reason: 'Ya usaste tus 5 visitas de ayuda hoy en esta ciudad.' };
  }
  const nb = neighbor.buildings.find((b) => b.uid === buildingUid);
  if (!nb || nb.defId === 'road') return { ok: false, reason: 'Selecciona un edificio válido' };
  if (nb.helpedToday) return { ok: false, reason: 'Ya ayudaste en este edificio hoy' };

  nb.helpedToday = true;
  neighbor.dailyHelpsRemaining -= 1;
  state.reputationHearts += 2;
  state.stats.totalNeighborHelps += 1;

  const caps = computeCityCaps(state);
  state.coins = Math.min(caps.coinsCap, state.coins + 55);
  state.energy = Math.min(caps.energyCap, state.energy + 1);

  const fx: FloatingFXEvent[] = [
    makeFX(nb.x + 1, nb.y + 1, '+55 Monedas  +1 Energia  +2 Rep.', 'coins')
  ];
  grantXP(state, 10, fx, nb.x + 1, nb.y + 0.5);

  if (neighbor.dailyHelpsRemaining === 0) {
    state.zoningPermits += 1;
    fx.push(makeFX(nb.x + 1, nb.y, 'Bono Vecinal: +1 Permiso', 'permit'));
  }

  return { ok: true, fx };
}

export function openOrCollectFranchise(
  state: CitySaveState,
  neighborId: string,
  businessDefId = 'coffee_shop',
  now = Date.now()
): ActionResult {
  const neighbor = state.neighbors.find((n) => n.id === neighborId);
  if (!neighbor) return { ok: false, reason: 'Vecino no encontrado' };

  const slot = neighbor.franchiseSlot;
  const caps = computeCityCaps(state);

  if (!slot.installedDefId) {
    const owned = state.buildings.some(
      (b) => b.defId === businessDefId && b.state !== 'constructing'
    );
    if (!owned) {
      return {
        ok: false,
        reason: 'Primero debes tener este negocio construido en tu propia ciudad para franquiciarlo.'
      };
    }
    const cost = 300;
    if (state.coins < cost) {
      return { ok: false, reason: `Abrir franquicia cuesta ${cost} Monedas` };
    }
    state.coins -= cost;
    slot.installedDefId = businessDefId;
    slot.lastCollectedAt = now - 60_000;
    neighbor.buildings.push({
      uid: `franchise_${neighbor.id}`,
      defId: businessDefId,
      x: slot.x,
      y: slot.y,
      level: 2,
      helpedToday: false,
      isPlayerFranchise: true
    });
    return {
      ok: true,
      fx: [makeFX(slot.x + 1, slot.y + 1, 'Franquicia Inaugurada', 'cash')]
    };
  }

  const elapsed = now - (slot.lastCollectedAt ?? 0);
  if (elapsed < 45_000) {
    const rem = Math.ceil((45_000 - elapsed) / 1000);
    return { ok: false, reason: `Dividendo de franquicia listo en ${rem}s` };
  }

  slot.lastCollectedAt = now;
  const dividend = 240;
  state.coins = Math.min(caps.coinsCap, state.coins + dividend);
  state.reputationHearts += 3;
  const fx: FloatingFXEvent[] = [
    makeFX(slot.x + 1, slot.y + 1, `+${dividend} Franquicia`, 'coins')
  ];
  grantXP(state, 20, fx, slot.x + 1, slot.y + 0.5);
  return { ok: true, fx };
}

export function getObjectiveProgress(state: CitySaveState, obj: QuestObjective): number {
  switch (obj.type) {
    case 'build_count':
      if (obj.targetId === 'bakery') {
        return state.buildings.filter(
          (b) =>
            (b.defId === 'bakery' || b.defId === 'coffee_shop') && b.state !== 'constructing'
        ).length;
      }
      return state.buildings.filter(
        (b) => b.defId === obj.targetId && b.state !== 'constructing'
      ).length;
    case 'upgrade_building_level': {
      let maxLv = 0;
      for (const b of state.buildings) {
        if ((!obj.targetId || b.defId === obj.targetId) && b.level > maxLv) {
          maxLv = b.level;
        }
      }
      return maxLv;
    }
    case 'reach_population':
      return computeCityCaps(state).populationActive;
    case 'harvest_crops':
      return state.stats.totalCropsHarvested;
    case 'collect_business':
      return state.stats.totalBusinessesCollected;
    case 'place_roads':
      return state.buildings.filter((b) => b.defId === 'road').length;
    case 'unlock_zones':
      return state.unlockedZones.length;
    case 'visit_neighbor':
      return state.stats.totalNeighborHelps;
    case 'send_train':
      return state.stats.totalTrainsSent;
    default:
      return 0;
  }
}

export function getActiveQuests(state: CitySaveState): QuestDefinition[] {
  const thLevel = getTownHallLevel(state);
  return QUESTS_CATALOG.filter((q) => {
    if (state.completedQuests.includes(q.id)) return false;
    if (thLevel < q.minTownHall) return false;
    if (q.prerequisiteQuestId && !state.completedQuests.includes(q.prerequisiteQuestId)) {
      return false;
    }
    return true;
  });
}

export function isQuestReadyToClaim(state: CitySaveState, quest: QuestDefinition): boolean {
  return quest.objectives.every((obj) => getObjectiveProgress(state, obj) >= obj.requiredAmount);
}

export function claimQuestReward(state: CitySaveState, questId: string): ActionResult {
  const quest = QUESTS_CATALOG.find((q) => q.id === questId);
  if (!quest) return { ok: false, reason: 'Misión no encontrada' };
  if (state.completedQuests.includes(questId)) return { ok: false, reason: 'Ya reclamada' };
  if (!isQuestReadyToClaim(state, quest)) {
    return { ok: false, reason: 'Aún faltan objetivos por completar' };
  }

  state.completedQuests.push(questId);
  const caps = computeCityCaps(state);
  const fx: FloatingFXEvent[] = [];

  if (quest.rewards.coins) {
    state.coins = Math.min(caps.coinsCap + quest.rewards.coins, state.coins + quest.rewards.coins);
    fx.push(makeFX(29, 27, `+${quest.rewards.coins}`, 'coins'));
  }
  if (quest.rewards.goods) {
    state.goods = Math.min(caps.goodsCap + quest.rewards.goods, state.goods + quest.rewards.goods);
    fx.push(makeFX(29, 27.5, `+${quest.rewards.goods}`, 'goods'));
  }
  if (quest.rewards.cash) {
    state.cash += quest.rewards.cash;
    fx.push(makeFX(29.5, 27, `+${quest.rewards.cash} Cash`, 'cash'));
  }
  if (quest.rewards.energy) {
    state.energy = Math.min(caps.energyCap + quest.rewards.energy, state.energy + quest.rewards.energy);
  }
  if (quest.rewards.permits) {
    state.zoningPermits += quest.rewards.permits;
    fx.push(makeFX(28.5, 26.5, `+${quest.rewards.permits} Permisos`, 'permit'));
  }
  if (quest.rewards.xp) {
    grantXP(state, quest.rewards.xp, fx, 29, 26);
  }

  return { ok: true, fx };
}
