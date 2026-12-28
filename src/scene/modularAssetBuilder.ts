import * as THREE from 'three';
import { getModularAssetDef, ModularAssetId, WallOpening } from './modularCatalog';
import { mulberry32 } from './terrainMath';
import {
  createInkOutlineMaterial,
  createModularFoliageMaterial,
  createOpticalLanternGlowMaterial,
  createStylizedObjectMaterial,
  SharedShaderUniforms,
} from './stylizedShaders';

let cachedContactShadowTex: THREE.CanvasTexture | null = null;

/** Soft radial ground contact-shadow disc texture shared across placed modular props. */
export function createContactShadowTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  if (cachedContactShadowTex) return cachedContactShadowTex;
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(34, 42, 48, 0.34)');
  grad.addColorStop(0.55, 'rgba(34, 42, 48, 0.16)');
  grad.addColorStop(1, 'rgba(34, 42, 48, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  cachedContactShadowTex = tex;
  return tex;
}

function addWarmGlowHalo(
  parent: THREE.Group,
  u: SharedShaderUniforms,
  x: number,
  y: number,
  z: number,
  scale = 1.8,
  tintHex = '#ffd27a'
): THREE.Mesh {
  const mat = createOpticalLanternGlowMaterial(u, tintHex);
  mat.uniforms.uScale.value = scale;
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  halo.position.set(x, y, z);
  halo.userData.isGlowHalo = true;
  halo.renderOrder = 3;
  parent.add(halo);
  return halo;
}

export interface BuiltModularProp {
  group: THREE.Group;
  assetId: ModularAssetId;
  stackTopOffset: number;
  width: number;
  height: number;
  depth: number;
  doorPivots?: THREE.Object3D[];
  update: (elapsed: number, windStrength: number) => void;
}

interface PaletteMats {
  stone: THREE.Material;
  stoneDark: THREE.Material;
  moss: THREE.Material;
  brick: THREE.Material;
  plaster: THREE.Material;
  timber: THREE.Material;
  timberLight: THREE.Material;
  bark: THREE.Material;
  treeRing: THREE.Material;
  roof: THREE.Material;
  iron: THREE.Material;
  brass: THREE.Material;
  soil: THREE.Material;
  oakLeaf: THREE.Material;
  oakLeafLight: THREE.Material;
  pineLeaf: THREE.Material;
  pineLeafTop: THREE.Material;
  shrubLeaf: THREE.Material;
  sprout: THREE.Material;
  petalGold: THREE.Material;
  petalRose: THREE.Material;
  harvestOrange: THREE.Material;
  water: THREE.Material;
  glow: THREE.Material;
  picket: THREE.Material;
  fireCore: THREE.Material;
  fireMid: THREE.Material;
  fireOuter: THREE.Material;
  outline: THREE.Material;
}

