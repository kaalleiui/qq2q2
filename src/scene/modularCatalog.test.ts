import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clampPropScale,
  computeStackedElevation,
  computeWallOpeningPlacement,
  getAssetsByCategory,
  getModularAssetDef,
  MAX_PROP_SCALE,
  MAX_WALL_OPENINGS,
  MIN_PROP_SCALE,
  MODULAR_ASSETS,
  MODULAR_CATEGORIES,
  snapPlacementPoint,
  stepPropRotation,
} from './modularCatalog';
import { TerrainDeformer } from './terrainDeform';
import {
  FLAT_ISLAND_ELEVATION,
  flatIslandEdgeDistance,
  getIslandPreset,
  groundHeightAt,
  pathFactorAt,
  setIslandPreset,
  WATER_LEVEL,
} from './terrainMath';
import {
  compressTerrainState,
  MAX_SAVED_PROPS,
  validateImportedSnapshot,
  VILLAGE_SCHEMA_VERSION,
} from './villageStorage';

test('flat-island plateau stays level inside bounds and slopes to sea outside', () => {
  const prevPreset = getIslandPreset();
  try {
    setIslandPreset('flat-island');
    assert.ok(flatIslandEdgeDistance(0, 0) < 0);
    assert.equal(groundHeightAt(0, 0), FLAT_ISLAND_ELEVATION);
    assert.equal(groundHeightAt(12, -10), FLAT_ISLAND_ELEVATION);
    assert.equal(groundHeightAt(-14, 14), FLAT_ISLAND_ELEVATION);
    assert.equal(pathFactorAt(0, 0), 0);
    assert.equal(pathFactorAt(-3.8, 10), 0);

    // Outside plateau slopes smoothly below elevation toward sea level
    const outerH = groundHeightAt(55, 55);
    assert.ok(outerH < WATER_LEVEL);
  } finally {
    setIslandPreset(prevPreset);
  }
});

test('modular catalog defines 6 categories with non-empty unique asset ids', () => {
  assert.equal(MODULAR_CATEGORIES.length, 6);
  const ids = new Set<string>();
  for (const cat of MODULAR_CATEGORIES) {
    const items = getAssetsByCategory(cat.id);
    assert.ok(items.length > 0, `Category ${cat.id} should have items`);
    for (const item of items) {
      assert.ok(!ids.has(item.id), `Duplicate asset id: ${item.id}`);
      ids.add(item.id);
    }
  }
  assert.equal(ids.size, MODULAR_ASSETS.length);
  assert.ok(getModularAssetDef('garden_bed')?.canStackOn);
  assert.equal(getModularAssetDef('plant_sprout')?.stageTag, 'Stage 1');
  assert.equal(getModularAssetDef('full_cottage')?.kind, 'building');
  assert.equal(getModularAssetDef('full_bridge')?.kind, 'bridge');
});

test('snap, stacking elevation, rotation step, and scale clamping helpers', () => {
  assert.deepEqual(snapPlacementPoint(1.26, -0.74, true, 0.5), { x: 1.5, z: -0.5 });
  assert.deepEqual(snapPlacementPoint(1.26, -0.74, true, 1.0), { x: 1, z: -1 });
  assert.deepEqual(snapPlacementPoint(1.26, -0.74, false, 0.5), { x: 1.26, z: -0.74 });

  // Stacking inside a garden bed scales the stackTopOffset cleanly
  const stackedY = computeStackedElevation(3.5, 2.8, 0.46, 1.5);
  assert.ok(Math.abs(stackedY - (2.8 + 0.46 * 1.5)) < 1e-6);
  assert.equal(computeStackedElevation(2.8, null, null, null), 2.8);

  // Rotation snaps to 90° with grid on, 45° with grid off
  assert.ok(Math.abs(stepPropRotation(0, 1, true) - Math.PI / 2) < 1e-6);
  assert.ok(Math.abs(stepPropRotation(0, -1, false) - -Math.PI / 4) < 1e-6);

  // Scale clamped to [0.6, 1.6]
  assert.equal(clampPropScale(0.1), MIN_PROP_SCALE);
  assert.equal(clampPropScale(3.2), MAX_PROP_SCALE);
  assert.equal(clampPropScale(1.24), 1.2);
});

