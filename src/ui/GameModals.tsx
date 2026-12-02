import React, { useState } from 'react';
import {
  Anchor,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  Download,
  Navigation,
  RotateCcw,
  Settings,
  Sun,
  TrainFront,
  Upload,
  Users,
  X
} from 'lucide-react';
import { SHIP_ROUTES, TRAIN_ROUTES } from '../core/catalog';
import { getTownHallLevel } from '../core/formulas';
import { getActiveQuests, getObjectiveProgress, isQuestReadyToClaim } from '../core/simulation';
import { exportCityJSON } from '../platform/storage';
import { useGameStore } from '../store/gameStore';
import {
  CharacterAvatarSvg,
  CityCashIcon,
  CoinIcon,
  GoodsCrateIcon,
  HeartRepIcon,
  PermitScrollIcon
} from './GameIcons';

export const GameModals: React.FC = () => {
  const city = useGameStore((s) => s.city);
  const activeModal = useGameStore((s) => s.activeModal);
  const offlineWelcomeSec = useGameStore((s) => s.offlineWelcomeSec);
  const dismissOfflineBanner = useGameStore((s) => s.dismissOfflineBanner);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const claimQuest = useGameStore((s) => s.claimQuest);
  const startDispatch = useGameStore((s) => s.startDispatch);
  const collectDispatch = useGameStore((s) => s.collectDispatch);
  const visitNeighbor = useGameStore((s) => s.visitNeighbor);
  const renameCity = useGameStore((s) => s.renameCity);
  const resetGame = useGameStore((s) => s.resetGame);
  const loadFromJSON = useGameStore((s) => s.loadFromJSON);
  const showToast = useGameStore((s) => s.showToast);

  const [cityNameDraft, setCityNameDraft] = useState(city.cityName);
  const [importText, setImportText] = useState('');

  if (offlineWelcomeSec > 0 && activeModal === 'none') {
    const mins = Math.max(1, Math.round(offlineWelcomeSec / 60));
    return (
      <div className="modal-backdrop">
        <div className="modal-panel compact-modal">
          <div className="modal-header">
            <h2 className="inline-icon-text">
              <Sun size={20} color="#FACC15" /> Bienvenido de vuelta, Alcalde
            </h2>
            <button className="close-btn" onClick={dismissOfflineBanner}>
              <X size={18} />
            </button>
          </div>
          <p className="modal-lead">
            Estuviste fuera aprox. <strong>{mins} min</strong>. Tu ciudad siguió trabajando en tiempo real: se actualizaron obras, rentas, cultivos, energía y envíos logísticos.
          </p>
          <button className="btn-primary-action full-w" onClick={dismissOfflineBanner}>
            Continuar Gobernando
          </button>
        </div>
      </div>
    );
  }

  if (activeModal === 'none') return null;

  const thLevel = getTownHallLevel(city);
  const now = Date.now();

  return (
    <div className="modal-backdrop" onClick={() => setActiveModal('none')}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        {/* ==================== QUESTS MODAL ==================== */}
        {activeModal === 'quests' && (
          <>
            <div className="modal-header">
              <h2 className="inline-icon-text">
                <ClipboardCheck size={20} color="#FACC15" /> Consejería Urbana y Misiones
              </h2>
              <button className="close-btn" onClick={() => setActiveModal('none')}>
                <X size={20} />
              </button>
            </div>

            <div className="quests-list">
              {getActiveQuests(city).length === 0 ? (
                <div className="empty-state">
                  <Award size={22} color="#FACC15" />
                  <span>
                    Has completado todas las misiones disponibles en esta etapa. Sigue mejorando tu Ayuntamiento y expandiendo tu metrópolis.
                  </span>
                </div>
              ) : (
                getActiveQuests(city).map((q) => {
                  const ready = isQuestReadyToClaim(city, q);
                  const charName =
                    q.character === 'samantha'
                      ? 'Samantha'
                      : q.character === 'charlie'
                      ? 'Conductor Charlie'
                      : 'Capitán Marina';

                  return (
                    <div key={q.id} className={`quest-card ${ready ? 'quest-ready' : ''}`}>
                      <div className="quest-char-header">
                        <CharacterAvatarSvg role={q.character} size={34} />
                        <div>
                          <span className="char-badge">{charName}</span>
                          <h3>{q.title}</h3>
                        </div>
                      </div>
                      <p className="quest-dialogue">“{q.dialogue}”</p>

                      <div className="quest-objectives">
                        {q.objectives.map((obj) => {
                          const prog = getObjectiveProgress(city, obj);
                          const done = prog >= obj.requiredAmount;
                          return (
                            <div key={obj.id} className={`obj-row ${done ? 'done' : ''}`}>
                              <span className="inline-icon-text">
                                {done ? <CheckCircle2 size={14} color="#4ADE80" /> : <Clock size={14} />}
                                {obj.description}
                              </span>
                              <strong>
                                {Math.min(prog, obj.requiredAmount)}/{obj.requiredAmount}
                              </strong>
                            </div>
                          );
                        })}
                      </div>

                      <div className="quest-footer">
                        <div className="reward-tags">
                          {q.rewards.coins && (
                            <span className="inline-icon-text">
                              +{q.rewards.coins} <CoinIcon size={14} />
                            </span>
                          )}
                          {q.rewards.goods && (
                            <span className="inline-icon-text">
                              +{q.rewards.goods} <GoodsCrateIcon size={14} />
                            </span>
                          )}
                          {q.rewards.xp && <span>+{q.rewards.xp} XP</span>}
                          {q.rewards.permits && (
                            <span className="inline-icon-text">
                              +{q.rewards.permits} <PermitScrollIcon size={14} />
                            </span>
                          )}
                          {q.rewards.cash && (
                            <span className="inline-icon-text">
                              +{q.rewards.cash} <CityCashIcon size={14} />
                            </span>
                          )}
                        </div>

                        <button
                          disabled={!ready}
                          className="btn-claim-quest"
                          onClick={() => claimQuest(q.id)}
                        >
                          <CheckCircle2 size={16} />
                          {ready ? 'Reclamar Recompensa' : 'En Progreso'}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}

        {/* ==================== LOGISTICS (TRAINS & SHIPS) ==================== */}
        {activeModal === 'logistics' && (
          <>
            <div className="modal-header">
              <h2 className="inline-icon-text">
                <TrainFront size={20} color="#38BDF8" /> Red Ferroviaria y Puerto Comercial
              </h2>
              <button className="close-btn" onClick={() => setActiveModal('none')}>
                <X size={20} />
              </button>
            </div>

            <div className="logistics-section">
              <h3 className="inline-icon-text">
                <TrainFront size={17} /> Estación del Conductor Charlie
              </h3>
              {city.activeTrain ? (
                <div className="active-dispatch-card">
                  <span>
                    Ruta activa:{' '}
                    <strong>
                      {TRAIN_ROUTES.find((r) => r.id === city.activeTrain?.routeId)?.name}
                    </strong>
                  </span>
                  {city.activeTrain.readyToClaim ? (
                    <button
                      className="btn-claim-quest"
                      onClick={() => collectDispatch('train')}
                    >
                      <GoodsCrateIcon size={15} /> Descargar Mercancías del Tren
                    </button>
                  ) : (
                    <span className="transit-badge">
                      En viaje: {Math.max(1, Math.ceil((city.activeTrain.endsAt - now) / 1000))}s
                    </span>
                  )}
                </div>
              ) : (
                <div className="routes-grid">
                  {TRAIN_ROUTES.map((r) => {
                    const locked = thLevel < r.minTownHall;
                    return (
                      <div key={r.id} className="route-card">
                        <strong>{r.name}</strong>
                        <small>Destino: {r.destination}</small>
                        <div className="route-stats">
                          <span className="inline-icon-text">
                            <Clock size={12} /> {r.durationSec}s
                          </span>
                          <span className="inline-icon-text">
                            +{r.goodsReward} <GoodsCrateIcon size={12} />
                          </span>
                          <span className="inline-icon-text">
                            {Math.round(r.permitChance * 100)}% <PermitScrollIcon size={12} />
                          </span>
                        </div>
                        <button
                          disabled={locked}
                          className="btn-primary-action"
                          onClick={() => startDispatch('train', r.id)}
                        >
                          {locked ? (
                            `Ayunt. Nv.${r.minTownHall}`
                          ) : (
                            <span className="inline-icon-text">
                              Despachar ({r.costCoins} <CoinIcon size={13} />)
                            </span>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="logistics-section">
              <h3 className="inline-icon-text">
                <Anchor size={17} /> Puerto de la Capitán Marina
              </h3>
              {city.activeShip ? (
                <div className="active-dispatch-card">
                  <span>
                    Buque activo:{' '}
                    <strong>
                      {SHIP_ROUTES.find((r) => r.id === city.activeShip?.routeId)?.name}
                    </strong>
                  </span>
                  {city.activeShip.readyToClaim ? (
                    <button className="btn-claim-quest" onClick={() => collectDispatch('ship')}>
                      <Anchor size={15} /> Descargar Contenedores
                    </button>
                  ) : (
                    <span className="transit-badge">
                      Navegando: {Math.max(1, Math.ceil((city.activeShip.endsAt - now) / 1000))}s
                    </span>
                  )}
                </div>
              ) : (
                <div className="routes-grid">
                  {SHIP_ROUTES.map((r) => {
                    const locked = thLevel < r.minTownHall;
                    return (
                      <div key={r.id} className="route-card">
                        <strong>{r.name}</strong>
                        <small>Destino: {r.destination}</small>
                        <div className="route-stats">
                          <span className="inline-icon-text">
                            <Clock size={12} /> {r.durationSec}s
                          </span>
                          <span className="inline-icon-text">
                            +{r.goodsReward} <GoodsCrateIcon size={12} />
                          </span>
                          <span className="inline-icon-text">
                            {Math.round(r.permitChance * 100)}% <PermitScrollIcon size={12} />
                          </span>
                        </div>
                        <button
                          disabled={locked}
                          className="btn-primary-action"
                          onClick={() => startDispatch('ship', r.id)}
                        >
                          {locked ? (
                            `Ayunt. Nv.${r.minTownHall}`
                          ) : (
                            <span className="inline-icon-text">
                              Zarpar ({r.costCoins} <CoinIcon size={13} />)
                            </span>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {/* ==================== NEIGHBORS & FRANCHISES ==================== */}
        {activeModal === 'neighbors' && (
          <>
            <div className="modal-header">
              <h2 className="inline-icon-text">
                <Users size={20} color="#F43F5E" /> Ciudades Vecinas y Franquicias (
                <HeartRepIcon size={16} /> {city.reputationHearts})
              </h2>
              <button className="close-btn" onClick={() => setActiveModal('none')}>
                <X size={20} />
              </button>
            </div>
            <p className="modal-lead">
              Visita a tus vecinos a diario para ganar Energía, Monedas, Reputación y Permisos de Zona, o inaugura una sucursal de tu Franquicia en su territorio.
            </p>
            <div className="neighbors-grid">
              {city.neighbors.map((n) => (
                <div key={n.id} className="neighbor-card">
                  <div className="neighbor-top">
                    <CharacterAvatarSvg role={n.avatarRole} size={40} />
                    <div>
                      <h3>{n.name}</h3>
                      <small>
                        Alcalde: {n.mayorName} · Nivel {n.level} (Ayunt. Nv.{n.townHallLevel})
                      </small>
                    </div>
                  </div>
                  <p>{n.description}</p>
                  <div className="neighbor-meta">
                    <span>Visitas hoy: {n.dailyHelpsRemaining}/5</span>
                    <span>
                      Franquicia: {n.franchiseSlot.installedDefId ? 'Activa' : 'Lote Disponible'}
                    </span>
                  </div>
                  <button className="btn-primary-action" onClick={() => visitNeighbor(n.id)}>
                    <span className="inline-icon-text">
                      <Navigation size={14} /> Visitar Ciudad
                    </span>
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ==================== SETTINGS & CROSS-PLATFORM SAVE ==================== */}
        {activeModal === 'settings' && (
          <>
            <div className="modal-header">
              <h2 className="inline-icon-text">
                <Settings size={20} color="#38BDF8" /> Ajustes y Sincronización Multiplataforma
              </h2>
              <button className="close-btn" onClick={() => setActiveModal('none')}>
                <X size={20} />
              </button>
            </div>

            <div className="settings-block">
              <label>Nombre de tu Metrópolis:</label>
              <div className="inline-input-row">
                <input
                  value={cityNameDraft}
                  onChange={(e) => setCityNameDraft(e.target.value)}
                  maxLength={26}
                />
                <button
                  className="btn-primary-action"
                  onClick={() => {
                    renameCity(cityNameDraft);
                    showToast('Nombre de ciudad actualizado');
                  }}
                >
                  Guardar
                </button>
              </div>
            </div>

            <div className="settings-block">
              <label>Portabilidad Universal (Web · Windows · macOS · Linux · Android · iOS):</label>
              <div className="inline-input-row">
                <button
                  className="tool-mini-btn"
                  onClick={() => {
                    navigator.clipboard?.writeText(exportCityJSON(city));
                    showToast('Partida copiada al portapapeles');
                  }}
                >
                  <Copy size={15} /> Copiar Partida JSON
                </button>
                <button
                  className="tool-mini-btn"
                  onClick={() => {
                    const blob = new Blob([exportCityJSON(city)], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `${city.cityName.replace(/\s+/g, '_')}_save.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                >
                  <Download size={15} /> Descargar .JSON
                </button>
              </div>

              <textarea
                rows={3}
                placeholder="Pega aquí un archivo JSON de guardado para restaurar tu ciudad en cualquier dispositivo..."
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
              />
              {importText.trim().length > 0 && (
                <button
                  className="btn-primary-action"
                  onClick={() => {
                    if (loadFromJSON(importText)) setImportText('');
                  }}
                >
                  <span className="inline-icon-text">
                    <Upload size={15} /> Importar Partida
                  </span>
                </button>
              )}
            </div>

            <div className="settings-block danger-zone">
              <button className="tool-mini-btn danger" onClick={resetGame}>
                <RotateCcw size={15} /> Reiniciar Ciudad desde Cero
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
