import { ModularAssetDef, ModularAssetId, WallOpening } from './modularCatalog';

export interface MinimalPropPlacement {
  id: string;
  assetId: ModularAssetId;
  x: number;
  y: number;
  z: number;
  rotationY: number;
  scale: number;
  seed: number;
  openings?: WallOpening[];
  isOpen?: boolean;
}

export interface PrefabPartRecord {
  assetId: ModularAssetId;
  dx: number;
  dy: number;
  dz: number;
  rotationY: number;
  scale: number;
  seed: number;
  openings?: WallOpening[];
  isOpen?: boolean;
}

export interface SavedPrefab {
  id: string;
  name: string;
  createdAt: string;
  parts: PrefabPartRecord[];
}

export interface LineStampPoint {
  x: number;
  z: number;
  rotationY: number;
}

/**
 * Generates an evenly spaced, straight axis-aligned chain of modular placement points
 * between dragStart and dragEnd (ideal for walls, floors, fences, and stone paths).
 */
export function computeDragLinePlacements(
  startX: number,
  startZ: number,
  endX: number,
  endZ: number,
  stepMeters: number,
  maxCount = 24
): LineStampPoint[] {
  const step = Math.max(0.5, stepMeters);
  const dx = endX - startX;
  const dz = endZ - startZ;
  const dist = Math.hypot(dx, dz);

  if (dist < step * 0.45) {
    return [{ x: startX, z: startZ, rotationY: 0 }];
  }

  // Snap drag direction cleanly to X, Z, or 45-degree diagonal if close
  const dirAngle = Math.atan2(dx, dz);
  const snappedAngle = Math.round(dirAngle / (Math.PI / 2)) * (Math.PI / 2);
  const dirX = Math.sin(snappedAngle);
  const dirZ = Math.cos(snappedAngle);
  const projLen = dx * dirX + dz * dirZ;
  const count = Math.max(1, Math.min(maxCount, Math.floor(Math.max(0, projLen) / step) + 1));
  const rotY = snappedAngle + Math.PI / 2;

  const out: LineStampPoint[] = [];
  for (let i = 0; i < count; i++) {
    out.push({
      x: Math.round((startX + dirX * i * step) * 1000) / 1000,
      z: Math.round((startZ + dirZ * i * step) * 1000) / 1000,
      rotationY: rotY,
    });
  }
  return out;
}

/**
 * Computes auto-join snapping for wall corners (sealing 90° and inline seams cleanly)
 * and roof/gable/chimney stacking onto nearby walls or roof pieces.
 */
export function computeSmartSnap(
  placingDef: ModularAssetDef,
  x: number,
  y: number,
  z: number,
  rotationY: number,
  scale: number,
  existingProps: MinimalPropPlacement[],
  getDef: (id: string) => ModularAssetDef | undefined
): { x: number; y: number; z: number; rotationY: number; snappedKind: 'none' | 'wallCorner' | 'roofTop' } {
  let outX = x;
  let outY = y;
  let outZ = z;
  let outRot = rotationY;
  let snappedKind: 'none' | 'wallCorner' | 'roofTop' = 'none';

  // 1) Wall endpoint corner/inline auto-joining
  if (placingDef.canCarve) {
    const myHalfW = placingDef.width * 0.5 * scale;
    const myHalfD = placingDef.depth * 0.5 * scale;
    const snapRadius = 0.65;
    let bestDist = snapRadius;

    for (const other of existingProps) {
      const otherDef = getDef(other.assetId);
      if (!otherDef || !otherDef.canCarve) continue;
      if (Math.abs(other.y - y) > 0.6) continue;

      const oHalfW = otherDef.width * 0.5 * other.scale;
      const oCos = Math.cos(other.rotationY);
      const oSin = Math.sin(other.rotationY);
      const mCos = Math.cos(rotationY);
      const mSin = Math.sin(rotationY);

      // Compare alignment angle (inline vs perpendicular corner)
      const dot = Math.abs(oCos * mCos + oSin * mSin);
      const isCorner = dot < 0.35;

      // Two endpoints of existing wall in world XZ
      for (const side of [-1, 1]) {
        const ex = other.x + oCos * oHalfW * side;
        const ez = other.z - oSin * oHalfW * side;

        // Candidate center for placing wall depending on inline or corner join
        const offsetAlongMyAxis = isCorner ? myHalfW - myHalfD * 0.5 : myHalfW;
        const perpSign = isCorner ? side : 0;
        const cx =
          ex +
          mCos * offsetAlongMyAxis * side +
          (isCorner ? -mSin * (otherDef.depth * 0.5 * other.scale) * perpSign * 0.1 : 0);
        const cz =
          ez -
          mSin * offsetAlongMyAxis * side +
          (isCorner ? -mCos * (otherDef.depth * 0.5 * other.scale) * perpSign * 0.1 : 0);

        const d = Math.hypot(x - cx, z - cz);
        if (d < bestDist) {
          bestDist = d;
          outX = Math.round(cx * 1000) / 1000;
          outZ = Math.round(cz * 1000) / 1000;
          outY = other.y;
          snappedKind = 'wallCorner';
        }
      }
    }
    return { x: outX, y: outY, z: outZ, rotationY: outRot, snappedKind };
  }

  // 2) Roof / Gable / Chimney smart top-of-wall snapping
  if (placingDef.isRoofSnap) {
    let bestDist = 1.15;
    for (const other of existingProps) {
      const otherDef = getDef(other.assetId);
      if (!otherDef || (!otherDef.canCarve && !otherDef.isRoofSnap)) continue;
      const d = Math.hypot(x - other.x, z - other.z);
      if (d < bestDist) {
        bestDist = d;
        outX = other.x;
        outZ = other.z;
        outY = other.y + (otherDef.canCarve ? otherDef.height * other.scale : otherDef.stackTopOffset * other.scale);
        outRot = other.rotationY;
        snappedKind = 'roofTop';
      }
    }
  }

  return { x: outX, y: outY, z: outZ, rotationY: outRot, snappedKind };
}

