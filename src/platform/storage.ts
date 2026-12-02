import { recomputeRoadConnectivity } from '../core/formulas';
import { tickSimulation } from '../core/simulation';
import { createStarterCity } from '../core/starterCity';
import { CitySaveState } from '../core/types';

const STORAGE_KEY = 'cityville_reborn_save_v1';

export function loadCityState(): { state: CitySaveState; offlineSeconds: number } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CitySaveState;
      if (parsed && parsed.version === 1 && Array.isArray(parsed.buildings)) {
        const now = Date.now();
        const offlineSeconds = Math.max(0, Math.floor((now - (parsed.lastSavedAt || now)) / 1000));
        recomputeRoadConnectivity(parsed.buildings);
        tickSimulation(parsed, now);
        return { state: parsed, offlineSeconds };
      }
    }
  } catch (err) {
    console.warn('Error loading saved city, creating fresh city:', err);
  }
  return { state: createStarterCity(), offlineSeconds: 0 };
}

export function saveCityState(state: CitySaveState): void {
  try {
    state.lastSavedAt = Date.now();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Failed to persist city state:', err);
  }
}

export function exportCityJSON(state: CitySaveState): string {
  return JSON.stringify(state, null, 2);
}

export function importCityJSON(raw: string): CitySaveState | null {
  try {
    const parsed = JSON.parse(raw) as CitySaveState;
    if (parsed && parsed.version === 1 && Array.isArray(parsed.buildings)) {
      recomputeRoadConnectivity(parsed.buildings);
      tickSimulation(parsed, Date.now());
      saveCityState(parsed);
      return parsed;
    }
  } catch {
    return null;
  }
  return null;
}
