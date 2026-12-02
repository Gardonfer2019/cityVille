import React from 'react';
import {
  AlertTriangle,
  Anchor,
  ArrowUpCircle,
  Clock,
  Hammer,
  Move,
  Sprout,
  TrainFront,
  Trash2,
  X,
  Zap
} from 'lucide-react';
import { BUILDINGS_CATALOG, CROPS_CATALOG } from '../core/catalog';
import {
  getBuildingPopulation,
  getBusinessGoodsCost,
  getBusinessPayout,
  getDecorationBonusPct,
  getMasteryStars,
  getResidentialPayout,
  getTownHallLevel,
  getUpgradeCostCoins,
  getUpgradeTimeSec
} from '../core/formulas';
import { CropId } from '../core/types';
import { useGameStore } from '../store/gameStore';
import { BuildingThumb } from './BuildingThumb';
import {
  CityCashIcon,
  CoinIcon,
  CropSvgIcon,
  EnergyBoltIcon,
  GoodsCrateIcon,
  PopulationIcon,
  StarRankIcon
} from './GameIcons';

export const BuildingInspector: React.FC = () => {
  const city = useGameStore((s) => s.city);
  const selectedUid = useGameStore((s) => s.selectedBuildingUid);
  const visitingNeighborId = useGameStore((s) => s.visitingNeighborId);
  const selectedCrop = useGameStore((s) => s.selectedCrop);
  const setSelectedCrop = useGameStore((s) => s.setSelectedCrop);
  const selectBuilding = useGameStore((s) => s.selectBuilding);
  const interactEntity = useGameStore((s) => s.interactEntity);
  const upgradeEntity = useGameStore((s) => s.upgradeEntity);
  const rushEntity = useGameStore((s) => s.rushEntity);
  const startMovingBuilding = useGameStore((s) => s.startMovingBuilding);
  const demolishAtUid = useGameStore((s) => s.demolishAtUid);
  const setActiveModal = useGameStore((s) => s.setActiveModal);

  if (!selectedUid || visitingNeighborId) return null;

  const building = city.buildings.find((b) => b.uid === selectedUid);
  if (!building) return null;
  const def = BUILDINGS_CATALOG[building.defId];
  if (!def) return null;

  const now = Date.now();
  const remSec = Math.max(0, Math.ceil((building.stateEndsAt - now) / 1000));
  const rushCost = Math.max(1, Math.ceil(remSec / 30));
  const decorBonus = getDecorationBonusPct(building, city.buildings);
  const stars = getMasteryStars(def, building.masteryPoints);
  const thLevel = getTownHallLevel(city);

  const canUpgrade = building.level < def.maxLevel;
  const upCost = canUpgrade ? getUpgradeCostCoins(def, building.level) : 0;
  const upTime = canUpgrade ? getUpgradeTimeSec(def, building.level) : 0;

  return (
    <aside className="inspector-card">
      <div className="inspector-header">
        <div className="inspector-title-group">
          <div className="inspector-thumb-box">
            <BuildingThumb defId={def.id} size={46} />
          </div>
          <div>
            <div className="inspector-badges">
              <span className="lv-chip">
                Nivel {building.level}/{def.maxLevel}
              </span>
              {def.masteryThresholds && (
                <span className="stars-chip" title={`Puntos de Maestría: ${building.masteryPoints}`}>
                  {[0, 1, 2].map((idx) => (
                    <StarRankIcon key={idx} size={11} filled={idx < stars} />
                  ))}
                </span>
              )}
              {decorBonus > 0 && <span className="bonus-chip">+{decorBonus}% Bono</span>}
            </div>
            <h3>{def.name}</h3>
          </div>
        </div>
        <button className="close-btn" onClick={() => selectBuilding(null)}>
          <X size={18} />
        </button>
      </div>

      <p className="inspector-desc">{def.description}</p>

      {def.requiresRoad && !building.connectedToRoad && (
        <div className="road-warning">
          <AlertTriangle size={15} />
          <span>Sin acceso vial al Ayuntamiento. Traza una Avenida adyacente para activarlo.</span>
        </div>
      )}

      <div className="inspector-stats">
        {def.category === 'residential' && (
          <>
            <div>
              <span>Habitantes:</span>
              <strong className="stat-val">
                {getBuildingPopulation(building)} <PopulationIcon size={14} />
              </strong>
            </div>
            <div>
              <span>Alquiler por ciclo:</span>
              <strong className="stat-val">
                {getResidentialPayout(building, city.buildings)} <CoinIcon size={14} />
              </strong>
            </div>
          </>
        )}
        {def.category === 'business' && (
          <>
            <div>
              <span>Insumo requerido:</span>
              <strong className="stat-val">
                {getBusinessGoodsCost(building)} <GoodsCrateIcon size={14} />
              </strong>
            </div>
            <div>
              <span>Ingreso por venta:</span>
              <strong className="stat-val">
                {getBusinessPayout(building, city.buildings)} <CoinIcon size={14} />
              </strong>
            </div>
          </>
        )}
        {def.populationCapBonus && (
          <div>
            <span>Tope Poblacional:</span>
            <strong className="stat-val">
              +{Math.round(def.populationCapBonus * (1 + (building.level - 1) * 0.45))}{' '}
              <PopulationIcon size={14} />
            </strong>
          </div>
        )}
        {def.goodsCapBonus && (
          <div>
            <span>Capacidad Mercancías:</span>
            <strong className="stat-val">
              +{Math.round(def.goodsCapBonus * (1 + (building.level - 1) * 0.45))}{' '}
              <GoodsCrateIcon size={14} />
            </strong>
          </div>
        )}
        {def.coinsCapBonus && (
          <div>
            <span>Capacidad Tesorería:</span>
            <strong className="stat-val">
              +{Math.round(def.coinsCapBonus * (1 + (building.level - 1) * 0.45))}{' '}
              <CoinIcon size={14} />
            </strong>
          </div>
        )}
        {def.energyCapBonus && (
          <div>
            <span>Energía Máxima:</span>
            <strong className="stat-val">
              +{def.energyCapBonus * building.level} <EnergyBoltIcon size={14} />
            </strong>
          </div>
        )}
        {def.bonusPercent && (
          <div>
            <span>Bono Vecinal (Radio {def.bonusRadius}):</span>
            <strong className="stat-val">+{def.bonusPercent}%</strong>
          </div>
        )}
      </div>

      {def.id === 'farm_plot' && building.state === 'idle' && (
        <div className="crop-picker">
          <span className="picker-label">Elige cultivo a sembrar:</span>
          <div className="crop-chips">
            {(Object.keys(CROPS_CATALOG) as CropId[]).map((cId) => {
              const crop = CROPS_CATALOG[cId];
              const locked = thLevel < crop.unlockTownHall;
              return (
                <button
                  key={cId}
                  disabled={locked}
                  className={`crop-chip ${selectedCrop === cId ? 'active' : ''}`}
                  onClick={() => setSelectedCrop(cId)}
                  title={`${crop.name}: ${crop.seedCostCoins} Monedas -> ${crop.goodsYield} Mercancías (${crop.growTimeSec}s)`}
                >
                  <CropSvgIcon cropId={cId} size={18} />
                  <small>{locked ? `Ay.${crop.unlockTownHall}` : `+${crop.goodsYield}`}</small>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {(building.state === 'constructing' ||
        building.state === 'upgrading' ||
        building.state === 'working') &&
        remSec > 0 && (
          <div className="timer-box">
            <span className="inline-icon-text">
              {building.state === 'constructing' ? (
                <>
                  <Hammer size={14} /> Construyendo: {remSec}s
                </>
              ) : building.state === 'upgrading' ? (
                <>
                  <ArrowUpCircle size={14} /> Mejorando a Nv.{building.level + 1}: {remSec}s
                </>
              ) : (
                <>
                  <Clock size={14} /> Produciendo: {remSec}s
                </>
              )}
            </span>
            <button className="btn-cash-rush" onClick={() => rushEntity(building.uid)}>
              <Zap size={13} /> Ya ({rushCost} <CityCashIcon size={13} />)
            </button>
          </div>
        )}

      <div className="inspector-actions">
        {(building.state === 'ready' ||
          building.state === 'out_of_stock' ||
          (def.id === 'farm_plot' && building.state === 'idle')) && (
          <button className="btn-primary-action" onClick={() => interactEntity(building.uid)}>
            {building.state === 'ready' ? (
              def.id === 'farm_plot' ? (
                <span className="inline-icon-text">
                  <GoodsCrateIcon size={15} /> Cosechar Ahora (-1 Energía)
                </span>
              ) : (
                <span className="inline-icon-text">
                  <CoinIcon size={15} /> Cobrar Ganancias (-1 Energía)
                </span>
              )
            ) : building.state === 'out_of_stock' ? (
              <span className="inline-icon-text">
                <GoodsCrateIcon size={15} /> Abastecer Tienda ({getBusinessGoodsCost(building)})
              </span>
            ) : (
              <span className="inline-icon-text">
                <Sprout size={15} /> Sembrar {CROPS_CATALOG[selectedCrop].name}
              </span>
            )}
          </button>
        )}

        {(def.isTrainStation || def.isSeaPort) && building.state !== 'constructing' && (
          <button className="btn-primary-action" onClick={() => setActiveModal('logistics')}>
            <span className="inline-icon-text">
              {def.isTrainStation ? <TrainFront size={16} /> : <Anchor size={16} />}
              {def.isTrainStation ? 'Abrir Despacho de Trenes' : 'Abrir Rutas Marítimas'}
            </span>
          </button>
        )}

        {canUpgrade && building.state !== 'constructing' && building.state !== 'upgrading' && (
          <button className="btn-upgrade-action" onClick={() => upgradeEntity(building.uid)}>
            <ArrowUpCircle size={16} />
            <span>Mejorar a Nv.{building.level + 1} ·</span>
            <CoinIcon size={14} />
            <span>
              {upCost} ({upTime}s)
            </span>
          </button>
        )}
      </div>

      <div className="inspector-footer-tools">
        <button className="tool-mini-btn" onClick={() => startMovingBuilding(building.uid)}>
          <Move size={14} /> Mover
        </button>
        {!def.isTownHall && building.defId !== 'builder_hut' && (
          <button className="tool-mini-btn danger" onClick={() => demolishAtUid(building.uid)}>
            <Trash2 size={14} /> Demoler
          </button>
        )}
      </div>
    </aside>
  );
};