function createPaletteMats(u: SharedShaderUniforms): PaletteMats {
  return {
    stone: createStylizedObjectMaterial(u, {
      baseColor: '#bac0c5',
      highlightColor: '#e2e6ea',
      shadowColor: '#6d7782',
      mossTop: false,
      roughness: 0.9,
      surfaceType: 'stone',
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
    // Warm sunlit taupe-grey stylized rock material (matching illustrated boulder sheets!)
    stoneDark: createStylizedObjectMaterial(u, {
      baseColor: '#a89f90',
      highlightColor: '#d0c8b8',
      shadowColor: '#6f675d',
      mossTop: true,
      roughness: 0.9,
      surfaceType: 'rock',
    }),
    moss: createStylizedObjectMaterial(u, {
      baseColor: '#7eb53e',
      highlightColor: '#b4e355',
      shadowColor: '#3f6936',
      roughness: 0.88,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
    brick: createStylizedObjectMaterial(u, {
      baseColor: '#c46549',
      highlightColor: '#e08b69',
      shadowColor: '#693c34',
      roughness: 0.86,
      surfaceType: 'stone',
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    }),
    plaster: createStylizedObjectMaterial(u, {
      baseColor: '#ede4d3',
      highlightColor: '#faf4e8',
      shadowColor: '#8d8578',
      roughness: 0.9,
      surfaceType: 'plaster',
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
    timber: createStylizedObjectMaterial(u, {
      baseColor: '#8b5832',
      highlightColor: '#b5804e',
      shadowColor: '#4a3122',
      roughness: 0.74,
      surfaceType: 'timber',
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    }),
    timberLight: createStylizedObjectMaterial(u, {
      baseColor: '#c08f54',
      highlightColor: '#e3b879',
      shadowColor: '#6b4b2f',
      roughness: 0.72,
      surfaceType: 'timber',
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    }),
    bark: createStylizedObjectMaterial(u, {
      baseColor: '#9c7046',
      highlightColor: '#c99864',
      shadowColor: '#5c422f',
      roughness: 0.86,
      surfaceType: 'bark',
    }),
    treeRing: createStylizedObjectMaterial(u, {
      baseColor: '#dfc292',
      highlightColor: '#f5e0b8',
      shadowColor: '#8e6f4c',
      roughness: 0.8,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
    roof: createStylizedObjectMaterial(u, {
      baseColor: '#9e545d',
      highlightColor: '#cc7c7c',
      shadowColor: '#543038',
      mossTop: true,
      roughness: 0.82,
      surfaceType: 'shingle',
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
    iron: createStylizedObjectMaterial(u, {
      baseColor: '#4b525c',
      highlightColor: '#7a8391',
      shadowColor: '#292e36',
      roughness: 0.32,
      surfaceType: 'metal',
    }),
    brass: createStylizedObjectMaterial(u, {
      baseColor: '#d4a64c',
      highlightColor: '#f3d078',
      shadowColor: '#7c5922',
      roughness: 0.28,
      surfaceType: 'metal',
    }),
    soil: createStylizedObjectMaterial(u, {
      baseColor: '#5e412c',
      highlightColor: '#7f5b40',
      shadowColor: '#332419',
      roughness: 0.95,
    }),
    // Lush painterly Ghibli foliage (olive-gold sun crowns, cool forest-teal shadows, zero purple!)
    oakLeaf: createModularFoliageMaterial(
      u,
      { sun: '#b5d952', mid: '#629343', shadow: '#2d5243' },
      new THREE.Vector3(0, -0.35, 0),
      0.56
    ),
    oakLeafLight: createModularFoliageMaterial(
      u,
      { sun: '#cde460', mid: '#7aa84b', shadow: '#386048' },
      new THREE.Vector3(0, -0.35, 0),
      0.56
    ),
    pineLeaf: createModularFoliageMaterial(
      u,
      { sun: '#7ea850', mid: '#446f38', shadow: '#213c32' },
      new THREE.Vector3(0, -0.55, 0),
      0.30
    ),
    pineLeafTop: createModularFoliageMaterial(
      u,
      { sun: '#95be5c', mid: '#568542', shadow: '#29493b' },
      new THREE.Vector3(0, -0.55, 0),
      0.30
    ),
    shrubLeaf: createModularFoliageMaterial(
      u,
      { sun: '#bddf56', mid: '#679942', shadow: '#2f5642' },
      new THREE.Vector3(0, -0.25, 0),
      0.55
    ),
    sprout: createStylizedObjectMaterial(u, {
      baseColor: '#88cf45',
      highlightColor: '#bcf067',
      shadowColor: '#366e46',
      roughness: 0.8,
      doubleSide: true,
    }),
    petalGold: createStylizedObjectMaterial(u, {
      baseColor: '#f5be41',
      highlightColor: '#ffe380',
      shadowColor: '#9e682c',
      roughness: 0.72,
      doubleSide: true,
    }),
    petalRose: createStylizedObjectMaterial(u, {
      baseColor: '#e67568',
      highlightColor: '#ffaaa0',
      shadowColor: '#823b3b',
      roughness: 0.74,
      doubleSide: true,
    }),
    harvestOrange: createStylizedObjectMaterial(u, {
      baseColor: '#e88232',
      highlightColor: '#ffbc5e',
      shadowColor: '#7c4324',
      roughness: 0.7,
    }),
    water: new THREE.MeshStandardMaterial({
      color: '#3ec7bc',
      roughness: 0.14,
      metalness: 0.08,
      transparent: true,
      opacity: 0.86,
    }),
    glow: createStylizedObjectMaterial(u, {
      baseColor: '#ffd68a',
      highlightColor: '#fff5ce',
      shadowColor: '#946542',
      emissiveWarm: true,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
    fireCore: new THREE.MeshBasicMaterial({ color: '#fff3a8' }),
    fireMid: new THREE.MeshBasicMaterial({ color: '#ffb338' }),
    fireOuter: new THREE.MeshBasicMaterial({ color: '#ea580c' }),
    picket: createStylizedObjectMaterial(u, {
      baseColor: '#ece4d4',
      highlightColor: '#ffffff',
      shadowColor: '#888378',
      roughness: 0.82,
      surfaceType: 'timber',
    }),
    outline: createInkOutlineMaterial(u, 0.018),
  };
}

function addWithOutline(
  parent: THREE.Group,
  geom: THREE.BufferGeometry,
  mat: THREE.Material,
  outlineMat: THREE.Material,
  x = 0,
  y = 0,
  z = 0
): THREE.Mesh {
  const mesh = new THREE.Mesh(geom, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const ink = new THREE.Mesh(geom, outlineMat);
  ink.position.copy(mesh.position);
  parent.add(mesh, ink);
  return mesh;
}

/**
 * Watertight deterministic vertex sculpting strictly keyed to spatial position (x,y,z).
 * Never splits shared corners of non-indexed BufferGeometries like Dodecahedron/Cylinder/Cone!
 */
export function sculptWatertightRock(
  geom: THREE.BufferGeometry,
  seed: number,
  opts: {
    amp?: number;
    flattenBottom?: number;
    flattenTop?: number;
    taperTop?: number;
    scaleX?: number;
    scaleY?: number;
    scaleZ?: number;
  } = {}
): void {
  const amp = opts.amp ?? 0.16;
  const s1 = seed * 0.173;
  const s2 = seed * 0.319;
  const pos = geom.attributes.position as THREE.BufferAttribute;

  // Measure bounds first for clean grounding flatten planes
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const heightSpan = Math.max(0.01, maxY - minY);

  // Deduplicate exact displacements by quantized original position so seams stay 100% sealed
  const cache = new Map<string, [number, number, number]>();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const key = `${Math.round(x * 1000)},${Math.round(y * 1000)},${Math.round(z * 1000)}`;
    let mapped = cache.get(key);
    if (!mapped) {
      const hA = Math.sin(x * 2.4 + y * 1.9 + s1) * Math.cos(z * 2.2 - x * 1.5 + s2);
      const hB = Math.sin(y * 3.1 - z * 2.5 + s2) * 0.55;
      const radial = 1.0 + (hA * 0.65 + hB * 0.35) * amp;
      const ny = (y - minY) / heightSpan;
      const taper = opts.taperTop ? 1.0 - ny * opts.taperTop : 1.0;

      let nx = x * radial * taper * (opts.scaleX ?? 1.0);
      let nz = z * radial * taper * (opts.scaleZ ?? 1.0);
      let outY = (y + hA * amp * 0.25) * (opts.scaleY ?? 1.0);

      if (opts.flattenBottom !== undefined && ny < opts.flattenBottom) {
        const bottomTarget = minY * (opts.scaleY ?? 1.0);
        const t = ny / Math.max(0.001, opts.flattenBottom);
        outY = bottomTarget + (outY - bottomTarget) * t * 0.35;
      }
      if (opts.flattenTop !== undefined && ny > 1.0 - opts.flattenTop) {
        const topTarget = maxY * (opts.scaleY ?? 1.0);
        const t = (1.0 - ny) / Math.max(0.001, opts.flattenTop);
        outY = topTarget - (topTarget - outY) * t * 0.32;
      }
      mapped = [nx, outY, nz];
      cache.set(key, mapped);
    }
    pos.setXYZ(i, mapped[0], mapped[1], mapped[2]);
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();
}

/** Adds a clean shadow-casting mesh without jagged inverted-hull box corner splitting. */
function addCleanMesh(
  parent: THREE.Group,
  geom: THREE.BufferGeometry,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0
): THREE.Mesh {
  const mesh = new THREE.Mesh(geom, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/**
 * Builds a clean, pure extruded wall geometry with genuine see-through door notches
 * and window cutout holes (rectangular or arched). Centered on X=0 and Z=0, bottom at Y=0.
 */
function buildWallGeometryWithOpenings(
  width: number,
  height: number,
  depth: number,
  openings: WallOpening[]
): THREE.BufferGeometry {
  const hw = width * 0.5;
  const shape = new THREE.Shape();

  // Sort door openings along X so bottom edge notches cleanly from left -> right
  const doorOps = openings
    .filter((op) => op.kind === 'door')
    .slice()
    .sort((a, b) => a.u - b.u);

  shape.moveTo(-hw, 0);
  for (const d of doorOps) {
    const x0 = Math.max(-hw + 0.08, d.u - d.width * 0.5);
    const x1 = Math.min(hw - 0.08, d.u + d.width * 0.5);
    const topY = Math.min(height - 0.1, d.height);
    shape.lineTo(x0, 0);
    if (d.arch) {
      const r = (x1 - x0) * 0.5;
      const archBase = Math.max(0.2, topY - r);
      shape.lineTo(x0, archBase);
      shape.absarc((x0 + x1) * 0.5, archBase, r, Math.PI, 0, true);
      shape.lineTo(x1, 0);
    } else {
      shape.lineTo(x0, topY);
      shape.lineTo(x1, topY);
      shape.lineTo(x1, 0);
    }
  }
  shape.lineTo(hw, 0);
  shape.lineTo(hw, height);
  shape.lineTo(-hw, height);
  shape.closePath();

  // Add genuine through-holes for window openings
  for (const w of openings) {
    if (w.kind !== 'window') continue;
    const x0 = Math.max(-hw + 0.08, w.u - w.width * 0.5);
    const x1 = Math.min(hw - 0.08, w.u + w.width * 0.5);
    const y0 = Math.max(0.08, w.v);
    const y1 = Math.min(height - 0.08, w.v + w.height);
    if (x1 - x0 < 0.12 || y1 - y0 < 0.12) continue;

    const hole = new THREE.Path();
    if (w.arch) {
      const r = (x1 - x0) * 0.5;
      const archBase = Math.max(y0 + 0.1, y1 - r);
      hole.moveTo(x0, y0);
      hole.lineTo(x1, y0);
      hole.lineTo(x1, archBase);
      hole.absarc((x0 + x1) * 0.5, archBase, r, 0, Math.PI, false);
      hole.closePath();
    } else {
      hole.moveTo(x0, y0);
      hole.lineTo(x1, y0);
      hole.lineTo(x1, y1);
      hole.lineTo(x0, y1);
      hole.closePath();
    }
    shape.holes.push(hole);
  }

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 10,
  });
  // Center depth strictly around z = 0
  geom.translate(0, 0, -depth * 0.5);
  geom.computeVertexNormals();
  return geom;
}

/** Builds a clean planked hinged wooden door assembly sitting at bottom-center (y = 0). */
function buildDoorAssembly(
  m: PaletteMats,
  width: number,
  height: number,
  depth: number,
  isOpen = false
): { group: THREE.Group; pivot: THREE.Group } {
  const wrap = new THREE.Group();
  const jambW = 0.08;
  const headerH = 0.09;
  const innerW = Math.max(0.3, width - jambW * 2);
  const innerH = Math.max(0.4, height - headerH);

  // Clean outer timber casing
  const jambL = new THREE.Mesh(new THREE.BoxGeometry(jambW, height, depth + 0.04), m.timber);
  jambL.position.set(-width * 0.5 + jambW * 0.5, height * 0.5, 0);
  jambL.castShadow = true;
  jambL.receiveShadow = true;

  const jambR = jambL.clone();
  jambR.position.x = width * 0.5 - jambW * 0.5;

  const header = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, headerH, depth + 0.06), m.timber);
  header.position.set(0, height - headerH * 0.5, 0);
  header.castShadow = true;
  wrap.add(jambL, jambR, header);

  // Hinged door leaf pivoted along left jamb
  const pivot = new THREE.Group();
  pivot.position.set(-innerW * 0.5, 0, 0);
  pivot.rotation.y = isOpen ? -1.18 : 0;

  const leafD = 0.08;
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(innerW - 0.02, innerH - 0.02, leafD), m.timberLight);
  leaf.position.set(innerW * 0.5, innerH * 0.5, 0);
  leaf.castShadow = true;
  leaf.receiveShadow = true;
  pivot.add(leaf);

  // Horizontal crossbars proud of leaf (no Z-fighting)
  for (const by of [innerH * 0.24, innerH * 0.76]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(innerW - 0.08, 0.09, leafD + 0.03), m.timber);
    bar.position.set(innerW * 0.5, by, 0);
    pivot.add(bar);
  }

  // Iron strap hinges & brass handles on both sides
  for (const hy of [innerH * 0.22, innerH * 0.78]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(innerW * 0.42, 0.055, leafD + 0.05), m.iron);
    strap.position.set(innerW * 0.22, hy, 0);
    pivot.add(strap);
  }
  const knobGeom = new THREE.SphereGeometry(0.045, 8, 6);
  const knobF = new THREE.Mesh(knobGeom, m.brass);
  knobF.position.set(innerW - 0.14, innerH * 0.48, leafD * 0.5 + 0.045);
  const knobB = knobF.clone();
  knobB.position.z = -(leafD * 0.5 + 0.045);
  pivot.add(knobF, knobB);

  wrap.add(pivot);
  return { group: wrap, pivot };
}

/** Builds a clean non-flickering window frame + optional glowing/glass mullions fitted inside a carved hole. */
function buildWindowInsert(
  m: PaletteMats,
  width: number,
  height: number,
  depth: number,
  bare = false
): THREE.Group {
  const win = new THREE.Group();
  const barT = 0.07;
  const frameD = depth + 0.05;

  if (bare) {
    // Bare cutout gets zero glass/mullions — purely open see-through hole!
    return win;
  }

  const sideL = new THREE.Mesh(new THREE.BoxGeometry(barT, height, frameD), m.timber);
  sideL.position.set(-width * 0.5 + barT * 0.5, height * 0.5, 0);
  const sideR = sideL.clone();
  sideR.position.x = width * 0.5 - barT * 0.5;
  const topB = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, barT, frameD), m.timber);
  topB.position.set(0, height - barT * 0.5, 0);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(width + 0.14, 0.08, frameD + 0.1), m.timberLight);
  sill.position.set(0, 0.03, 0);

  // Subtle recessed mullion crossbars in center of opening (clearly proud of glass)
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.05, height - barT * 2, 0.06), m.timber);
  crossV.position.set(0, height * 0.5, 0);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(width - barT * 2, 0.05, 0.06), m.timber);
  crossH.position.set(0, height * 0.5, 0);

  // Optional crisp translucent glass pane centered safely at Z = 0
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#bae6fd',
    roughness: 0.12,
    metalness: 0.1,
    transparent: true,
    opacity: 0.32,
  });
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(Math.max(0.1, width - barT * 2), Math.max(0.1, height - barT * 2), 0.02),
    glassMat
  );
  glass.position.set(0, height * 0.5, 0);

  win.add(sideL, sideR, topB, sill, glass, crossV, crossH);
  return win;
}

