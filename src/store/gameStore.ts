import { create } from 'zustand';
import { soundFX } from '../audio/soundFX';
import {
  buildEntity,
  claimLogistics,
  claimQuestReward,
  clearObstacle,
  demolishEntity,
  dispatchLogistics,
  helpNeighborBuilding,
  interactWithBuilding,
  moveEntity,
  openOrCollectFranchise,
  refillEnergyWithCash,
  rushBuildingWithCash,
  tickSimulation,
  unlockZoneChunk,
  upgradeBuilding
} from '../core/simulation';
import { createStarterCity } from '../core/starterCity';
import { CitySaveState, CropId, FloatingFXEvent } from '../core/types';
import { importCityJSON, loadCityState, saveCityState } from '../platform/storage';

export type InteractionMode = 'pointer' | 'build' | 'move' | 'demolish';

export interface GameUIStore {
  city: CitySaveState;
  offlineWelcomeSec: number;
  mode: InteractionMode;
  placingDefId: string | null;
  movingBuildingUid: string | null;
  selectedBuildingUid: string | null;
  selectedCrop: CropId;
  visitingNeighborId: string | null; // null = viewing player's own city!
  activeModal: 'none' | 'quests' | 'logistics' | 'neighbors' | 'settings';
  toastMessage: string | null;
  fxQueue: FloatingFXEvent[];
  soundMuted: boolean;
  cameraRecenterSeq: number;

  // Actions
  dismissOfflineBanner: () => void;
  setMode: (mode: InteractionMode, defId?: string | null) => void;
  startMovingBuilding: (uid: string) => void;
  selectBuilding: (uid: string | null) => void;
  setSelectedCrop: (crop: CropId) => void;
  setActiveModal: (modal: GameUIStore['activeModal']) => void;
  visitNeighbor: (neighborId: string | null) => void;
  showToast: (msg: string) => void;
  toggleMute: () => void;
  recenterCamera: () => void;
  consumeFX: () => FloatingFXEvent[];

  // Simulation Commands
  runTick: () => void;
  placeAt: (x: number, y: number) => boolean;
  moveSelectedTo: (x: number, y: number) => boolean;
  demolishAtUid: (uid: string) => void;
  interactEntity: (uid: string) => void;
  upgradeEntity: (uid: string) => void;
  rushEntity: (uid: string) => void;
  clearObstacleById: (obsUid: string) => void;
  unlockZone: (cx: number, cy: number) => void;
  refillEnergy: () => void;
  startDispatch: (kind: 'train' | 'ship', routeId: string) => void;
  collectDispatch: (kind: 'train' | 'ship') => void;
  claimQuest: (questId: string) => void;
  helpNeighborAt: (buildingUid: string) => void;
  interactFranchise: (businessDefId?: string) => void;
  renameCity: (newName: string) => void;
  resetGame: () => void;
  loadFromJSON: (raw: string) => boolean;
}

const initialLoad = loadCityState();

function cloneCity(c: CitySaveState): CitySaveState {
  return structuredClone(c);
}