test('villageStorage validates legacy snapshots and modular props payloads', () => {
  const deformer = new TerrainDeformer(128, 190);
  const terrain = compressTerrainState(deformer);

  // Legacy snapshot omitting islandPreset and props
  const legacyRaw = JSON.stringify({
    schemaVersion: VILLAGE_SCHEMA_VERSION,
    id: 'legacy-1',
    name: 'Legacy Village',
    savedAt: '2026-01-01T00:00:00.000Z',
    mood: 'noon',
    villageSeed: 1042,
    structures: [],
    terrain,
    waterBasins: [],
  });
  const legacyRes = validateImportedSnapshot(legacyRaw);
  assert.equal(legacyRes.ok, true);
  assert.equal(legacyRes.snapshot?.islandPreset, 'village');
  assert.deepEqual(legacyRes.snapshot?.props, []);

  // Flat-island snapshot with modular props round-trips cleanly
  const modularRaw = JSON.stringify({
    schemaVersion: VILLAGE_SCHEMA_VERSION,
    id: 'flat-1',
    name: 'Studio Island',
    savedAt: '2026-12-27T00:00:00.000Z',
    mood: 'golden',
    islandPreset: 'flat-island',
    villageSeed: 42,
    structures: [],
    props: [
      {
        id: 'prop-1',
        assetId: 'garden_bed',
        x: 2,
        y: FLAT_ISLAND_ELEVATION,
        z: 1,
        rotationY: 0,
        scale: 1.0,
        seed: 7,
      },
      {
        id: 'prop-2',
        assetId: 'plant_bloom',
        x: 2,
        y: FLAT_ISLAND_ELEVATION + 0.46,
        z: 1,
        rotationY: 1.57,
        scale: 1.2,
        seed: 8,
      },
    ],
    terrain,
    waterBasins: [],
  });
  const modRes = validateImportedSnapshot(modularRaw);
  assert.equal(modRes.ok, true);
  assert.equal(modRes.snapshot?.islandPreset, 'flat-island');
  assert.equal(modRes.snapshot?.props?.length, 2);

  // Reject excessive props count
  const tooManyProps = Array.from({ length: MAX_SAVED_PROPS + 1 }, (_, i) => ({
    id: `p-${i}`,
    assetId: 'clay_brick',
    x: 0,
    y: 2.8,
    z: 0,
    rotationY: 0,
    scale: 1,
    seed: i,
  }));
  const badRes = validateImportedSnapshot(
    JSON.stringify({
      schemaVersion: VILLAGE_SCHEMA_VERSION,
      id: 'bad-1',
      name: 'Too Many Props',
      savedAt: '2026-12-27T00:00:00.000Z',
      mood: 'noon',
      islandPreset: 'flat-island',
      villageSeed: 1,
      structures: [],
      props: tooManyProps,
      terrain,
      waterBasins: [],
    })
  );
  assert.equal(badRes.ok, false);

  // Reject unknown islandPreset
  const badPresetRes = validateImportedSnapshot(
    JSON.stringify({
      schemaVersion: VILLAGE_SCHEMA_VERSION,
      id: 'bad-2',
      name: 'Bad Preset',
      savedAt: '2026-12-27T00:00:00.000Z',
      mood: 'noon',
      islandPreset: 'volcano',
      villageSeed: 1,
      structures: [],
      terrain,
      waterBasins: [],
    })
  );
  assert.equal(badPresetRes.ok, false);
});

test('pure walls, floors, wooden door, and window carving placement math', () => {
  const plasterWall = getModularAssetDef('plaster_wall')!;
  const stoneWall = getModularAssetDef('stone_wall')!;
  const brickWall = getModularAssetDef('brick_wall')!;
  const woodFloor = getModularAssetDef('wood_floor')!;
  const stoneFloor = getModularAssetDef('stone_floor')!;
  const door = getModularAssetDef('wooden_door')!;
  const carveWindow = getModularAssetDef('carve_window')!;
  const archedWindow = getModularAssetDef('arched_window')!;

  // All 3 walls share clean bare 2.0 x 2.2 x 0.3 carvable dimensions
  for (const w of [plasterWall, stoneWall, brickWall]) {
    assert.equal(w.canCarve, true);
    assert.equal(w.width, 2.0);
    assert.equal(w.height, 2.2);
    assert.equal(w.depth, 0.3);
  }
  assert.equal(woodFloor.width, 2.0);
  assert.equal(stoneFloor.width, 2.0);
  assert.equal(door.isDoor, true);
  assert.equal(carveWindow.kind, 'carve');
  assert.equal(archedWindow.carveKind, 'window');

  // Door always anchors cleanly at floor level (v = 0) and clamps inside side margins
  const doorRes = computeWallOpeningPlacement(plasterWall, door, 99, 1.8, [], 'door-1');
  assert.equal(doorRes.ok, true);
  if (doorRes.ok) {
    assert.equal(doorRes.opening.v, 0);
    assert.equal(doorRes.opening.kind, 'door');
    assert.ok(doorRes.opening.u + doorRes.opening.width * 0.5 <= plasterWall.width * 0.5 - 0.15);
  }

  // Bare window opening clamps safely above bottomMargin and below topMargin
  const winRes = computeWallOpeningPlacement(stoneWall, carveWindow, -99, -2, [], 'win-1');
  assert.equal(winRes.ok, true);
  if (winRes.ok) {
    assert.equal(winRes.opening.bare, true);
    assert.ok(winRes.opening.v >= 0.24);
    assert.ok(winRes.opening.u - winRes.opening.width * 0.5 >= -stoneWall.width * 0.5 + 0.15);
  }

  // Overlapping opening rejected
  if (winRes.ok) {
    const overlap = computeWallOpeningPlacement(stoneWall, archedWindow, winRes.opening.u, winRes.opening.v + 0.4, [winRes.opening], 'win-2');
    assert.equal(overlap.ok, false);
  }

  // Cannot carve a floor slab or exceed MAX_WALL_OPENINGS
  const badTarget = computeWallOpeningPlacement(woodFloor, carveWindow, 0, 0.5, [], 'bad-1');
  assert.equal(badTarget.ok, false);
  const fullList = Array.from({ length: MAX_WALL_OPENINGS }, (_, i) => ({
    id: `o-${i}`,
    kind: 'window' as const,
    u: 0,
    v: 0.5,
    width: 0.3,
    height: 0.3,
  }));
  const overLimit = computeWallOpeningPlacement(brickWall, carveWindow, 0, 1.0, fullList, 'over-1');
  assert.equal(overLimit.ok, false);
});