/**
 * Tests whether a projected screen point (px, py) lies inside a drag-selection marquee box.
 */
export function isPointInMarquee(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): boolean {
  const minX = Math.min(x1, x2);
  const maxX = Math.max(x1, x2);
  const minY = Math.min(y1, y2);
  const maxY = Math.max(y1, y2);
  return px >= minX && px <= maxX && py >= minY && py <= maxY;
}

/**
 * Normalizes a group of selected props into a reusable centered prefab definition.
 */
export function createPrefabFromProps(
  name: string,
  props: MinimalPropPlacement[],
  id = `prefab-${Date.now()}`
): SavedPrefab | null {
  if (props.length === 0) return null;
  let sumX = 0;
  let minY = Infinity;
  let sumZ = 0;
  for (const p of props) {
    sumX += p.x;
    if (p.y < minY) minY = p.y;
    sumZ += p.z;
  }
  const cx = sumX / props.length;
  const cz = sumZ / props.length;

  const parts: PrefabPartRecord[] = props.map((p) => ({
    assetId: p.assetId,
    dx: Math.round((p.x - cx) * 1000) / 1000,
    dy: Math.round((p.y - minY) * 1000) / 1000,
    dz: Math.round((p.z - cz) * 1000) / 1000,
    rotationY: Math.round(p.rotationY * 1000) / 1000,
    scale: p.scale,
    seed: p.seed,
    openings: p.openings ? p.openings.map((o) => ({ ...o })) : undefined,
    isOpen: p.isOpen,
  }));

  return {
    id,
    name: name.trim().slice(0, 36) || 'Custom Prefab',
    createdAt: new Date().toISOString(),
    parts,
  };
}

/**
 * Expands a saved prefab at a target world position and rotation into individual prop placements.
 */
export function instantiatePrefabAt(
  prefab: SavedPrefab,
  worldX: number,
  worldY: number,
  worldZ: number,
  groupRotationY: number,
  groupScale = 1,
  idPrefix = `prop-${Date.now()}`
): MinimalPropPlacement[] {
  const cos = Math.cos(groupRotationY);
  const sin = Math.sin(groupRotationY);
  return prefab.parts.map((part, idx) => {
    const sx = part.dx * groupScale;
    const sz = part.dz * groupScale;
    return {
      id: `${idPrefix}-${idx}`,
      assetId: part.assetId,
      x: Math.round((worldX + sx * cos + sz * sin) * 1000) / 1000,
      y: Math.round((worldY + part.dy * groupScale) * 1000) / 1000,
      z: Math.round((worldZ - sx * sin + sz * cos) * 1000) / 1000,
      rotationY: part.rotationY + groupRotationY,
      scale: part.scale * groupScale,
      seed: part.seed + idx * 13,
      openings: part.openings ? part.openings.map((o) => ({ ...o })) : undefined,
      isOpen: part.isOpen,
    };
  });
}

/**
 * Maps a continuous plant growth slider [0, 1] into a smooth organic scale & stage factor.
 */
export function computeGrowthScaleFactor(
  assetId: ModularAssetId,
  growthStage: number
): number {
  const g = Math.max(0, Math.min(1, growthStage));
  switch (assetId) {
    case 'plant_sprout':
      return 0.35 + Math.min(1, g * 2.2) * 0.65;
    case 'plant_sapling':
      return g < 0.12 ? 0.15 : 0.25 + Math.min(1, (g - 0.12) / 0.45) * 0.75;
    case 'plant_bud':
      return g < 0.3 ? 0.12 : 0.2 + Math.min(1, (g - 0.3) / 0.45) * 0.8;
    case 'plant_bloom':
      return g < 0.5 ? 0.1 : 0.18 + Math.min(1, (g - 0.5) / 0.38) * 0.82;
    case 'plant_harvest':
      return g < 0.6 ? 0.1 : 0.18 + Math.min(1, (g - 0.6) / 0.35) * 0.82;
    case 'broadleaf_oak':
    case 'layered_pine':
    case 'leafy_shrub':
      return 0.48 + g * 0.52;
    default:
      return 1.0;
  }
}
