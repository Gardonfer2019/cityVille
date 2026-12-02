import React, { useState } from 'react';
import {
  Building2,
  ClipboardCheck,
  Hammer,
  Home,
  Lock,
  MousePointer,
  Move,
  Sparkles,
  Sprout,
  Store,
  TrainFront,
  Trash2,
  Trees,
  Users,
  Wheat
} from 'lucide-react';
import { BUILDINGS_CATALOG, CROPS_CATALOG } from '../core/catalog';
import { getTownHallLevel } from '../core/formulas';
import { getActiveQuests, isQuestReadyToClaim } from '../core/simulation';
import { BuildingCategory, CropId } from '../core/types';
import { useGameStore } from '../store/gameStore';
import { BuildingThumb } from './BuildingThumb';
import {
  BuilderHammerIcon,
  CharacterAvatarSvg,
  CityCashIcon,
  CoinIcon,
  CropSvgIcon,
  EnergyBoltIcon,
  GoodsCrateIcon,
  HeartRepIcon,
  PopulationIcon
} from './GameIcons';

const CATEGORIES: { id: BuildingCategory; label: string; icon: React.ReactNode }[] = [
  { id: 'residential', label: 'Casas', icon: <Home size={16} /> },
  { id: 'business', label: 'Negocios', icon: <Store size={16} /> },
  { id: 'farming', label: 'Agro', icon: <Wheat size={16} /> },
  { id: 'community', label: 'Cívicos', icon: <Building2 size={16} /> },
  { id: 'decoration', label: 'Decoración', icon: <Trees size={16} /> },
  { id: 'infrastructure', label: 'Vial / Obras', icon: <Hammer size={16} /> }
];

