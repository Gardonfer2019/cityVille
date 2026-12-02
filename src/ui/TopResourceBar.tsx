import React from 'react';
import { Crosshair, Settings, Volume2, VolumeX, Zap } from 'lucide-react';
import { ENERGY_REGEN_MS } from '../core/catalog';
import { computeCityCaps, getTownHallLevel, xpRequiredForLevel } from '../core/formulas';
import { useGameStore } from '../store/gameStore';
import {
  BuilderHammerIcon,
  CityCashIcon,
  CoinIcon,
  EnergyBoltIcon,
  GoodsCrateIcon,
  PermitScrollIcon,
  PopulationIcon,
  StarRankIcon,
  TownHallCrestIcon
} from './GameIcons';

export const TopResourceBar: React.FC = () => {
  const city = useGameStore((s) => s.city);
  const soundMuted = useGameStore((s) => s.soundMuted);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const recenterCamera = useGameStore((s) => s.recenterCamera);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const refillEnergy = useGameStore((s) => s.refillEnergy);

  const caps = computeCityCaps(city);
  const thLevel = getTownHallLevel(city);
  const xpNeeded = xpRequiredForLevel(city.mayorLevel);
  const xpPct = Math.min(100, Math.round((city.xp / xpNeeded) * 100));

  const coinsPct = Math.min(100, Math.round((city.coins / caps.coinsCap) * 100));
  const goodsPct = Math.min(100, Math.round((city.goods / caps.goodsCap) * 100));
  const popPct = Math.min(100, Math.round((caps.populationActive / caps.populationCap) * 100));
  const energyPct = Math.min(100, Math.round((city.energy / caps.energyCap) * 100));

  const remEnergySec =
    city.energy < caps.energyCap
      ? Math.max(1, Math.ceil((ENERGY_REGEN_MS - (Date.now() - city.lastEnergyTickAt)) / 1000))
      : 0;

  const buildersFree = Math.max(0, caps.buildersTotal - caps.buildersBusy);

  return (
    <header className="top-hud">
      {/* Mayor Badge & Town Hall Tier */}
      <div className="hud-mayor-card">
        <div className="mayor-star-badge" title="Nivel de Alcalde">
          <StarRankIcon size={13} />
          <strong>{city.mayorLevel}</strong>
        </div>
        <div className="mayor-meta">
          <div className="city-title-row">
            <span className="city-name">{city.cityName}</span>
            <span className="th-pill">
              <TownHallCrestIcon size={13} />
              <span>Ayunt. Nv.{thLevel}</span>
            </span>
          </div>
          <div className="xp-bar-track" title={`XP: ${city.xp} / ${xpNeeded}`}>
            <div className="xp-bar-fill" style={{ width: `${xpPct}%` }} />
            <span className="xp-bar-label">
              XP {city.xp}/{xpNeeded}
            </span>
          </div>
        </div>
      </div>

      {/* Primary Economy Meters */}
      <div className="hud-meters-grid">
        <div className="resource-pill">
          <CoinIcon size={20} />
          <div className="res-content">
            <div className="res-nums">
              <strong>{city.coins.toLocaleString()}</strong>
              <small>/{caps.coinsCap.toLocaleString()}</small>
            </div>
            <div className="mini-meter">
              <div className="mini-fill fill-coins" style={{ width: `${coinsPct}%` }} />
            </div>
          </div>
        </div>

        <div className="resource-pill">
          <GoodsCrateIcon size={20} />
          <div className="res-content">
            <div className="res-nums">
              <strong>{city.goods.toLocaleString()}</strong>
              <small>/{caps.goodsCap.toLocaleString()}</small>
            </div>
            <div className="mini-meter">
              <div className="mini-fill fill-goods" style={{ width: `${goodsPct}%` }} />
            </div>
          </div>
        </div>

        <div className="resource-pill">
          <PopulationIcon size={20} />
          <div className="res-content">
            <div className="res-nums">
              <strong>{caps.populationActive}</strong>
              <small>/{caps.populationCap}</small>
            </div>
            <div className="mini-meter">
              <div className="mini-fill fill-pop" style={{ width: `${popPct}%` }} />
            </div>
          </div>
        </div>

        <div className="resource-pill energy-pill">
          <EnergyBoltIcon size={20} />
          <div className="res-content">
            <div className="res-nums">
              <strong>
                {city.energy}/{caps.energyCap}
              </strong>
              {remEnergySec > 0 && <small>+{remEnergySec}s</small>}
            </div>
            <div className="mini-meter">
              <div className="mini-fill fill-energy" style={{ width: `${energyPct}%` }} />
            </div>
          </div>
          {city.energy < caps.energyCap && (
            <button
              className="quick-plus-btn"
              onClick={refillEnergy}
              title="Recargar Energía al 100% (4 City Cash)"
            >
              <Zap size={12} />
            </button>
          )}
        </div>

        <div className="resource-pill compact-pill" title="Constructores Disponibles / Totales">
          <BuilderHammerIcon size={18} />
          <strong>
            {buildersFree}/{caps.buildersTotal}
          </strong>
        </div>

        <div className="resource-pill compact-pill" title="Permisos de Zonificación">
          <PermitScrollIcon size={18} />
          <strong>{city.zoningPermits}</strong>
        </div>

        <div className="resource-pill compact-pill cash-pill" title="City Cash">
          <CityCashIcon size={19} />
          <strong>{city.cash}</strong>
        </div>
      </div>

      {/* Utility Controls */}
      <div className="hud-utils">
        <button className="icon-btn" onClick={recenterCamera} title="Centrar Cámara en Ciudad">
          <Crosshair size={18} />
        </button>
        <button className="icon-btn" onClick={toggleMute} title="Activar / Silenciar Sonido">
          {soundMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
        <button
          className="icon-btn"
          onClick={() => setActiveModal('settings')}
          title="Ajustes y Guardado Multiplataforma"
        >
          <Settings size={18} />
        </button>
      </div>
    </header>
  );
};
