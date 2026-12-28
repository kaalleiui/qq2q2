import { SavedPrefab } from './builderHelpers';
import { getModularAssetDef, MAX_WALL_OPENINGS } from './modularCatalog';

const PREFAB_STORAGE_KEY = 'kaze_no_oka_prefabs_v1';
export const MAX_SAVED_PREFABS = 24;
export const MAX_PREFAB_PARTS = 48;

export function listSavedPrefabs(): SavedPrefab[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(PREFAB_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidPrefab).slice(0, MAX_SAVED_PREFABS);
  } catch {
    return [];
  }
}

export function isValidPrefab(value: unknown): value is SavedPrefab {
  if (!value || typeof value !== 'object') return false;
  const p = value as Record<string, unknown>;
  if (typeof p.id !== 'string' || typeof p.name !== 'string') return false;
  if (!Array.isArray(p.parts) || p.parts.length === 0 || p.parts.length > MAX_PREFAB_PARTS) {
    return false;
  }
  for (const rawPart of p.parts) {
    if (!rawPart || typeof rawPart !== 'object') return false;
    const part = rawPart as Record<string, unknown>;
    if (typeof part.assetId !== 'string') return false;
    const def = getModularAssetDef(part.assetId);
    if (!def || def.kind !== 'prop') return false;
    if (
      typeof part.dx !== 'number' ||
      !Number.isFinite(part.dx) ||
      typeof part.dy !== 'number' ||
      !Number.isFinite(part.dy) ||
      typeof part.dz !== 'number' ||
      !Number.isFinite(part.dz) ||
      typeof part.rotationY !== 'number' ||
      !Number.isFinite(part.rotationY) ||
      typeof part.scale !== 'number' ||
      !Number.isFinite(part.scale) ||
      part.scale < 0.3 ||
      part.scale > 3
    ) {
      return false;
    }
    if (part.openings !== undefined) {
      if (!Array.isArray(part.openings) || part.openings.length > MAX_WALL_OPENINGS) return false;
    }
  }
  return true;
}

export function savePrefab(prefab: SavedPrefab): { ok: true; prefabs: SavedPrefab[] } | { ok: false; error: string } {
  if (!isValidPrefab(prefab)) {
    return { ok: false, error: 'Invalid prefab data.' };
  }
  const existing = listSavedPrefabs().filter((x) => x.id !== prefab.id);
  const next = [prefab, ...existing].slice(0, MAX_SAVED_PREFABS);
  try {
    window.localStorage.setItem(PREFAB_STORAGE_KEY, JSON.stringify(next));
    return { ok: true, prefabs: next };
  } catch {
    return { ok: false, error: 'Browser storage is full. Delete an old prefab first.' };
  }
}

export function deletePrefab(id: string): SavedPrefab[] {
  const next = listSavedPrefabs().filter((x) => x.id !== id);
  try {
    window.localStorage.setItem(PREFAB_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors on delete
  }
  return next;
}