export const BuildToolbar: React.FC = () => {
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<BuildingCategory>('residential');

  const city = useGameStore((s) => s.city);
  const mode = useGameStore((s) => s.mode);
  const placingDefId = useGameStore((s) => s.placingDefId);
  const selectedCrop = useGameStore((s) => s.selectedCrop);
  const visitingNeighborId = useGameStore((s) => s.visitingNeighborId);
  const setMode = useGameStore((s) => s.setMode);
  const setSelectedCrop = useGameStore((s) => s.setSelectedCrop);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const visitNeighbor = useGameStore((s) => s.visitNeighbor);
  const interactFranchise = useGameStore((s) => s.interactFranchise);

  if (visitingNeighborId) {
    const neighbor = city.neighbors.find((n) => n.id === visitingNeighborId);
    const hasFranchise = Boolean(neighbor?.franchiseSlot.installedDefId);
    return (
      <footer className="neighbor-visit-bar">
        <div className="neighbor-visit-info">
          <CharacterAvatarSvg role={neighbor?.avatarRole ?? 'samantha'} size={38} />
          <div>
            <strong>Visitando: {neighbor?.name}</strong>
            <p>
              Ayudas restantes hoy: <b>{neighbor?.dailyHelpsRemaining ?? 0}/5</b> · Toca cualquier edificio vecino para ayudar (+55 Monedas, +1 Energía, +2 Reputación)
            </p>
          </div>
        </div>
        <div className="neighbor-visit-actions">
          <button className="btn-franchise" onClick={() => interactFranchise('bakery')}>
            <Store size={15} />
            <span>{hasFranchise ? 'Cobrar Dividendo Franquicia' : 'Inaugurar Franquicia (300)'}</span>
          </button>
          <button className="btn-home-return" onClick={() => visitNeighbor(null)}>
            <Home size={15} />
            <span>Volver a mi Ciudad</span>
          </button>
        </div>
      </footer>
    );
  }

  const thLevel = getTownHallLevel(city);
  const activeQuests = getActiveQuests(city);
  const claimableCount = activeQuests.filter((q) => isQuestReadyToClaim(city, q)).length;
  const logisticsReady =
    Boolean(city.activeTrain?.readyToClaim) || Boolean(city.activeShip?.readyToClaim);

  const itemsInTab = Object.values(BUILDINGS_CATALOG).filter(
    (def) => def.category === activeTab && !def.isTownHall
  );

  return (
    <footer className="bottom-dock">
      {mode !== 'pointer' && (
        <div className="active-mode-banner">
          <span className="inline-icon-text">
            {mode === 'build' && placingDefId ? (
              <>
                <Hammer size={15} /> Colocando: {BUILDINGS_CATALOG[placingDefId]?.name} — Toca el mapa (o arrastra para carreteras)
              </>
            ) : mode === 'move' ? (
              <>
                <Move size={15} /> Modo Reubicar: Toca una parcela libre para mover el edificio
              </>
            ) : (
              <>
                <Trash2 size={15} /> Modo Demoler: Toca un edificio o carretera para retirarlo
              </>
            )}
          </span>
          <button className="btn-cancel-mode" onClick={() => setMode('pointer')}>
            Cancelar (ESC)
          </button>
        </div>
      )}

      {drawerOpen && activeTab === 'farming' && (
        <div className="quick-seed-strip">
          <span className="inline-icon-text">
            <Sprout size={14} /> Semilla activa:
          </span>
          {(Object.keys(CROPS_CATALOG) as CropId[]).map((cId) => {
            const c = CROPS_CATALOG[cId];
            const locked = thLevel < c.unlockTownHall;
            return (
              <button
                key={cId}
                disabled={locked}
                className={`seed-pill ${selectedCrop === cId ? 'selected' : ''}`}
                onClick={() => setSelectedCrop(cId)}
              >
                <CropSvgIcon cropId={cId} size={15} />
                <span>
                  {c.name} ({c.seedCostCoins} → +{c.goodsYield} · {c.growTimeSec}s)
                  {locked ? ` [Ay.${c.unlockTownHall}]` : ''}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div className="dock-nav-row">
        <div className="feature-buttons">
          <button className="feature-btn quest-btn" onClick={() => setActiveModal('quests')}>
            <ClipboardCheck size={18} />
            <span>Misiones ({activeQuests.length})</span>
            {claimableCount > 0 && <em className="notif-dot">{claimableCount}</em>}
          </button>

          <button className="feature-btn" onClick={() => setActiveModal('logistics')}>
            <TrainFront size={18} />
            <span>Tren / Puerto</span>
            {logisticsReady && <em className="notif-dot">!</em>}
          </button>

          <button className="feature-btn" onClick={() => setActiveModal('neighbors')}>
            <Users size={18} />
            <span>Vecinos</span>
            <HeartRepIcon size={14} />
            <span>{city.reputationHearts}</span>
          </button>
        </div>

        <div className="category-tabs">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              className={`cat-tab ${drawerOpen && activeTab === cat.id ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(cat.id);
                setDrawerOpen(true);
              }}
            >
              {cat.icon}
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        <div className="cursor-tools">
          <button
            className={`tool-btn ${mode === 'pointer' ? 'active' : ''}`}
            onClick={() => setMode('pointer')}
            title="Modo Selección / Cobrar"
          >
            <MousePointer size={16} />
          </button>
          <button
            className={`tool-btn danger ${mode === 'demolish' ? 'active' : ''}`}
            onClick={() => setMode(mode === 'demolish' ? 'pointer' : 'demolish')}
            title="Modo Demoler"
          >
            <Trash2 size={16} />
          </button>
          <button
            className="tool-btn"
            onClick={() => setDrawerOpen(!drawerOpen)}
            title={drawerOpen ? 'Ocultar Tienda' : 'Mostrar Tienda'}
          >
            <Sparkles size={16} />
          </button>
        </div>
      </div>

      {drawerOpen && (
        <div className="build-cards-scroll">
          {itemsInTab.map((def) => {
            const count = city.buildings.filter((b) => b.defId === def.id).length;
            const maxAllowed = def.maxCountByTH[Math.min(5, thLevel - 1)];
            const lockedByTH = thLevel < def.unlockTownHall;
            const cappedOut = count >= maxAllowed;
            const isSelected = mode === 'build' && placingDefId === def.id;

            const effectiveCash =
              def.id === 'builder_hut'
                ? (def.baseCostCash ?? 25) * Math.max(1, count - 1)
                : def.baseCostCash ?? 0;

            return (
              <button
                key={def.id}
                disabled={lockedByTH || cappedOut}
                className={`build-card ${isSelected ? 'selected' : ''} ${
                  lockedByTH ? 'locked' : ''
                }`}
                onClick={() => setMode('build', def.id)}
              >
                <div className="card-header-visual">
                  <BuildingThumb defId={def.id} size={46} />
                  <div className="card-badges-col">
                    <span className="footprint-tag">
                      {def.width}x{def.height}
                    </span>
                    {!def.isRoad && (
                      <span className="count-tag">
                        {count}/{maxAllowed}
                      </span>
                    )}
                  </div>
                </div>

                <strong className="card-title">{def.name}</strong>

                <div className="card-perk">
                  {def.population && (
                    <span className="inline-icon-text">
                      +{def.population} <PopulationIcon size={12} /> · +{def.rentCoins}{' '}
                      <CoinIcon size={12} />
                    </span>
                  )}
                  {def.revenueCoins && (
                    <span className="inline-icon-text">
                      {def.goodsRequired} <GoodsCrateIcon size={12} /> → {def.revenueCoins}{' '}
                      <CoinIcon size={12} />
                    </span>
                  )}
                  {def.populationCapBonus && (
                    <span className="inline-icon-text">
                      +{def.populationCapBonus} Tope <PopulationIcon size={12} />
                    </span>
                  )}
                  {def.goodsCapBonus && (
                    <span className="inline-icon-text">
                      +{def.goodsCapBonus} Cap. <GoodsCrateIcon size={12} />
                    </span>
                  )}
                  {def.coinsCapBonus && (
                    <span className="inline-icon-text">
                      +{def.coinsCapBonus} Cap. <CoinIcon size={12} />
                    </span>
                  )}
                  {def.energyCapBonus && (
                    <span className="inline-icon-text">
                      +{def.energyCapBonus} Energía <EnergyBoltIcon size={12} />
                    </span>
                  )}
                  {def.bonusPercent && <span>+{def.bonusPercent}% Bono Radio</span>}
                  {def.id === 'farm_plot' && (
                    <span className="inline-icon-text">
                      Cultiva <GoodsCrateIcon size={12} />
                    </span>
                  )}
                  {def.isRoad && <span>Conecta tu red vial</span>}
                  {def.id === 'builder_hut' && (
                    <span className="inline-icon-text">
                      +1 Constructor <BuilderHammerIcon size={12} />
                    </span>
                  )}
                </div>

                <div className="card-price-row">
                  {lockedByTH ? (
                    <span className="lock-label inline-icon-text">
                      <Lock size={11} /> Ayunt. Nv.{def.unlockTownHall}
                    </span>
                  ) : cappedOut ? (
                    <span className="lock-label">Máx alcanzado</span>
                  ) : effectiveCash > 0 ? (
                    <span className="price-cash inline-icon-text">
                      <CityCashIcon size={14} /> {effectiveCash}
                    </span>
                  ) : (
                    <span className="price-coins inline-icon-text">
                      <CoinIcon size={14} /> {def.baseCostCoins}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </footer>
  );
};