export function buildModularProp(
  assetId: ModularAssetId,
  u: SharedShaderUniforms,
  seed = 1,
  openings: WallOpening[] = [],
  isOpen = false
): BuiltModularProp {
  const def = getModularAssetDef(assetId);
  if (!def) {
    throw new Error(`Unknown modular assetId: ${assetId}`);
  }
  const m = createPaletteMats(u);
  const rand = mulberry32((seed ^ assetId.length * 131) >>> 0);
  const group = new THREE.Group();
  group.name = `ModularProp_${assetId}`;

  const swayTargets: THREE.Object3D[] = [];
  const fireParts: THREE.Mesh[] = [];
  const doorPivots: THREE.Object3D[] = [];

  switch (assetId) {
    case 'stone_block': {
      // Pure single clean ashlar stone cube — zero overlapping caps/trims -> ZERO flicker!
      addCleanMesh(group, new THREE.BoxGeometry(1.0, 1.0, 1.0), m.stone, 0, 0.5, 0);
      break;
    }

    case 'clay_brick': {
      // Clean solid clay brick block — zero thin overlapping strips!
      addCleanMesh(group, new THREE.BoxGeometry(1.0, 0.5, 0.5), m.brick, 0, 0.25, 0);
      break;
    }

    case 'timber_log': {
      const logGeom = new THREE.CylinderGeometry(0.26, 0.26, 1.78, 12);
      logGeom.rotateZ(Math.PI / 2);
      addWithOutline(group, logGeom, m.bark, m.outline, 0, 0.26, 0);
      const endGeom = new THREE.CircleGeometry(0.23, 12);
      const endL = new THREE.Mesh(endGeom, m.treeRing);
      endL.rotation.y = -Math.PI / 2;
      endL.position.set(-0.905, 0.26, 0);
      const endR = new THREE.Mesh(endGeom, m.treeRing);
      endR.rotation.y = Math.PI / 2;
      endR.position.set(0.905, 0.26, 0);
      const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.275, 0.08, 12), m.iron);
      strap.rotation.z = Math.PI / 2;
      strap.position.set(-0.42, 0.26, 0);
      const strapR = strap.clone();
      strapR.position.x = 0.42;
      group.add(endL, endR, strap, strapR);
      break;
    }

    case 'wood_plank': {
      for (let i = 0; i < 3; i++) {
        const plank = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.14, 0.31), m.timberLight);
        plank.position.set(0, 0.11, (i - 1) * 0.335);
        plank.castShadow = true;
        plank.receiveShadow = true;
        group.add(plank);
      }
      const battenA = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.98), m.timber);
      battenA.position.set(-0.68, 0.025, 0);
      const battenB = battenA.clone();
      battenB.position.x = 0.68;
      group.add(battenA, battenB);
      break;
    }

    case 'timber_pillar': {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.56), m.stone);
      base.position.y = 0.12;
      addWithOutline(group, new THREE.BoxGeometry(0.34, 2.18, 0.34), m.timber, m.outline, 0, 1.33, 0);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.5), m.timberLight);
      cap.position.y = 2.51;
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.4), m.iron);
      band.position.y = 0.42;
      group.add(base, cap, band);
      break;
    }

    case 'foundation_slab': {
      // Single clean crisp stone slab — zero overlapping flagstones -> ZERO flicker!
      addCleanMesh(group, new THREE.BoxGeometry(2.0, 0.35, 2.0), m.stone, 0, 0.175, 0);
      break;
    }

    case 'plaster_wall': {
      // Pure bare plaster wall (no "/" brace, no posts, no plinth decoration!)
      const wallGeom =
        openings.length > 0
          ? buildWallGeometryWithOpenings(2.0, 2.2, 0.3, openings)
          : new THREE.BoxGeometry(2.0, 2.2, 0.3);
      const wallMesh = addCleanMesh(
        group,
        wallGeom,
        m.plaster,
        0,
        openings.length > 0 ? 0 : 1.1,
        0
      );
      wallMesh.userData.isCarvableWall = true;
      for (const op of openings) {
        if (op.kind === 'window') {
          const insert = buildWindowInsert(m, op.width, op.height, 0.3, op.bare);
          insert.position.set(op.u, op.v, 0);
          group.add(insert);
        } else if (op.kind === 'door') {
          const door = buildDoorAssembly(m, op.width, op.height, 0.3, isOpen);
          door.group.position.set(op.u, op.v, 0);
          door.group.traverse((c) => {
            c.userData.isDoorPart = true;
          });
          group.add(door.group);
          doorPivots.push(door.pivot);
        }
      }
      break;
    }

    case 'stone_wall': {
      // Pure bare stone wall (zero decorative caps or protruding blocks)
      const wallGeom =
        openings.length > 0
          ? buildWallGeometryWithOpenings(2.0, 2.2, 0.3, openings)
          : new THREE.BoxGeometry(2.0, 2.2, 0.3);
      const wallMesh = addCleanMesh(
        group,
        wallGeom,
        m.stone,
        0,
        openings.length > 0 ? 0 : 1.1,
        0
      );
      wallMesh.userData.isCarvableWall = true;
      for (const op of openings) {
        if (op.kind === 'window') {
          const insert = buildWindowInsert(m, op.width, op.height, 0.3, op.bare);
          insert.position.set(op.u, op.v, 0);
          group.add(insert);
        } else if (op.kind === 'door') {
          const door = buildDoorAssembly(m, op.width, op.height, 0.3, isOpen);
          door.group.position.set(op.u, op.v, 0);
          door.group.traverse((c) => {
            c.userData.isDoorPart = true;
          });
          group.add(door.group);
          doorPivots.push(door.pivot);
        }
      }
      break;
    }

    case 'brick_wall': {
      // Pure bare brick wall (zero plinth/coping decorations)
      const wallGeom =
        openings.length > 0
          ? buildWallGeometryWithOpenings(2.0, 2.2, 0.3, openings)
          : new THREE.BoxGeometry(2.0, 2.2, 0.3);
      const wallMesh = addCleanMesh(
        group,
        wallGeom,
        m.brick,
        0,
        openings.length > 0 ? 0 : 1.1,
        0
      );
      wallMesh.userData.isCarvableWall = true;
      for (const op of openings) {
        if (op.kind === 'window') {
          const insert = buildWindowInsert(m, op.width, op.height, 0.3, op.bare);
          insert.position.set(op.u, op.v, 0);
          group.add(insert);
        } else if (op.kind === 'door') {
          const door = buildDoorAssembly(m, op.width, op.height, 0.3, isOpen);
          door.group.position.set(op.u, op.v, 0);
          door.group.traverse((c) => {
            c.userData.isDoorPart = true;
          });
          group.add(door.group);
          doorPivots.push(door.pivot);
        }
      }
      break;
    }

    case 'wood_floor': {
      // Clean grid-snappable 2.0x0.16x2.0 wooden plank floor slab
      addCleanMesh(group, new THREE.BoxGeometry(2.0, 0.16, 2.0), m.timberLight, 0, 0.08, 0);
      break;
    }

    case 'stone_floor': {
      // Clean grid-snappable 2.0x0.16x2.0 stone floor slab
      addCleanMesh(group, new THREE.BoxGeometry(2.0, 0.16, 2.0), m.stone, 0, 0.08, 0);
      break;
    }

    case 'doorway_frame': {
      // Clean minimal open doorway matching the 2.0x2.2x0.3 wall module
      const geom = buildWallGeometryWithOpenings(2.0, 2.2, 0.3, [
        { id: 'door-open', kind: 'door', u: 0, v: 0, width: 1.04, height: 1.82, arch: false, bare: true },
      ]);
      addCleanMesh(group, geom, m.plaster, 0, 0, 0);
      break;
    }

    case 'wooden_door': {
      const door = buildDoorAssembly(m, 1.0, 1.82, 0.24, isOpen);
      door.group.traverse((c) => {
        c.userData.isDoorPart = true;
      });
      group.add(door.group);
      doorPivots.push(door.pivot);
      break;
    }

    case 'arched_window': {
      // Standalone window frame module (clicking a wall with this tool carves a real hole!)
      const win = buildWindowInsert(m, 0.96, 1.06, 0.24, false);
      group.add(win);
      break;
    }

    case 'carve_window': {
      // Preview silhouette for the Carve Window cutout tool
      const wire = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(0.88, 0.96, 0.34)),
        new THREE.LineBasicMaterial({ color: 0x38bdf8 })
      );
      wire.position.set(0, 0.48, 0);
      group.add(wire);
      break;
    }

    case 'roof_slope': {
      const slope = new THREE.Group();
      const slab = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.2, 2.55), m.roof);
      slab.rotation.x = 0.44;
      slab.position.set(0, 0.56, 0);
      slab.castShadow = true;
      slope.add(slab);
      for (let r = 0; r < 4; r++) {
        const t = r / 3 - 0.5;
        const ridge = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.1, 0.32), r % 2 === 0 ? m.roof : m.stoneDark);
        ridge.rotation.x = 0.46;
        ridge.position.set(0, 0.64 - t * 0.96, t * 2.02);
        slope.add(ridge);
      }
      const trim = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.18, 0.2), m.timber);
      trim.position.set(0, 1.12, -1.12);
      slope.add(trim);
      group.add(slope);
      break;
    }

    case 'wooden_stairs': {
      const steps = 5;
      for (let i = 0; i < steps; i++) {
        const h = (i + 1) * (1.5 / steps);
        const tread = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.12, 0.42), m.timberLight);
        tread.position.set(0, h - 0.06, -0.8 + i * 0.4);
        tread.castShadow = true;
        tread.receiveShadow = true;
        group.add(tread);
        if (i < steps - 1) {
          const riser = new THREE.Mesh(new THREE.BoxGeometry(1.4, h, 0.34), m.timber);
          riser.position.set(0, h * 0.5, -0.8 + i * 0.4);
          group.add(riser);
        }
      }
      for (const sx of [-0.72, 0.72]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 2.2), m.timber);
        rail.position.set(sx, 1.38, 0.0);
        rail.rotation.x = -0.64;
        const postA = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.95, 0.1), m.timber);
        postA.position.set(sx, 0.6, -0.82);
        const postB = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.95, 0.1), m.timber);
        postB.position.set(sx, 1.55, 0.8);
        group.add(rail, postA, postB);
      }
      break;
    }

    case 'mossy_boulder': {
      // Watertight angular Ghibli boulder cluster + companion pebbles (moss painted cleanly on shader top faces!)
      const mainGeom = new THREE.DodecahedronGeometry(0.92, 1);
      sculptWatertightRock(mainGeom, seed + 1, {
        amp: 0.22,
        flattenBottom: 0.28,
        flattenTop: 0.14,
        scaleX: 1.18,
        scaleY: 0.86,
        scaleZ: 0.96,
      });
      mainGeom.computeBoundingBox();
      const mainShiftY = -(mainGeom.boundingBox?.min.y ?? 0) - 0.04;
      addWithOutline(group, mainGeom, m.stoneDark, m.outline, -0.06, mainShiftY, 0);

      const shoulderGeom = new THREE.DodecahedronGeometry(0.54, 0);
      sculptWatertightRock(shoulderGeom, seed + 13, {
        amp: 0.2,
        flattenBottom: 0.3,
        scaleX: 1.15,
        scaleY: 0.78,
        scaleZ: 0.92,
      });
      shoulderGeom.computeBoundingBox();
      const shShiftY = -(shoulderGeom.boundingBox?.min.y ?? 0) - 0.03;
      addWithOutline(group, shoulderGeom, m.stoneDark, m.outline, 0.72, shShiftY, 0.26);

      // Companion pebbles tucked snugly around the base
      const pebbles: Array<[number, number, number]> = [
        [-0.86, 0.38, 0.18],
        [0.36, 0.78, 0.15],
        [-0.64, -0.58, 0.13],
      ];
      pebbles.forEach(([px, pz, pr], idx) => {
        const pg = new THREE.DodecahedronGeometry(pr, 0);
        sculptWatertightRock(pg, seed + 30 + idx * 7, { amp: 0.18, flattenBottom: 0.35, scaleY: 0.68 });
        pg.computeBoundingBox();
        const py = -(pg.boundingBox?.min.y ?? 0) - 0.02;
        addWithOutline(group, pg, m.stoneDark, m.outline, px, py, pz);
      });
      break;
    }

    case 'crag_spire': {
      // Watertight chunky angular monolith crag (faceted planes, zero exploded shards!)
      const monolithGeom = new THREE.DodecahedronGeometry(0.92, 1);
      sculptWatertightRock(monolithGeom, seed + 5, {
        amp: 0.22,
        flattenBottom: 0.24,
        flattenTop: 0.12,
        taperTop: 0.36,
        scaleX: 1.12,
        scaleY: 1.58,
        scaleZ: 0.94,
      });
      monolithGeom.computeBoundingBox();
      const mShiftY = -(monolithGeom.boundingBox?.min.y ?? 0) - 0.06;
      addWithOutline(group, monolithGeom, m.stoneDark, m.outline, -0.05, mShiftY, 0);

      const buttressGeom = new THREE.DodecahedronGeometry(0.58, 0);
      sculptWatertightRock(buttressGeom, seed + 21, {
        amp: 0.22,
        flattenBottom: 0.28,
        taperTop: 0.25,
        scaleX: 1.05,
        scaleY: 1.12,
        scaleZ: 0.92,
      });
      buttressGeom.computeBoundingBox();
      const bShiftY = -(buttressGeom.boundingBox?.min.y ?? 0) - 0.04;
      addWithOutline(group, buttressGeom, m.stoneDark, m.outline, 0.62, bShiftY, 0.28);

      const sideRubble: Array<[number, number, number]> = [
        [-0.78, 0.32, 0.2],
        [0.42, -0.64, 0.16],
        [-0.22, 0.72, 0.14],
      ];
      sideRubble.forEach(([px, pz, pr], idx) => {
        const pg = new THREE.DodecahedronGeometry(pr, 0);
        sculptWatertightRock(pg, seed + 51 + idx * 9, { amp: 0.18, flattenBottom: 0.35, scaleY: 0.66 });
        pg.computeBoundingBox();
        const py = -(pg.boundingBox?.min.y ?? 0) - 0.02;
        addWithOutline(group, pg, m.stoneDark, m.outline, px, py, pz);
      });
      break;
    }

    case 'flat_stone_slab': {
      // Watertight chamfered low angular flagstone slab with flat top for stacking/standing
      const slabGeom = new THREE.CylinderGeometry(1.04, 1.18, 0.38, 9, 2);
      sculptWatertightRock(slabGeom, seed + 11, {
        amp: 0.14,
        flattenBottom: 0.2,
        flattenTop: 0.22,
        scaleX: 1.08,
        scaleY: 1.0,
        scaleZ: 0.86,
      });
      slabGeom.computeBoundingBox();
      const shiftY = -(slabGeom.boundingBox?.min.y ?? 0) - 0.02;
      addWithOutline(group, slabGeom, m.stoneDark, m.outline, 0, shiftY, 0);
      break;
    }

    case 'pebble_cluster': {
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + rand() * 0.4;
        const dist = i === 0 ? 0 : 0.28 + rand() * 0.26;
        const r = i === 0 ? 0.24 : 0.11 + rand() * 0.1;
        const pg = new THREE.DodecahedronGeometry(r, 0);
        sculptWatertightRock(pg, seed + i * 17, {
          amp: 0.18,
          flattenBottom: 0.35,
          scaleX: 1.24,
          scaleY: 0.64,
          scaleZ: 0.96,
        });
        pg.computeBoundingBox();
        const py = -(pg.boundingBox?.min.y ?? 0) - 0.015;
        const p = addWithOutline(group, pg, m.stoneDark, m.outline, Math.cos(ang) * dist, py, Math.sin(ang) * dist);
        p.rotation.y = rand() * Math.PI;
      }
      break;
    }

    case 'broadleaf_oak': {
      // Sculpted sturdy curving oak trunk with flaring roots & branching limbs (matching reference sheet!)
      const trunkGeom = new THREE.CylinderGeometry(0.24, 0.52, 2.55, 11, 3);
      sculptWatertightRock(trunkGeom, seed + 3, { amp: 0.08, flattenBottom: 0.15 });
      const tPos = trunkGeom.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < tPos.count; i++) {
        const vy = tPos.getY(i);
        const ny = (vy + 1.275) / 2.55;
        tPos.setX(i, tPos.getX(i) + Math.sin(ny * 2.1) * 0.12);
      }
      trunkGeom.computeVertexNormals();
      addCleanMesh(group, trunkGeom, m.bark, 0, 1.24, 0);

      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.3;
        const root = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.85, 7), m.bark);
        root.position.set(Math.cos(a) * 0.44, 0.24, Math.sin(a) * 0.44);
        root.rotation.z = -Math.cos(a) * 0.72;
        root.rotation.x = Math.sin(a) * 0.72;
        root.castShadow = true;
        group.add(root);
      }
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.45;
        const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.18, 1.55, 7), m.bark);
        limb.position.set(Math.cos(a) * 0.52, 2.55, Math.sin(a) * 0.52);
        limb.rotation.z = -Math.cos(a) * 0.62;
        limb.rotation.x = Math.sin(a) * 0.62;
        limb.castShadow = true;
        group.add(limb);
      }

      // Rich layered billowing canopy clusters (olive-gold sun crown, cool forest-teal undersides)
      const canopy = new THREE.Group();
      canopy.position.set(0, 3.25, 0);
      const puffs: Array<[number, number, number, number, THREE.Material]> = [
        [0, 0.38, 0, 1.38, m.oakLeaf],
        [-1.12, -0.05, 0.32, 0.98, m.oakLeaf],
        [1.1, 0.04, -0.22, 0.96, m.oakLeafLight],
        [0.18, 0.1, 1.04, 0.92, m.oakLeafLight],
        [-0.22, -0.04, -1.0, 0.98, m.oakLeaf],
        [-0.86, 0.72, -0.34, 0.86, m.oakLeaf],
        [0.72, 0.76, 0.5, 0.82, m.oakLeafLight],
        [0.12, 1.18, 0.06, 0.95, m.oakLeafLight],
        [-0.48, 1.02, 0.36, 0.78, m.oakLeafLight],
        [0.54, 0.96, -0.44, 0.76, m.oakLeafLight],
        [-0.95, 0.18, -0.58, 0.72, m.oakLeaf],
        [0.88, -0.08, 0.56, 0.74, m.oakLeaf],
      ];
      for (let idx = 0; idx < puffs.length; idx++) {
        const [px, py, pz, r, mat] = puffs[idx];
        const geom = new THREE.SphereGeometry(r, 14, 11);
        sculptWatertightRock(geom, seed + idx * 11, {
          amp: 0.12,
          scaleX: 1.15,
          scaleY: 0.78,
          scaleZ: 1.08,
        });
        addCleanMesh(canopy, geom, mat, px, py, pz);
      }
      group.add(canopy);
      swayTargets.push(canopy);
      break;
    }

    case 'layered_pine': {
      // Sturdy brown trunk + roots + 6 gracefully drooping scalloped conifer tiers
      addCleanMesh(group, new THREE.CylinderGeometry(0.11, 0.32, 2.2, 10), m.bark, 0, 1.06, 0);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.35;
        const root = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.56, 6), m.bark);
        root.position.set(Math.cos(a) * 0.28, 0.18, Math.sin(a) * 0.28);
        root.rotation.z = -Math.cos(a) * 0.65;
        root.rotation.x = Math.sin(a) * 0.65;
        root.castShadow = true;
        group.add(root);
      }
      const foliage = new THREE.Group();
      foliage.position.y = 1.25;
      const tiers = [
        { y: 0.52, r: 1.56, h: 1.38 },
        { y: 1.34, r: 1.36, h: 1.32 },
        { y: 2.12, r: 1.14, h: 1.26 },
        { y: 2.86, r: 0.90, h: 1.18 },
        { y: 3.56, r: 0.66, h: 1.12 },
        { y: 4.22, r: 0.42, h: 1.04 },
      ];
      tiers.forEach((t, idx) => {
        const coneGeom = new THREE.ConeGeometry(t.r, t.h, 16, 4);
        const pos = coneGeom.attributes.position as THREE.BufferAttribute;
        for (let vi = 0; vi < pos.count; vi++) {
          const vx = pos.getX(vi);
          const vy = pos.getY(vi);
          const vz = pos.getZ(vi);
          const ang = Math.atan2(vz, vx);
          const rNorm = Math.hypot(vx, vz) / Math.max(0.01, t.r);
          // Feathered drooping bough tips (like illustrated pines in reference sheet)
          const tip = 1.0 + Math.sin(ang * 9 + idx * 1.37) * 0.14 * rNorm + Math.cos(ang * 5 - idx) * 0.06 * rNorm;
          const droop = -rNorm * rNorm * 0.24 - Math.sin(ang * 9 + idx * 1.37) * 0.06 * rNorm;
          pos.setXYZ(vi, vx * tip, vy + droop, vz * tip);
        }
        coneGeom.computeVertexNormals();
        const cone = addCleanMesh(
          foliage,
          coneGeom,
          idx >= 3 ? m.pineLeafTop : m.pineLeaf,
          Math.sin(idx * 2.1) * 0.03,
          t.y,
          Math.cos(idx * 1.7) * 0.03
        );
        cone.rotation.y = idx * 0.52;
        cone.rotation.z = Math.sin(idx * 1.9) * 0.03;
      });
      group.add(foliage);
      swayTargets.push(foliage);
      break;
    }

    case 'leafy_shrub': {
      // Lush asymmetric layered foliage bush with yellow-green sunlit top tufts
      const bush = new THREE.Group();
      const lobes: Array<[number, number, number, number, THREE.Material]> = [
        [0, 0.36, 0, 0.54, m.shrubLeaf],
        [-0.42, 0.28, 0.18, 0.42, m.oakLeaf],
        [0.44, 0.3, -0.14, 0.44, m.shrubLeaf],
        [0.12, 0.32, 0.38, 0.36, m.oakLeafLight],
        [-0.18, 0.62, -0.06, 0.38, m.oakLeafLight],
        [0.2, 0.58, 0.12, 0.32, m.oakLeafLight],
      ];
      lobes.forEach(([lx, ly, lz, r, mat], idx) => {
        const g = new THREE.SphereGeometry(r, 12, 9);
        sculptWatertightRock(g, seed + idx * 9, { amp: 0.12, scaleX: 1.16, scaleY: 0.78, scaleZ: 1.06 });
        addCleanMesh(bush, g, mat, lx, ly, lz);
      });
      group.add(bush);
      swayTargets.push(bush);
      break;
    }

    case 'fallen_log': {
      // Organic slightly curved honey-brown bark log with wood-ring ends, branch knot & moss patch!
      const logGeom = new THREE.CylinderGeometry(0.32, 0.4, 2.8, 12, 6);
      logGeom.rotateZ(Math.PI / 2);
      const lPos = logGeom.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < lPos.count; i++) {
        const vx = lPos.getX(i);
        const vy = lPos.getY(i);
        const vz = lPos.getZ(i);
        const t = (vx + 1.4) / 2.8;
        const bend = Math.sin(t * Math.PI) * 0.12;
        const barkRough = 1.0 + Math.sin(vx * 3.2 + Math.atan2(vz, vy) * 4.0) * 0.05;
        lPos.setXYZ(i, vx, vy * barkRough + bend * 0.2, vz * barkRough + bend);
      }
      logGeom.computeVertexNormals();
      addWithOutline(group, logGeom, m.bark, m.outline, 0, 0.32, 0);

      // Cut cream-tan wood-ring end caps (with polygonOffset so zero flicker against cylinder!)
      const endA = new THREE.Mesh(new THREE.CircleGeometry(0.38, 12), m.treeRing);
      endA.rotation.y = -Math.PI / 2;
      endA.position.set(-1.405, 0.32, 0);
      const endB = new THREE.Mesh(new THREE.CircleGeometry(0.305, 12), m.treeRing);
      endB.rotation.y = Math.PI / 2;
      endB.position.set(1.405, 0.32, 0);

      // Small branch knot stub
      const stub = addWithOutline(
        group,
        new THREE.CylinderGeometry(0.08, 0.13, 0.36, 8),
        m.bark,
        m.outline,
        -0.38,
        0.56,
        0.26
      );
      stub.rotation.set(0.55, 0.1, 0.25);

      // Organic moss cushion hugging the top of the log
      const mossGeom = new THREE.SphereGeometry(0.32, 10, 7);
      sculptWatertightRock(mossGeom, seed + 19, { amp: 0.14, scaleX: 1.85, scaleY: 0.24, scaleZ: 0.88 });
      addCleanMesh(group, mossGeom, m.moss, 0.35, 0.59, 0.08);
      group.add(endA, endB);
      break;
    }

    case 'garden_bed': {
      addWithOutline(group, new THREE.BoxGeometry(2.2, 0.5, 1.24), m.timber, m.outline, 0, 0.25, 0);
      const rim = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.09, 1.32), m.timberLight);
      rim.position.y = 0.5;
      const soil = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.16, 0.98), m.soil);
      soil.position.y = 0.45;
      // Corner reinforcing posts
      for (const sx of [-1.05, 1.05]) {
        for (const sz of [-0.58, 0.58]) {
          const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.58, 0.14), m.bark);
          p.position.set(sx, 0.29, sz);
          group.add(p);
        }
      }
      group.add(rim, soil);
      break;
    }

    case 'soil_mound': {
      const mound = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.64, 0.28, 10), m.soil);
      mound.position.y = 0.14;
      mound.receiveShadow = true;
      for (let i = 0; i < 4; i++) {
        const clod = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08, 0), m.soil);
        clod.position.set(Math.cos(i * 1.5) * 0.42, 0.08, Math.sin(i * 1.5) * 0.42);
        group.add(clod);
      }
      group.add(mound);
      break;
    }

    case 'plant_sprout': {
      const pellet = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.1, 8), m.soil);
      pellet.position.y = 0.05;
      const plant = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.34, 6), m.sprout);
      stem.position.y = 0.2;
      for (const s of [-1, 1]) {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 5), m.sprout);
        leaf.scale.set(1.5, 0.35, 0.85);
        leaf.position.set(s * 0.14, 0.36, 0);
        leaf.rotation.z = -s * 0.42;
        plant.add(leaf);
      }
      plant.add(stem);
      group.add(pellet, plant);
      swayTargets.push(plant);
      break;
    }

    case 'plant_sapling': {
      const pellet = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.12, 8), m.soil);
      pellet.position.y = 0.06;
      const plant = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.82, 7), m.sprout);
      stem.position.y = 0.44;
      plant.add(stem);
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + 0.3;
        const h = 0.34 + (i % 3) * 0.19;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.15, 7, 5), i % 2 === 0 ? m.oakLeafLight : m.sprout);
        leaf.scale.set(1.65, 0.32, 0.8);
        leaf.position.set(Math.cos(ang) * 0.22, h, Math.sin(ang) * 0.22);
        leaf.rotation.y = -ang;
        leaf.rotation.z = -0.35;
        plant.add(leaf);
      }
      group.add(pellet, plant);
      swayTargets.push(plant);
      break;
    }

    case 'plant_bud': {
      const pellet = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.12, 8), m.soil);
      pellet.position.y = 0.06;
      const plant = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 1.05, 7), m.oakLeaf);
      stem.position.y = 0.56;
      plant.add(stem);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 7, 5), m.oakLeafLight);
        leaf.scale.set(1.6, 0.3, 0.85);
        leaf.position.set(Math.cos(a) * 0.24, 0.46 + (i % 2) * 0.2, Math.sin(a) * 0.24);
        leaf.rotation.y = -a;
        leaf.rotation.z = -0.3;
        plant.add(leaf);
      }
      const bud = addWithOutline(plant, new THREE.ConeGeometry(0.17, 0.34, 8), m.petalRose, m.outline, 0, 1.16, 0);
      bud.rotation.x = Math.PI * 0.08;
      group.add(pellet, plant);
      swayTargets.push(plant);
      break;
    }

    case 'plant_bloom': {
      const pellet = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.12, 8), m.soil);
      pellet.position.y = 0.06;
      const plant = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 1.24, 7), m.oakLeaf);
      stem.position.y = 0.65;
      plant.add(stem);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.2;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 7, 5), m.oakLeafLight);
        leaf.scale.set(1.65, 0.3, 0.85);
        leaf.position.set(Math.cos(a) * 0.26, 0.52 + (i % 2) * 0.22, Math.sin(a) * 0.26);
        leaf.rotation.y = -a;
        leaf.rotation.z = -0.25;
        plant.add(leaf);
      }
      const head = new THREE.Group();
      head.position.set(0, 1.28, 0.06);
      head.rotation.x = 0.38;
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 10), m.bark);
      core.rotation.x = Math.PI / 2;
      head.add(core);
      for (let p = 0; p < 10; p++) {
        const pa = (p / 10) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.SphereGeometry(0.14, 7, 5), m.petalGold);
        petal.scale.set(1.6, 0.62, 0.3);
        petal.position.set(Math.cos(pa) * 0.28, Math.sin(pa) * 0.28, 0);
        petal.rotation.z = pa;
        head.add(petal);
      }
      plant.add(head);
      group.add(pellet, plant);
      swayTargets.push(plant);
      break;
    }

    case 'plant_harvest': {
      const mound = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 0.16, 9), m.soil);
      mound.position.y = 0.08;
      const pumpkin = addWithOutline(group, new THREE.SphereGeometry(0.34, 10, 8), m.harvestOrange, m.outline, 0, 0.36, 0);
      pumpkin.scale.set(1.18, 0.82, 1.12);
      const mini = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), m.harvestOrange);
      mini.position.set(0.36, 0.24, 0.2);
      mini.scale.set(1.15, 0.84, 1.08);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 0.18, 6), m.oakLeaf);
      stem.position.set(0, 0.66, 0);
      stem.rotation.z = 0.22;
      const foliage = new THREE.Group();
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.5;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 7, 5), m.oakLeafLight);
        leaf.scale.set(1.5, 0.32, 0.9);
        leaf.position.set(Math.cos(a) * 0.36, 0.24, Math.sin(a) * 0.36);
        leaf.rotation.y = -a;
        foliage.add(leaf);
      }
      group.add(mound, mini, stem, foliage);
      swayTargets.push(foliage);
      break;
    }

    case 'stone_well': {
      const curb = addWithOutline(group, new THREE.CylinderGeometry(0.84, 0.9, 0.9, 12), m.stone, m.outline, 0, 0.45, 0);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.12, 7, 14), m.stoneDark);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.9;
      const waterDisk = new THREE.Mesh(new THREE.CircleGeometry(0.68, 12), m.water);
      waterDisk.rotation.x = -Math.PI / 2;
      waterDisk.position.y = 0.78;
      for (const sx of [-0.74, 0.74]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.45, 0.14), m.timber);
        post.position.set(sx, 1.56, 0);
        group.add(post);
      }
      const roofL = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.14, 1.15), m.roof);
      roofL.position.set(0, 2.48, 0.42);
      roofL.rotation.x = 0.56;
      const roofR = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.14, 1.15), m.roof);
      roofR.position.set(0, 2.48, -0.42);
      roofR.rotation.x = -0.56;
      const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 8), m.bark);
      axle.rotation.z = Math.PI / 2;
      axle.position.y = 1.98;
      const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.22, 8), m.timberLight);
      bucket.position.set(0, 1.48, 0);
      void curb;
      group.add(rim, waterDisk, roofL, roofR, axle, bucket);
      break;
    }

    case 'flower_pot': {
      const pot = addWithOutline(
        group,
        new THREE.CylinderGeometry(0.28, 0.2, 0.42, 10),
        m.brick,
        m.outline,
        0,
        0.21,
        0
      );
      const lip = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.29, 0.09, 10), m.brick);
      lip.position.y = 0.4;
      const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.05, 10), m.soil);
      soil.position.y = 0.42;
      const blooms = new THREE.Group();
      blooms.position.y = 0.44;
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 5), m.oakLeafLight);
        leaf.scale.set(1.3, 0.5, 0.9);
        leaf.position.set(Math.cos(a) * 0.14, 0.1, Math.sin(a) * 0.14);
        const fl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), i % 2 === 0 ? m.petalRose : m.petalGold);
        fl.position.set(Math.cos(a) * 0.13, 0.28, Math.sin(a) * 0.13);
        blooms.add(leaf, fl);
      }
      void pot;
      group.add(lip, soil, blooms);
      swayTargets.push(blooms);
      break;
    }

    case 'wooden_trellis': {
      for (const sx of [-0.92, 0.92]) {
        const p = addWithOutline(group, new THREE.BoxGeometry(0.16, 2.38, 0.16), m.timber, m.outline, sx, 1.19, 0);
        void p;
      }
      const beam = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.14, 0.24), m.timberLight);
      beam.position.y = 2.38;
      group.add(beam);
      for (let r = 0; r < 5; r++) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.06, 0.08), m.timberLight);
        slat.position.set(0, 0.45 + r * 0.42, 0);
        group.add(slat);
      }
      for (let c = -2; c <= 2; c++) {
        const vSlat = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.9, 0.08), m.timberLight);
        vSlat.position.set(c * 0.34, 1.32, 0.03);
        group.add(vSlat);
      }
      // Climbing ivy & roses
      for (let i = 0; i < 6; i++) {
        const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), i % 2 === 0 ? m.shrubLeaf : m.oakLeafLight);
        leaf.position.set(-0.78 + i * 0.32, 0.65 + (i % 3) * 0.56, 0.1);
        group.add(leaf);
        if (i % 2 === 0) {
          const rose = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 5), m.petalRose);
          rose.position.set(-0.75 + i * 0.32, 0.72 + (i % 3) * 0.56, 0.22);
          group.add(rose);
        }
      }
      break;
    }

    case 'water_channel': {
      const floor = addWithOutline(group, new THREE.BoxGeometry(2.0, 0.16, 0.9), m.stone, m.outline, 0, 0.08, 0);
      const wallF = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.32, 0.16), m.stoneDark);
      wallF.position.set(0, 0.32, 0.37);
      const wallB = wallF.clone();
      wallB.position.z = -0.37;
      const water = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.18, 0.58), m.water);
      water.position.set(0, 0.27, 0);
      void floor;
      group.add(wallF, wallB, water);
      break;
    }

    case 'picket_fence': {
      for (let i = 0; i < 5; i++) {
        const px = -0.8 + i * 0.4;
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.88, 0.06), m.picket);
        slat.position.set(px, 0.44, 0);
        slat.castShadow = true;
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.14, 4), m.picket);
        tip.rotation.y = Math.PI / 4;
        tip.position.set(px, 0.94, 0);
        group.add(slat, tip);
      }
      const railT = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 0.09), m.picket);
      railT.position.set(0, 0.68, -0.05);
      const railB = railT.clone();
      railB.position.y = 0.26;
      group.add(railT, railB);
      break;
    }

    case 'timber_fence': {
      for (const sx of [-0.9, 0.9]) {
        const post = addWithOutline(group, new THREE.BoxGeometry(0.18, 1.05, 0.18), m.bark, m.outline, sx, 0.525, 0);
        void post;
      }
      const railA = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.12, 0.1), m.timberLight);
      railA.position.set(0, 0.78, 0);
      const railB = railA.clone();
      railB.position.y = 0.42;
      group.add(railA, railB);
      break;
    }

    case 'wooden_crate': {
      addWithOutline(group, new THREE.BoxGeometry(0.9, 0.9, 0.9), m.timberLight, m.outline, 0, 0.45, 0);
      for (const sx of [-0.43, 0.43]) {
        for (const sz of [-0.43, 0.43]) {
          const trim = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.92, 0.08), m.timber);
          trim.position.set(sx, 0.46, sz);
          group.add(trim);
        }
      }
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.05, 0.04), m.timber);
      brace.position.set(0, 0.45, 0.455);
      brace.rotation.z = 0.78;
      group.add(brace);
      break;
    }

    case 'oak_barrel': {
      const profile = [
        new THREE.Vector2(0.01, 0),
        new THREE.Vector2(0.32, 0),
        new THREE.Vector2(0.4, 0.28),
        new THREE.Vector2(0.42, 0.48),
        new THREE.Vector2(0.4, 0.68),
        new THREE.Vector2(0.32, 0.94),
        new THREE.Vector2(0.01, 0.94),
      ];
      addWithOutline(group, new THREE.LatheGeometry(profile, 12), m.timber, m.outline, 0, 0, 0);
      const hoopGeom = new THREE.CylinderGeometry(0.415, 0.415, 0.07, 12, 1, true);
      const hoopA = new THREE.Mesh(hoopGeom, m.iron);
      hoopA.position.y = 0.24;
      const hoopB = new THREE.Mesh(hoopGeom, m.iron);
      hoopB.position.y = 0.7;
      group.add(hoopA, hoopB);
      break;
    }

    case 'campfire': {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), i % 2 === 0 ? m.stone : m.stoneDark);
        st.scale.set(1.2, 0.75, 1.0);
        st.position.set(Math.cos(a) * 0.52, 0.11, Math.sin(a) * 0.52);
        group.add(st);
      }
      for (let i = 0; i < 3; i++) {
        const log = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.92, 7), m.bark);
        log.position.set(0, 0.16, 0);
        log.rotation.z = Math.PI / 2 - 0.18;
        log.rotation.y = (i * Math.PI) / 3;
        group.add(log);
      }
      const ash = new THREE.Mesh(new THREE.CircleGeometry(0.42, 10), m.soil);
      ash.rotation.x = -Math.PI / 2;
      ash.position.y = 0.04;
      group.add(ash);

      const fOuter = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.72, 7), m.fireOuter);
      fOuter.position.y = 0.46;
      const fMid = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.56, 6), m.fireMid);
      fMid.position.set(0.02, 0.42, 0.02);
      const fCore = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.36, 6), m.fireCore);
      fCore.position.y = 0.34;
      group.add(fOuter, fMid, fCore);
      fireParts.push(fOuter, fMid, fCore);
      break;
    }

    case 'signpost': {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), m.stone);
      rock.scale.set(1.3, 0.6, 1.1);
      rock.position.set(0.14, 0.12, 0.1);
      addWithOutline(group, new THREE.BoxGeometry(0.18, 2.1, 0.18), m.bark, m.outline, 0, 1.05, 0);
      const boardA = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.28, 0.09), m.timberLight);
      boardA.position.set(0.22, 1.72, 0.1);
      boardA.rotation.z = 0.04;
      const boardB = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.24, 0.09), m.timber);
      boardB.position.set(-0.2, 1.38, 0.1);
      boardB.rotation.z = -0.06;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.18, 4), m.roof);
      cap.rotation.y = Math.PI / 4;
      cap.position.y = 2.18;
      group.add(rock, boardA, boardB, cap);
      break;
    }

    // --- NEW HOUSE PARTS ---
    case 'gable_wall': {
      const shape = new THREE.Shape();
      shape.moveTo(-1.0, 0);
      shape.lineTo(1.0, 0);
      shape.lineTo(0, 1.3);
      shape.closePath();
      const geom = new THREE.ExtrudeGeometry(shape, { depth: 0.3, bevelEnabled: false });
      geom.translate(0, 0, -0.15);
      addCleanMesh(group, geom, m.plaster, 0, 0, 0);
      // Clean small round attic vent bezel
      const ventRing = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.34, 14), m.timber);
      ventRing.rotation.x = Math.PI / 2;
      ventRing.position.set(0, 0.56, 0);
      const ventCore = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.36, 12), m.glow);
      ventCore.rotation.x = Math.PI / 2;
      ventCore.position.set(0, 0.56, 0);
      group.add(ventRing, ventCore);
      break;
    }

    case 'roof_peak': {
      const slopeLen = 1.72;
      const tilt = 0.62;
      const leftSlope = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.16, 2.4), m.roof);
      leftSlope.position.set(-0.62, 0.78, 0);
      leftSlope.rotation.z = tilt;
      leftSlope.castShadow = true;
      leftSlope.receiveShadow = true;
      const rightSlope = leftSlope.clone();
      rightSlope.position.x = 0.62;
      rightSlope.rotation.z = -tilt;
      const ridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 2.48), m.timber);
      ridgeBeam.position.set(0, 1.28, 0);
      ridgeBeam.castShadow = true;
      // Clean front & back bargeboards
      for (const sz of [-1.2, 1.2]) {
        const bargeL = new THREE.Mesh(new THREE.BoxGeometry(slopeLen + 0.08, 0.14, 0.08), m.timberLight);
        bargeL.position.set(-0.62, 0.72, sz);
        bargeL.rotation.z = tilt;
        const bargeR = bargeL.clone();
        bargeR.position.x = 0.62;
        bargeR.rotation.z = -tilt;
        group.add(bargeL, bargeR);
      }
      group.add(leftSlope, rightSlope, ridgeBeam);
      break;
    }

    case 'roof_eave': {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.92), m.roof);
      slab.position.set(0, 0.28, 0.06);
      slab.rotation.x = 0.34;
      slab.castShadow = true;
      slab.receiveShadow = true;
      group.add(slab);
      for (const rx of [-0.82, 0, 0.82]) {
        const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 0.84), m.timber);
        rafter.position.set(rx, 0.19, 0.02);
        rafter.rotation.x = 0.34;
        const brace = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.42, 0.09), m.timber);
        brace.position.set(rx, 0.04, -0.26);
        brace.rotation.x = -0.58;
        group.add(rafter, brace);
      }
      break;
    }

    case 'brick_chimney': {
      addCleanMesh(group, new THREE.BoxGeometry(0.7, 1.48, 0.7), m.brick, 0, 0.74, 0);
      const collar = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.18, 0.84), m.stone);
      collar.position.set(0, 1.46, 0);
      collar.castShadow = true;
      const flue = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.46), m.soil);
      flue.position.set(0, 1.54, 0);
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.32, 10), m.brick);
      pot.position.set(0.1, 1.68, -0.05);
      const potLip = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.07, 10), m.stone);
      potLip.position.set(0.1, 1.82, -0.05);
      group.add(collar, flue, pot, potLip);
      break;
    }

    // --- NEW FURNITURE ---
    case 'cozy_bed': {
      // Legs & sturdy oak bed frame
      for (const sx of [-0.56, 0.56]) {
        for (const sz of [-0.94, 0.94]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 0.12), m.timber);
          leg.position.set(sx, 0.17, sz);
          leg.castShadow = true;
          group.add(leg);
        }
      }
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.18, 2.02), m.timber);
      frame.position.set(0, 0.32, 0);
      frame.castShadow = true;
      const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.72, 0.12), m.timber);
      headboard.position.set(0, 0.56, -0.96);
      headboard.castShadow = true;
      const footboard = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.36, 0.1), m.timber);
      footboard.position.set(0, 0.44, 0.96);
      // Cream mattress + cozy rose quilt + folded trim + soft pillow
      const mattressMat = createStylizedObjectMaterial(u, {
        baseColor: '#f5efe2',
        highlightColor: '#fffdf7',
        shadowColor: '#aba396',
        roughness: 0.92,
      });
      const quiltMat = createStylizedObjectMaterial(u, {
        baseColor: '#c95f59',
        highlightColor: '#ea8d85',
        shadowColor: '#763638',
        roughness: 0.9,
      });
      const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.2, 1.84), mattressMat);
      mattress.position.set(0, 0.47, 0);
      const quilt = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.14, 1.24), quiltMat);
      quilt.position.set(0, 0.55, 0.31);
      quilt.castShadow = true;
      const fold = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.22), mattressMat);
      fold.position.set(0, 0.585, -0.22);
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.42), mattressMat);
      pillow.position.set(0, 0.62, -0.64);
      pillow.rotation.x = 0.12;
      group.add(frame, headboard, footboard, mattress, quilt, fold, pillow);
      break;
    }

    case 'oak_table': {
      const top = addWithOutline(group, new THREE.BoxGeometry(1.65, 0.1, 1.0), m.timberLight, m.outline, 0, 0.74, 0);
      void top;
      for (const sx of [-0.68, 0.68]) {
        for (const sz of [-0.36, 0.36]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 0.11), m.timber);
          leg.position.set(sx, 0.36, sz);
          leg.castShadow = true;
          group.add(leg);
        }
      }
      const apronF = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.09, 0.06), m.timber);
      apronF.position.set(0, 0.65, 0.36);
      const apronB = apronF.clone();
      apronB.position.z = -0.36;
      const stretcher = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.07, 0.08), m.timber);
      stretcher.position.set(0, 0.22, 0);
      // Small ceramic mug detail
      const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.12, 10), m.plaster);
      mug.position.set(0.38, 0.85, -0.14);
      group.add(apronF, apronB, stretcher, mug);
      break;
    }

    case 'wood_chair': {
      for (const sx of [-0.22, 0.22]) {
        for (const sz of [-0.22, 0.22]) {
          const h = sz < 0 ? 0.96 : 0.46;
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, h, 0.07), m.timber);
          leg.position.set(sx, h * 0.5, sz);
          leg.castShadow = true;
          group.add(leg);
        }
      }
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.07, 0.54), m.timberLight);
      seat.position.set(0, 0.46, 0);
      seat.castShadow = true;
      const backTop = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.11, 0.06), m.timberLight);
      backTop.position.set(0, 0.88, -0.22);
      const backMid = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.05), m.timber);
      backMid.position.set(0, 0.69, -0.22);
      group.add(seat, backTop, backMid);
      break;
    }

    case 'bookshelf': {
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.88, 0.06), m.timber);
      back.position.set(0, 0.94, -0.19);
      const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.9, 0.44), m.timber);
      sideL.position.set(-0.62, 0.95, 0);
      sideL.castShadow = true;
      const sideR = sideL.clone();
      sideR.position.x = 0.62;
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.1, 0.48), m.timberLight);
      top.position.set(0, 1.9, 0.01);
      top.castShadow = true;
      group.add(back, sideL, sideR, top);

      const bookPalette = [m.roof, m.petalGold, m.petalRose, m.oakLeaf, m.stone, m.brick];
      for (const sy of [0.12, 0.56, 1.0, 1.44]) {
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.06, 0.4), m.timberLight);
        shelf.position.set(0, sy, 0.01);
        group.add(shelf);
        if (sy < 1.8) {
          let bx = -0.5;
          let bi = 0;
          while (bx < 0.46) {
            const bw = 0.06 + rand() * 0.045;
            const bh = 0.24 + rand() * 0.12;
            const mat = bookPalette[(bi + Math.floor(rand() * 3) + Math.round(sy * 10)) % bookPalette.length];
            const book = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.26), mat);
            book.position.set(bx + bw * 0.5, sy + 0.03 + bh * 0.5, 0.04);
            if (bi % 5 === 4 && bx < 0.36) {
              book.rotation.z = -0.14;
              bx += bw + 0.07;
            } else {
              bx += bw + 0.018;
            }
            group.add(book);
            bi++;
          }
        }
      }
      break;
    }

    case 'fireplace_hearth': {
      const baseHearth = addCleanMesh(group, new THREE.BoxGeometry(1.56, 0.16, 0.92), m.stone, 0, 0.08, 0.06);
      void baseHearth;
      const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.24, 0.72), m.stoneDark);
      sideL.position.set(-0.54, 0.76, -0.04);
      sideL.castShadow = true;
      const sideR = sideL.clone();
      sideR.position.x = 0.54;
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.26, 0.22), m.soil);
      backWall.position.set(0, 0.76, -0.28);
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.28, 0.76), m.stone);
      lintel.position.set(0, 1.38, -0.02);
      const mantel = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.14, 0.86), m.timber);
      mantel.position.set(0, 1.56, 0.02);
      mantel.castShadow = true;
      // Glowing hearth embers & animated flames
      const logA = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.62, 7), m.bark);
      logA.rotation.z = Math.PI / 2 - 0.14;
      logA.position.set(0, 0.24, -0.02);
      const logB = logA.clone();
      logB.rotation.y = 0.5;
      const fOuter = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.62, 7), m.fireOuter);
      fOuter.position.set(0, 0.5, -0.02);
      const fMid = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.48, 6), m.fireMid);
      fMid.position.set(0.02, 0.46, 0);
      const fCore = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 6), m.fireCore);
      fCore.position.set(0, 0.38, 0.02);
      group.add(sideL, sideR, backWall, lintel, mantel, logA, logB, fOuter, fMid, fCore);
      fireParts.push(fOuter, fMid, fCore);
      addWarmGlowHalo(group, u, 0, 0.56, 0.12, 1.9, '#ffbb66');
      break;
    }

    case 'woven_rug': {
      const outerMat = createStylizedObjectMaterial(u, {
        baseColor: '#b94f47',
        highlightColor: '#dd7b72',
        shadowColor: '#692d31',
        roughness: 0.94,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      const innerMat = createStylizedObjectMaterial(u, {
        baseColor: '#e7d5b2',
        highlightColor: '#fbf2dd',
        shadowColor: '#9c8a6d',
        roughness: 0.94,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.032, 1.25), outerMat);
      base.position.set(0, 0.016, 0);
      base.receiveShadow = true;
      const border = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.038, 0.94), innerMat);
      border.position.set(0, 0.02, 0);
      const diamond = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.044, 0.46), outerMat);
      diamond.rotation.y = Math.PI / 4;
      diamond.position.set(0, 0.023, 0);
      group.add(base, border, diamond);
      for (let i = -2; i <= 2; i++) {
        const tz = i * 0.22;
        const fringeL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.06), innerMat);
        fringeL.position.set(-0.96, 0.01, tz);
        const fringeR = fringeL.clone();
        fringeR.position.x = 0.96;
        group.add(fringeL, fringeR);
      }
      break;
    }

    // --- NEW GARDEN & WATER ---
    case 'waterfall_ledge': {
      const rockLGeom = new THREE.DodecahedronGeometry(0.86, 1);
      sculptWatertightRock(rockLGeom, seed + 3, { amp: 0.18, flattenBottom: 0.35, scaleX: 0.95, scaleY: 1.8, scaleZ: 0.85 });
      const rockL = new THREE.Mesh(rockLGeom, m.stoneDark);
      rockL.position.set(-0.92, 1.28, -0.18);
      rockL.castShadow = true;
      rockL.receiveShadow = true;

      const rockRGeom = new THREE.DodecahedronGeometry(0.82, 1);
      sculptWatertightRock(rockRGeom, seed + 17, { amp: 0.19, flattenBottom: 0.35, scaleX: 0.95, scaleY: 1.72, scaleZ: 0.82 });
      const rockR = new THREE.Mesh(rockRGeom, m.stoneDark);
      rockR.position.set(0.94, 1.22, -0.14);
      rockR.castShadow = true;
      rockR.receiveShadow = true;

      const backGeom = new THREE.DodecahedronGeometry(1.15, 1);
      sculptWatertightRock(backGeom, seed + 29, { amp: 0.16, flattenBottom: 0.32, scaleX: 1.32, scaleY: 1.25, scaleZ: 0.65 });
      const backRock = new THREE.Mesh(backGeom, m.stoneDark);
      backRock.position.set(0, 1.18, -0.52);
      backRock.castShadow = true;

      const upperPool = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.18, 0.72), m.water);
      upperPool.position.set(0, 2.38, -0.2);
      const fallSheet = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.32, 0.16), m.water);
      fallSheet.position.set(0, 1.24, 0.16);
      const lowerPool = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 0.12, 14), m.water);
      lowerPool.position.set(0, 0.06, 0.42);
      const foamMat = new THREE.MeshBasicMaterial({ color: '#eefaff', transparent: true, opacity: 0.86 });
      const foamRing = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.82, 0.14, 12), foamMat);
      foamRing.position.set(0, 0.09, 0.3);
      const foamCrest = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.16, 0.24), foamMat);
      foamCrest.position.set(0, 2.4, 0.14);
      group.add(rockL, rockR, backRock, upperPool, fallSheet, lowerPool, foamRing, foamCrest);
      break;
    }

    case 'wooden_dock': {
      // Stout corner timber pilings
      for (const sx of [-0.84, 0.84]) {
        for (const sz of [-1.05, 0, 1.05]) {
          const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.125, sz === 1.05 ? 0.92 : 0.62, 8), m.bark);
          piling.position.set(sx, sz === 1.05 ? 0.34 : 0.14, sz);
          piling.castShadow = true;
          group.add(piling);
        }
      }
      // Side stringers
      for (const sx of [-0.82, 0.82]) {
        const beam = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 2.52), m.timber);
        beam.position.set(sx, 0.28, 0);
        group.add(beam);
      }
      // Individual weathered wooden planks
      for (let i = 0; i < 8; i++) {
        const pz = -1.12 + i * 0.32;
        const plank = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 0.27), i % 2 === 0 ? m.timberLight : m.timber);
        plank.position.set(0, 0.38, pz);
        plank.castShadow = true;
        plank.receiveShadow = true;
        group.add(plank);
      }
      // Rope cap on front mooring piling
      const ropeCap = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.025, 6, 12), m.treeRing);
      ropeCap.rotation.x = Math.PI / 2;
      ropeCap.position.set(0.84, 0.68, 1.05);
      group.add(ropeCap);
      break;
    }

    case 'wooden_rowboat': {
      const hullShape = new THREE.Shape();
      hullShape.moveTo(0, -1.22);
      hullShape.quadraticCurveTo(0.58, -0.58, 0.56, 0.2);
      hullShape.quadraticCurveTo(0.54, 0.96, 0.28, 1.2);
      hullShape.lineTo(-0.28, 1.2);
      hullShape.quadraticCurveTo(-0.54, 0.96, -0.56, 0.2);
      hullShape.quadraticCurveTo(-0.58, -0.58, 0, -1.22);

      const hole = new THREE.Path();
      hole.moveTo(0, -1.04);
      hole.quadraticCurveTo(0.45, -0.5, 0.43, 0.2);
      hole.quadraticCurveTo(0.42, 0.84, 0.2, 1.05);
      hole.lineTo(-0.2, 1.05);
      hole.quadraticCurveTo(-0.42, 0.84, -0.43, 0.2);
      hole.quadraticCurveTo(-0.45, -0.5, 0, -1.04);
      hullShape.holes.push(hole);

      const hullGeom = new THREE.ExtrudeGeometry(hullShape, { depth: 0.46, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 });
      hullGeom.rotateX(-Math.PI / 2);
      hullGeom.translate(0, 0.14, 0);
      addCleanMesh(group, hullGeom, m.timber, 0, 0, 0);

      // Solid bottom keel plank
      const floorGeom = new THREE.CylinderGeometry(0.42, 0.34, 0.14, 10);
      floorGeom.scale(1.0, 1.0, 2.3);
      const boatFloor = new THREE.Mesh(floorGeom, m.bark);
      boatFloor.position.set(0, 0.11, 0);
      group.add(boatFloor);

      // Bench thwarts
      for (const bz of [-0.42, 0.18, 0.78]) {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(bz === -0.42 ? 0.74 : 0.86, 0.06, 0.24), m.timberLight);
        seat.position.set(0, 0.44, bz);
        seat.castShadow = true;
        group.add(seat);
      }
      // Resting wooden oars
      for (const ox of [-0.28, 0.28]) {
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.45, 7), m.timberLight);
        shaft.rotation.x = Math.PI / 2;
        shaft.rotation.z = ox > 0 ? -0.06 : 0.06;
        shaft.position.set(ox, 0.52, 0.12);
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.42), m.treeRing);
        blade.position.set(ox, 0.52, 0.88);
        group.add(shaft, blade);
      }
      break;
    }

    // --- NEW EXTERIOR DETAILS ---
    case 'garden_hedge': {
      const shrubGroup = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.86, 0.72), m.shrubLeaf);
      body.position.set(0, 0.43, 0);
      body.castShadow = true;
      body.receiveShadow = true;
      shrubGroup.add(body);
      for (let i = -2; i <= 2; i++) {
        const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32 + (i % 2 === 0 ? 0.04 : 0), 1), m.shrubLeaf);
        puff.position.set(i * 0.4, 0.82, (i % 2 === 0 ? 0.05 : -0.04));
        puff.scale.set(1.15, 0.72, 1.05);
        puff.castShadow = true;
        shrubGroup.add(puff);
      }
      // Cute tiny blossom specks on the hedge
      for (let i = 0; i < 6; i++) {
        const bl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055, 0), i % 2 === 0 ? m.petalGold : m.petalRose);
        bl.position.set((rand() - 0.5) * 1.6, 0.65 + rand() * 0.35, 0.36 + (rand() - 0.5) * 0.06);
        shrubGroup.add(bl);
      }
      group.add(shrubGroup);
      swayTargets.push(shrubGroup);
      break;
    }

    case 'stone_path_tile': {
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.035, 1.48), m.soil);
      base.position.set(0, 0.0175, 0);
      base.receiveShadow = true;
      group.add(base);
      const stones = [
        { x: -0.34, z: -0.32, r: 0.36, sx: 1.12, sz: 0.96 },
        { x: 0.36, z: -0.26, r: 0.34, sx: 1.04, sz: 1.08 },
        { x: -0.22, z: 0.36, r: 0.38, sx: 1.24, sz: 0.9 },
        { x: 0.42, z: 0.36, r: 0.28, sx: 0.94, sz: 0.94 },
        { x: 0.02, z: -0.02, r: 0.24, sx: 0.95, sz: 0.88 },
      ];
      for (let i = 0; i < stones.length; i++) {
        const s = stones[i];
        const tile = new THREE.Mesh(new THREE.CylinderGeometry(s.r * 0.9, s.r, 0.075, 7), i % 2 === 0 ? m.stone : m.stoneDark);
        tile.scale.set(s.sx, 1, s.sz);
        tile.position.set(s.x, 0.042, s.z);
        tile.rotation.y = i * 0.9 + rand() * 0.4;
        tile.receiveShadow = true;
        group.add(tile);
      }
      break;
    }

    case 'glowing_lantern': {
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.22, 8), m.stone);
      plinth.position.set(0, 0.11, 0);
      plinth.castShadow = true;
      const post = addWithOutline(group, new THREE.CylinderGeometry(0.055, 0.075, 2.08, 8), m.iron, m.outline, 0, 1.15, 0);
      void post;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.06), m.iron);
      arm.position.set(0.2, 2.12, 0);
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.045, 0.045), m.iron);
      brace.position.set(0.13, 1.98, 0);
      brace.rotation.z = 0.72;
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.16, 6), m.brass);
      finial.position.set(0, 2.26, 0);
      // Hanging warm lantern housing
      const lTop = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.14, 4), m.iron);
      lTop.rotation.y = Math.PI / 4;
      lTop.position.set(0.38, 2.02, 0);
      const lCore = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.2), m.glow);
      lCore.position.set(0.38, 1.84, 0);
      const lBase = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.22), m.iron);
      lBase.position.set(0.38, 1.69, 0);
      group.add(plinth, arm, brace, finial, lTop, lCore, lBase);
      addWarmGlowHalo(group, u, 0.38, 1.84, 0, 2.35, '#ffd778');
      break;
    }

    default: {
      addWithOutline(group, new THREE.BoxGeometry(def.width, def.height, def.depth), m.stone, m.outline, 0, def.height * 0.5, 0);
    }
  }

  return {
    group,
    assetId,
    stackTopOffset: def.stackTopOffset,
    width: def.width,
    height: def.height,
    depth: def.depth,
    doorPivots: doorPivots.length > 0 ? doorPivots : undefined,
    update: (elapsed: number, windStrength: number) => {
      if (swayTargets.length > 0) {
        const amp = 0.025 + windStrength * 0.065;
        const freq = 1.6 + windStrength * 1.4;
        const swayZ = Math.sin(elapsed * freq + seed * 1.37) * amp;
        const swayX = Math.cos(elapsed * freq * 0.8 + seed * 0.91) * amp * 0.6;
        for (let i = 0; i < swayTargets.length; i++) {
          swayTargets[i].rotation.z = swayZ;
          swayTargets[i].rotation.x = swayX;
        }
      }
      if (fireParts.length > 0) {
        fireParts.forEach((fp, idx) => {
          const flick = 0.88 + Math.sin(elapsed * (9.5 + idx * 3.1) + seed) * 0.18 + Math.cos(elapsed * 15.2) * 0.07;
          fp.scale.set(0.94 + (flick - 0.9) * 0.4, flick, 0.94 + (flick - 0.9) * 0.4);
          fp.rotation.y = elapsed * (idx % 2 === 0 ? 1.8 : -2.2);
        });
      }
    },
  };
}