export const useGameStore = create<GameUIStore>((set, get) => ({
  city: initialLoad.state,
  offlineWelcomeSec: initialLoad.offlineSeconds > 30 ? initialLoad.offlineSeconds : 0,
  mode: 'pointer',
  placingDefId: null,
  movingBuildingUid: null,
  selectedBuildingUid: null,
  selectedCrop: 'strawberry',
  visitingNeighborId: null,
  activeModal: 'none',
  toastMessage: null,
  fxQueue: [],
  soundMuted: false,
  cameraRecenterSeq: 1,

  dismissOfflineBanner: () => set({ offlineWelcomeSec: 0 }),

  setMode: (mode, defId = null) => {
    soundFX.playClick();
    set({
      mode,
      placingDefId: mode === 'build' ? defId : null,
      movingBuildingUid: mode === 'move' ? get().movingBuildingUid : null,
      selectedBuildingUid: mode === 'pointer' ? get().selectedBuildingUid : null
    });
  },

  startMovingBuilding: (uid) => {
    soundFX.playClick();
    set({
      mode: 'move',
      movingBuildingUid: uid,
      placingDefId: null,
      selectedBuildingUid: uid
    });
  },

  selectBuilding: (uid) => {
    set({ selectedBuildingUid: uid });
  },

  setSelectedCrop: (crop) => {
    soundFX.playClick();
    set({ selectedCrop: crop });
  },

  setActiveModal: (modal) => {
    soundFX.playClick();
    set({ activeModal: modal });
  },

  visitNeighbor: (neighborId) => {
    soundFX.playClick();
    set({
      visitingNeighborId: neighborId,
      mode: 'pointer',
      placingDefId: null,
      movingBuildingUid: null,
      selectedBuildingUid: null,
      activeModal: 'none',
      cameraRecenterSeq: get().cameraRecenterSeq + 1
    });
  },

  showToast: (msg) => {
    set({ toastMessage: msg });
  },

  toggleMute: () => {
    const next = !get().soundMuted;
    soundFX.muted = next;
    set({ soundMuted: next });
  },

  recenterCamera: () => {
    soundFX.playClick();
    set({ cameraRecenterSeq: get().cameraRecenterSeq + 1 });
  },

  consumeFX: () => {
    const q = get().fxQueue;
    if (q.length === 0) return [];
    set({ fxQueue: [] });
    return q;
  },

  runTick: () => {
    const next = cloneCity(get().city);
    const fx = tickSimulation(next, Date.now());
    saveCityState(next);
    set((prev) => ({
      city: next,
      fxQueue: fx.length > 0 ? [...prev.fxQueue, ...fx] : prev.fxQueue
    }));
  },

  placeAt: (x, y) => {
    const { placingDefId, city } = get();
    if (!placingDefId) return false;
    const next = cloneCity(city);
    const res = buildEntity(next, placingDefId, x, y, Date.now());
    if (!res.ok) {
      soundFX.playError();
      set({ toastMessage: res.reason ?? 'No se puede construir aquí' });
      return false;
    }
    soundFX.playPlaceBuilding();
    saveCityState(next);
    // Keep placing mode active for roads & farm_plot & flower_park; return to pointer for big buildings
    const keepBuilding =
      placingDefId === 'road' || placingDefId === 'farm_plot' || placingDefId === 'flower_park';
    set((prev) => ({
      city: next,
      mode: keepBuilding ? 'build' : 'pointer',
      placingDefId: keepBuilding ? placingDefId : null,
      toastMessage: null,
      fxQueue: res.fx ? [...prev.fxQueue, ...res.fx] : prev.fxQueue
    }));
    return true;
  },

  moveSelectedTo: (x, y) => {
    const { movingBuildingUid, city } = get();
    if (!movingBuildingUid) return false;
    const next = cloneCity(city);
    const res = moveEntity(next, movingBuildingUid, x, y);
    if (!res.ok) {
      soundFX.playError();
      set({ toastMessage: res.reason ?? 'Ubicación inválida' });
      return false;
    }
    soundFX.playPlaceBuilding();
    saveCityState(next);
    set((prev) => ({
      city: next,
      mode: 'pointer',
      movingBuildingUid: null,
      toastMessage: null,
      fxQueue: res.fx ? [...prev.fxQueue, ...res.fx] : prev.fxQueue
    }));
    return true;
  },

  demolishAtUid: (uid) => {
    const next = cloneCity(get().city);
    const res = demolishEntity(next, uid);
    if (!res.ok) {
      soundFX.playError();
      set({ toastMessage: res.reason ?? 'No se puede demoler' });
      return;
    }
    soundFX.playPlaceBuilding();
    saveCityState(next);
    set((prev) => ({
      city: next,
      selectedBuildingUid: prev.selectedBuildingUid === uid ? null : prev.selectedBuildingUid,
      fxQueue: res.fx ? [...prev.fxQueue, ...res.fx] : prev.fxQueue
    }));
  },

  interactEntity: (uid) => {
    const { city, selectedCrop } = get();
    const next = cloneCity(city);
    const res = interactWithBuilding(next, uid, selectedCrop, Date.now());
    if (!res.ok) {
      // Select building so inspector opens with details!
      soundFX.playClick();
      set({ selectedBuildingUid: uid, toastMessage: res.reason ?? null });
      return;
    }
    const targetB = city.buildings.find((b) => b.uid === uid);
    if (targetB?.defId === 'farm_plot') {
      soundFX.playHarvest();
    } else {
      soundFX.playCoin();
    }
    saveCityState(next);
    set((prev) => ({
      city: next,
      toastMessage: null,
      fxQueue: res.fx ? [...prev.fxQueue, ...res.fx] : prev.fxQueue
    }));
  },

  upgradeEntity: (uid) => {
    const next = cloneCity(get().city);
    const res = upgradeBuilding(next, uid, Date.now());
    if (!res.ok) {
      soundFX.playError();
      set({ toastMessage: res.reason ?? 'No se puede mejorar' });
      return;
    }
    soundFX.playUpgrade();
    saveCityState(next);
    set((prev) => ({
      city: next,
      toastMessage: '¡Obra de mejora iniciada!',
      fxQueue: res.fx ? [...prev.fxQueue, ...res.fx] : prev.fxQueue
    }));
  },

  rushEntity: (uid) => {
    const next = cloneCity(get().city);
    const res = rushBuildingWithCash(next, uid, Date.now());
    if (!res.ok) {
      soundFX.playError();
      set({ toastMessage: res.reason ?? 'City Cash insuficiente' });
      return;
    }
    soundFX.playUpgrade();
    saveCityState(next);
    set((prev) => ({
      city: next,
      fxQueue: res.fx ? [...prev.fxQueue, ...res.fx] : prev.fxQueue
    }));
  },

  clearObstacleById: (obsUid) => {
    const next = cloneCity(get().city);
    const res = clearObstacle(next, obsUid);
    if (!res.ok) {
      soundFX.playError();
      set({ toastMessage: res.reason ?? 'No se puede despejar' });
      return;
    }
    soundFX.playHarvest();
    saveCityState(next);
    set((prev) => ({
      city: next,
      fxQueue: res.fx ? [...prev.fxQueue, ...res.fx] : prev.fxQueue
    }));
  },

  unlockZone: (cx, cy) => {
    const next = cloneCity(get().city);
    const res = unlockZoneChunk(next, cx, cy);
    if (!res.ok) {
      soundFX.playError();
      set({ toastMessage: res.reason ?? 'Requisitos pendientes para expandir zona' });
      return;
    }
    soundFX.playQuestComplete();
    saveCityState(next);
    set((prev) => ({
      city: next,
      toastMessage: '¡Nueva parcela desbloqueada y anexada a tu ciudad!',
      fxQueue: res.fx ? [...prev.fxQueue, ...res.fx] : prev.fxQueue
    }));
  },

  refillEnergy: () => {
    const next = cloneCity(get().city);
    const res = refillEnergyWithCash(next);
    if (!res.ok) {
      soundFX.playError();
      set({ toastMessage: res.reason ?? 'No disponible' });
      return;
    }
    soundFX.playUpgrade();
    saveCityState(next);
    set((prev) => ({
      city: next,
      fxQueue: res.fx ? [...prev.fxQueue, ...res.fx] : prev.fxQueue
    }));
  },

  startDispatch: (kind, routeId) => {
    const next = cloneCity(get().city);
    const res = dispatchLogistics(next, kind, routeId, Date.now());
    if (!res.ok) {
      soundFX.playError();
      set({ toastMessage: res.reason ?? 'No disponible' });
      return;
    }
    soundFX.playPlaceBuilding();
    saveCityState(next);
    set((prev) => ({
      city: next,
      fxQueue: res.fx ? [...prev.fxQueue, ...res.fx] : prev.fxQueue
    }));
  },

  collectDispatch: (kind) => {
    const next = cloneCity(get().city);
    const res = claimLogistics(next, kind);
    if (!res.ok) {
      soundFX.playError();
      set({ toastMessage: res.reason ?? 'Aún no listo' });
      return;
    }
    soundFX.playQuestComplete();
    saveCityState(next);
    set((prev) => ({
      city: next,
      fxQueue: res.fx ? [...prev.fxQueue, ...res.fx] : prev.fxQueue
    }));
  },

  claimQuest: (questId) => {
    const next = cloneCity(get().city);
    const res = claimQuestReward(next, questId);
    if (!res.ok) {
      soundFX.playError();
      set({ toastMessage: res.reason ?? 'Aún no completada' });
      return;
    }
    soundFX.playQuestComplete();
    saveCityState(next);
    set((prev) => ({
      city: next,
      toastMessage: 'Misión completada: recompensas entregadas',
      fxQueue: res.fx ? [...prev.fxQueue, ...res.fx] : prev.fxQueue
    }));
  },

  helpNeighborAt: (buildingUid) => {
    const { visitingNeighborId, city } = get();
    if (!visitingNeighborId) return;
    const next = cloneCity(city);
    const res = helpNeighborBuilding(next, visitingNeighborId, buildingUid);
    if (!res.ok) {
      soundFX.playError();
      set({ toastMessage: res.reason ?? 'No puedes ayudar aquí' });
      return;
    }
    soundFX.playCoin();
    saveCityState(next);
    set((prev) => ({
      city: next,
      fxQueue: res.fx ? [...prev.fxQueue, ...res.fx] : prev.fxQueue
    }));
  },

  interactFranchise: (businessDefId = 'bakery') => {
    const { visitingNeighborId, city } = get();
    if (!visitingNeighborId) return;
    const next = cloneCity(city);
    const res = openOrCollectFranchise(next, visitingNeighborId, businessDefId, Date.now());
    if (!res.ok) {
      soundFX.playError();
      set({ toastMessage: res.reason ?? 'Acción de franquicia no disponible' });
      return;
    }
    soundFX.playQuestComplete();
    saveCityState(next);
    set((prev) => ({
      city: next,
      fxQueue: res.fx ? [...prev.fxQueue, ...res.fx] : prev.fxQueue
    }));
  },

  renameCity: (newName) => {
    const clean = newName.trim().slice(0, 26);
    if (!clean) return;
    const next = cloneCity(get().city);
    next.cityName = clean;
    saveCityState(next);
    set({ city: next });
  },

  resetGame: () => {
    const fresh = createStarterCity(Date.now());
    saveCityState(fresh);
    soundFX.playQuestComplete();
    set({
      city: fresh,
      mode: 'pointer',
      placingDefId: null,
      movingBuildingUid: null,
      selectedBuildingUid: null,
      visitingNeighborId: null,
      activeModal: 'none',
      toastMessage: 'Nueva ciudad fundada con éxito',
      cameraRecenterSeq: get().cameraRecenterSeq + 1
    });
  },

  loadFromJSON: (raw) => {
    const imported = importCityJSON(raw);
    if (!imported) {
      soundFX.playError();
      set({ toastMessage: 'Código JSON inválido' });
      return false;
    }
    soundFX.playQuestComplete();
    set({
      city: imported,
      visitingNeighborId: null,
      activeModal: 'none',
      toastMessage: 'Ciudad importada con éxito',
      cameraRecenterSeq: get().cameraRecenterSeq + 1
    });
    return true;
  }
}));