test('villageStorage validates and round-trips wall openings and door state', () => {
  const deformer = new TerrainDeformer(128, 190);
  const terrain = compressTerrainState(deformer);

  const validRaw = JSON.stringify({
    schemaVersion: VILLAGE_SCHEMA_VERSION,
    id: 'wall-1',
    name: 'Carved Wall Test',
    savedAt: '2026-12-27T00:00:00.000Z',
    mood: 'noon',
    islandPreset: 'flat-island',
    villageSeed: 99,
    structures: [],
    props: [
      {
        id: 'wall-a',
        assetId: 'plaster_wall',
        x: 0,
        y: FLAT_ISLAND_ELEVATION,
        z: 0,
        rotationY: 0,
        scale: 1,
        seed: 1,
        isOpen: true,
        openings: [
          {
            id: 'op-1',
            kind: 'window',
            u: -0.3,
            v: 0.85,
            width: 0.72,
            height: 0.88,
            arch: true,
            bare: false,
          },
          {
            id: 'op-2',
            kind: 'door',
            u: 0.42,
            v: 0,
            width: 0.84,
            height: 1.72,
          },
        ],
      },
    ],
    terrain,
    waterBasins: [],
  });
  const okRes = validateImportedSnapshot(validRaw);
  assert.equal(okRes.ok, true);
  assert.equal(okRes.snapshot?.props?.[0]?.openings?.length, 2);
  assert.equal(okRes.snapshot?.props?.[0]?.isOpen, true);

  // Reject exceeding MAX_WALL_OPENINGS
  const badOpenings = Array.from({ length: MAX_WALL_OPENINGS + 1 }, (_, i) => ({
    id: `op-${i}`,
    kind: 'window',
    u: 0,
    v: 0.6,
    width: 0.4,
    height: 0.4,
  }));
  const badRes = validateImportedSnapshot(
    JSON.stringify({
      schemaVersion: VILLAGE_SCHEMA_VERSION,
      id: 'wall-bad',
      name: 'Too Many Openings',
      savedAt: '2026-12-27T00:00:00.000Z',
      mood: 'noon',
      islandPreset: 'flat-island',
      villageSeed: 1,
      structures: [],
      props: [
        {
          id: 'wall-b',
          assetId: 'stone_wall',
          x: 0,
          y: FLAT_ISLAND_ELEVATION,
          z: 0,
          rotationY: 0,
          scale: 1,
          seed: 2,
          openings: badOpenings,
        },
      ],
      terrain,
      waterBasins: [],
    })
  );
  assert.equal(badRes.ok, false);
});

test('sculptWatertightRock keeps shared corners of non-indexed geometries 100% welded', async () => {
  const THREE = await import('three');
  const { sculptWatertightRock } = await import('./modularAssetBuilder');

  for (const geom of [
    new THREE.DodecahedronGeometry(0.92, 1),
    new THREE.DodecahedronGeometry(0.88, 0),
    new THREE.CylinderGeometry(1.04, 1.18, 0.38, 9, 2),
  ]) {
    const pos = geom.attributes.position as InstanceType<typeof THREE.BufferAttribute>;
    const beforeGroups = new Map<string, number[]>();
    for (let i = 0; i < pos.count; i++) {
      const k = `${Math.round(pos.getX(i) * 1000)},${Math.round(pos.getY(i) * 1000)},${Math.round(pos.getZ(i) * 1000)}`;
      const arr = beforeGroups.get(k);
      if (arr) arr.push(i);
      else beforeGroups.set(k, [i]);
    }

    sculptWatertightRock(geom, 42, { amp: 0.22, flattenBottom: 0.28, taperTop: 0.3 });

    for (const indices of beforeGroups.values()) {
      const [first, ...rest] = indices;
      for (const idx of rest) {
        assert.ok(Math.abs(pos.getX(idx) - pos.getX(first)) < 1e-6, 'X seam split');
        assert.ok(Math.abs(pos.getY(idx) - pos.getY(first)) < 1e-6, 'Y seam split');
        assert.ok(Math.abs(pos.getZ(idx) - pos.getZ(first)) < 1e-6, 'Z seam split');
      }
    }
  }
});

