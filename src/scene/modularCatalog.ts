import { BuildCatalogChoice } from './lightingPresets';

export type ModularCategoryId =
  | 'materials'
  | 'houseParts'
  | 'furniture'
  | 'forestRocks'
  | 'plantsGrowth'
  | 'gardenWater'
  | 'villageProps'
  | 'prefabs';

export interface ModularCategoryMeta {
  id: ModularCategoryId;
  label: string;
}

export const MODULAR_CATEGORIES: ModularCategoryMeta[] = [
  { id: 'materials', label: 'Materials' },
  { id: 'houseParts', label: 'House Parts' },
  { id: 'furniture', label: 'Furniture' },
  { id: 'forestRocks', label: 'Forest & Rocks' },
  { id: 'plantsGrowth', label: 'Plants & Growth' },
  { id: 'gardenWater', label: 'Garden & Water' },
  { id: 'villageProps', label: 'Village Props' },
  { id: 'prefabs', label: 'Prefabs' },
];

export interface WallOpening {
  id: string;
  kind: 'window' | 'door';
  u: number;
  v: number;
  width: number;
  height: number;
  arch?: boolean;
  /** True when the opening was carved cleanly with no attached window/door frame. */
  bare?: boolean;
}

export type ModularAssetId =
  // Construction Materials
  | 'stone_block'
  | 'clay_brick'
  | 'timber_log'
  | 'wood_plank'
  | 'timber_pillar'
  | 'foundation_slab'
  // House Parts (+ full structures referenced via structureChoice)
  | 'plaster_wall'
  | 'stone_wall'
  | 'brick_wall'
  | 'wood_floor'
  | 'stone_floor'
  | 'doorway_frame'
  | 'wooden_door'
  | 'arched_window'
  | 'carve_window'
  | 'roof_slope'
  | 'gable_wall'
  | 'roof_peak'
  | 'roof_eave'
  | 'brick_chimney'
  | 'wooden_stairs'
  | 'full_tavern'
  | 'full_windmill'
  | 'full_cottage'
  | 'full_bakery'
  | 'full_lighthouse'
  | 'full_bridge'
  // Interior & Cozy Furniture
  | 'cozy_bed'
  | 'oak_table'
  | 'wood_chair'
  | 'bookshelf'
  | 'fireplace_hearth'
  | 'woven_rug'
  // Mossy Rocks & Forest Nature
  | 'mossy_boulder'
  | 'crag_spire'
  | 'flat_stone_slab'
  | 'pebble_cluster'
  | 'broadleaf_oak'
  | 'layered_pine'
  | 'leafy_shrub'
  | 'fallen_log'
  // Plants & Botanical Growth Stories
  | 'garden_bed'
  | 'soil_mound'
  | 'plant_sprout'
  | 'plant_sapling'
  | 'plant_bud'
  | 'plant_bloom'
  | 'plant_harvest'
  // Garden & Water Storytelling
  | 'stone_well'
  | 'flower_pot'
  | 'wooden_trellis'
  | 'water_channel'
  | 'waterfall_ledge'
  | 'wooden_dock'
  | 'wooden_rowboat'
  // Village Storytelling Props
  | 'picket_fence'
  | 'timber_fence'
  | 'garden_hedge'
  | 'stone_path_tile'
  | 'glowing_lantern'
  | 'wooden_crate'
  | 'oak_barrel'
  | 'campfire'
  | 'signpost';

export interface ModularAssetDef {
  id: ModularAssetId;
  label: string;
  category: ModularCategoryId;
  kind: 'prop' | 'building' | 'bridge' | 'carve';
  structureChoice?: BuildCatalogChoice;
  width: number;
  height: number;
  depth: number;
  /** Y offset from the prop's base where stacked children rest (e.g. inside soil of a garden bed). */
  stackTopOffset: number;
  canStackOn: boolean;
  solidCollider: boolean;
  canCarve?: boolean;
  dragDraw?: boolean;
  isRoofSnap?: boolean;
  emitsWarmLight?: boolean;
  carveKind?: 'window' | 'door';
  carveWidth?: number;
  carveHeight?: number;
  carveArch?: boolean;
  isDoor?: boolean;
  swaysInWind?: boolean;
  isAnimatedFire?: boolean;
  swatchHex: string;
  stageTag?: string;
}

export const MODULAR_ASSETS: ModularAssetDef[] = [
  // --- 1. CONSTRUCTION MATERIALS ---
  {
    id: 'stone_block',
    label: 'Stone Block',
    category: 'materials',
    kind: 'prop',
    width: 1.0,
    height: 1.0,
    depth: 1.0,
    stackTopOffset: 1.0,
    canStackOn: true,
    solidCollider: true,
    swatchHex: '#9498a3',
  },
  {
    id: 'clay_brick',
    label: 'Clay Brick',
    category: 'materials',
    kind: 'prop',
    width: 1.0,
    height: 0.5,
    depth: 0.5,
    stackTopOffset: 0.5,
    canStackOn: true,
    solidCollider: true,
    swatchHex: '#c8684b',
  },
  {
    id: 'timber_log',
    label: 'Timber Log',
    category: 'materials',
    kind: 'prop',
    width: 1.8,
    height: 0.52,
    depth: 0.52,
    stackTopOffset: 0.52,
    canStackOn: true,
    solidCollider: true,
    swatchHex: '#8d5b34',
  },
  {
    id: 'wood_plank',
    label: 'Wood Plank',
    category: 'materials',
    kind: 'prop',
    width: 2.0,
    height: 0.18,
    depth: 1.0,
    stackTopOffset: 0.18,
    canStackOn: true,
    solidCollider: false,
    swatchHex: '#bd8a55',
  },
  {
    id: 'timber_pillar',
    label: 'Timber Pillar',
    category: 'materials',
    kind: 'prop',
    width: 0.42,
    height: 2.6,
    depth: 0.42,
    stackTopOffset: 2.6,
    canStackOn: true,
    solidCollider: true,
    swatchHex: '#734526',
  },
  {
    id: 'foundation_slab',
    label: 'Foundation Slab',
    category: 'materials',
    kind: 'prop',
    width: 2.0,
    height: 0.35,
    depth: 2.0,
    stackTopOffset: 0.35,
    canStackOn: true,
    solidCollider: false,
    swatchHex: '#8a8e99',
  },

  // --- 2. HOUSE PARTS & FULL STRUCTURES ---
  {
    id: 'plaster_wall',
    label: 'Plaster Wall',
    category: 'houseParts',
    kind: 'prop',
    width: 2.0,
    height: 2.2,
    depth: 0.3,
    stackTopOffset: 2.2,
    canStackOn: true,
    solidCollider: true,
    canCarve: true,
    dragDraw: true,
    swatchHex: '#ece2cf',
  },
  {
    id: 'stone_wall',
    label: 'Stone Wall',
    category: 'houseParts',
    kind: 'prop',
    width: 2.0,
    height: 2.2,
    depth: 0.3,
    stackTopOffset: 2.2,
    canStackOn: true,
    solidCollider: true,
    canCarve: true,
    dragDraw: true,
    swatchHex: '#8f949f',
  },
  {
    id: 'brick_wall',
    label: 'Brick Wall',
    category: 'houseParts',
    kind: 'prop',
    width: 2.0,
    height: 2.2,
    depth: 0.3,
    stackTopOffset: 2.2,
    canStackOn: true,
    solidCollider: true,
    canCarve: true,
    dragDraw: true,
    swatchHex: '#bf5e46',
  },
  {
    id: 'wood_floor',
    label: 'Wood Floor',
    category: 'houseParts',
    kind: 'prop',
    width: 2.0,
    height: 0.16,
    depth: 2.0,
    stackTopOffset: 0.16,
    canStackOn: true,
    solidCollider: false,
    dragDraw: true,
    swatchHex: '#bd8a55',
  },
  {
    id: 'stone_floor',
    label: 'Stone Floor',
    category: 'houseParts',
    kind: 'prop',
    width: 2.0,
    height: 0.16,
    depth: 2.0,
    stackTopOffset: 0.16,
    canStackOn: true,
    solidCollider: false,
    dragDraw: true,
    swatchHex: '#949aa3',
  },
  {
    id: 'doorway_frame',
    label: 'Doorway Frame',
    category: 'houseParts',
    kind: 'prop',
    width: 2.0,
    height: 2.2,
    depth: 0.3,
    stackTopOffset: 2.2,
    canStackOn: true,
    solidCollider: false,
    swatchHex: '#6c4228',
  },
  {
    id: 'wooden_door',
    label: 'Wooden Door',
    category: 'houseParts',
    kind: 'prop',
    width: 1.0,
    height: 1.82,
    depth: 0.24,
    stackTopOffset: 0,
    canStackOn: false,
    solidCollider: false,
    isDoor: true,
    carveKind: 'door',
    carveWidth: 0.96,
    carveHeight: 1.76,
    carveArch: false,
    swatchHex: '#7d4d2c',
  },
  {
    id: 'arched_window',
    label: 'Arched Window',
    category: 'houseParts',
    kind: 'prop',
    width: 1.0,
    height: 1.12,
    depth: 0.3,
    stackTopOffset: 0,
    canStackOn: false,
    solidCollider: false,
    carveKind: 'window',
    carveWidth: 0.88,
    carveHeight: 1.0,
    carveArch: true,
    swatchHex: '#f6cb75',
  },
  {
    id: 'carve_window',
    label: 'Carve Window',
    category: 'houseParts',
    kind: 'carve',
    width: 0.88,
    height: 0.96,
    depth: 0.34,
    stackTopOffset: 0,
    canStackOn: false,
    solidCollider: false,
    carveKind: 'window',
    carveWidth: 0.88,
    carveHeight: 0.96,
    carveArch: false,
    swatchHex: '#38bdf8',
  },
  {
    id: 'roof_slope',
    label: 'Roof Tiles',
    category: 'houseParts',
    kind: 'prop',
    width: 2.2,
    height: 1.15,
    depth: 2.2,
    stackTopOffset: 1.15,
    canStackOn: true,
    solidCollider: false,
    isRoofSnap: true,
    swatchHex: '#9e535f',
  },
  {
    id: 'gable_wall',
    label: 'Gable Wall',
    category: 'houseParts',
    kind: 'prop',
    width: 2.0,
    height: 1.3,
    depth: 0.3,
    stackTopOffset: 0.9,
    canStackOn: true,
    solidCollider: true,
    isRoofSnap: true,
    swatchHex: '#ede4d3',
  },
  {
    id: 'roof_peak',
    label: 'Roof Peak',
    category: 'houseParts',
    kind: 'prop',
    width: 2.4,
    height: 1.35,
    depth: 2.4,
    stackTopOffset: 1.35,
    canStackOn: true,
    solidCollider: false,
    isRoofSnap: true,
    swatchHex: '#a3525b',
  },
  {
    id: 'roof_eave',
    label: 'Roof Eave',
    category: 'houseParts',
    kind: 'prop',
    width: 2.2,
    height: 0.52,
    depth: 0.85,
    stackTopOffset: 0.52,
    canStackOn: false,
    solidCollider: false,
    isRoofSnap: true,
    swatchHex: '#8d4851',
  },
  {
    id: 'brick_chimney',
    label: 'Chimney',
    category: 'houseParts',
    kind: 'prop',
    width: 0.72,
    height: 1.75,
    depth: 0.72,
    stackTopOffset: 1.75,
    canStackOn: false,
    solidCollider: true,
    isRoofSnap: true,
    swatchHex: '#b85a43',
  },
  {
    id: 'wooden_stairs',
    label: 'Wooden Stairs',
    category: 'houseParts',
    kind: 'prop',
    width: 1.5,
    height: 1.5,
    depth: 2.0,
    stackTopOffset: 1.5,
    canStackOn: true,
    solidCollider: false,
    swatchHex: '#a57142',
  },
  {
    id: 'full_cottage',
    label: 'Full Cottage',
    category: 'houseParts',
    kind: 'building',
    structureChoice: 'cottage',
    width: 4.4,
    height: 5.0,
    depth: 4.4,
    stackTopOffset: 0,
    canStackOn: false,
    solidCollider: true,
    swatchHex: '#b86258',
  },
  {
    id: 'full_tavern',
    label: 'Full Tavern',
    category: 'houseParts',
    kind: 'building',
    structureChoice: 'tavern',
    width: 5.0,
    height: 5.2,
    depth: 4.8,
    stackTopOffset: 0,
    canStackOn: false,
    solidCollider: true,
    swatchHex: '#944d63',
  },
  {
    id: 'full_windmill',
    label: 'Full Windmill',
    category: 'houseParts',
    kind: 'building',
    structureChoice: 'windmill',
    width: 5.0,
    height: 7.4,
    depth: 4.8,
    stackTopOffset: 0,
    canStackOn: false,
    solidCollider: true,
    swatchHex: '#a86068',
  },
  {
    id: 'full_bakery',
    label: 'Full Bakery',
    category: 'houseParts',
    kind: 'building',
    structureChoice: 'bakery',
    width: 5.0,
    height: 5.0,
    depth: 4.8,
    stackTopOffset: 0,
    canStackOn: false,
    solidCollider: true,
    swatchHex: '#cf5a48',
  },
  {
    id: 'full_lighthouse',
    label: 'Lighthouse',
    category: 'houseParts',
    kind: 'building',
    structureChoice: 'lighthouse',
    width: 4.0,
    height: 9.8,
    depth: 4.0,
    stackTopOffset: 0,
    canStackOn: false,
    solidCollider: true,
    swatchHex: '#e6dfd0',
  },
  {
    id: 'full_bridge',
    label: 'Stone Bridge',
    category: 'houseParts',
    kind: 'bridge',
    structureChoice: 'bridge',
    width: 3.0,
    height: 2.0,
    depth: 6.0,
    stackTopOffset: 0,
    canStackOn: false,
    solidCollider: false,
    swatchHex: '#8d92a0',
  },

  // --- 2b. INTERIOR & COZY FURNITURE ---
  {
    id: 'cozy_bed',
    label: 'Cozy Bed',
    category: 'furniture',
    kind: 'prop',
    width: 1.25,
    height: 0.85,
    depth: 2.05,
    stackTopOffset: 0.56,
    canStackOn: false,
    solidCollider: true,
    swatchHex: '#cf6f68',
  },
  {
    id: 'oak_table',
    label: 'Oak Table',
    category: 'furniture',
    kind: 'prop',
    width: 1.65,
    height: 0.78,
    depth: 1.0,
    stackTopOffset: 0.78,
    canStackOn: true,
    solidCollider: true,
    swatchHex: '#a36c3e',
  },
  {
    id: 'wood_chair',
    label: 'Wood Chair',
    category: 'furniture',
    kind: 'prop',
    width: 0.58,
    height: 0.96,
    depth: 0.58,
    stackTopOffset: 0.48,
    canStackOn: false,
    solidCollider: true,
    swatchHex: '#bc8652',
  },
  {
    id: 'bookshelf',
    label: 'Bookshelf',
    category: 'furniture',
    kind: 'prop',
    width: 1.35,
    height: 1.92,
    depth: 0.46,
    stackTopOffset: 1.92,
    canStackOn: true,
    solidCollider: true,
    swatchHex: '#7d4e2d',
  },
  {
    id: 'fireplace_hearth',
    label: 'Fireplace',
    category: 'furniture',
    kind: 'prop',
    width: 1.5,
    height: 1.65,
    depth: 0.82,
    stackTopOffset: 1.65,
    canStackOn: true,
    solidCollider: true,
    isAnimatedFire: true,
    emitsWarmLight: true,
    swatchHex: '#d97736',
  },
  {
    id: 'woven_rug',
    label: 'Woven Rug',
    category: 'furniture',
    kind: 'prop',
    width: 1.8,
    height: 0.04,
    depth: 1.25,
    stackTopOffset: 0.04,
    canStackOn: true,
    solidCollider: false,
    swatchHex: '#c95c54',
  },

  // --- 3. MOSSY ROCKS & FOREST NATURE ---
  {
    id: 'mossy_boulder',
    label: 'Mossy Boulder',
    category: 'forestRocks',
    kind: 'prop',
    width: 1.85,
    height: 1.35,
    depth: 1.6,
    stackTopOffset: 1.15,
    canStackOn: true,
    solidCollider: true,
    swatchHex: '#7d8a68',
  },
  {
    id: 'crag_spire',
    label: 'Crag Spire',
    category: 'forestRocks',
    kind: 'prop',
    width: 1.5,
    height: 3.2,
    depth: 1.4,
    stackTopOffset: 2.6,
    canStackOn: false,
    solidCollider: true,
    swatchHex: '#6c7482',
  },
  {
    id: 'flat_stone_slab',
    label: 'Flat Slab',
    category: 'forestRocks',
    kind: 'prop',
    width: 2.1,
    height: 0.36,
    depth: 1.75,
    stackTopOffset: 0.36,
    canStackOn: true,
    solidCollider: false,
    swatchHex: '#899281',
  },
  {
    id: 'pebble_cluster',
    label: 'Pebble Cluster',
    category: 'forestRocks',
    kind: 'prop',
    width: 1.2,
    height: 0.34,
    depth: 1.05,
    stackTopOffset: 0.25,
    canStackOn: false,
    solidCollider: false,
    swatchHex: '#9ea2a6',
  },
  {
    id: 'broadleaf_oak',
    label: 'Broadleaf Oak',
    category: 'forestRocks',
    kind: 'prop',
    width: 3.4,
    height: 5.2,
    depth: 3.4,
    stackTopOffset: 0,
    canStackOn: false,
    solidCollider: true,
    swaysInWind: true,
    swatchHex: '#4f8f47',
  },
  {
    id: 'layered_pine',
    label: 'Layered Pine',
    category: 'forestRocks',
    kind: 'prop',
    width: 2.4,
    height: 5.8,
    depth: 2.4,
    stackTopOffset: 0,
    canStackOn: false,
    solidCollider: true,
    swaysInWind: true,
    swatchHex: '#2f6a4f',
  },
  {
    id: 'leafy_shrub',
    label: 'Leafy Shrub',
    category: 'forestRocks',
    kind: 'prop',
    width: 1.4,
    height: 0.95,
    depth: 1.35,
    stackTopOffset: 0,
    canStackOn: false,
    solidCollider: false,
    swaysInWind: true,
    swatchHex: '#5ca342',
  },
  {
    id: 'fallen_log',
    label: 'Fallen Log',
    category: 'forestRocks',
    kind: 'prop',
    width: 2.8,
    height: 0.72,
    depth: 0.82,
    stackTopOffset: 0.62,
    canStackOn: true,
    solidCollider: true,
    swatchHex: '#9a713c',
  },

  // --- 4. PLANTS & BOTANICAL GROWTH STORIES ---
  {
    id: 'garden_bed',
    label: 'Garden Bed',
    category: 'plantsGrowth',
    kind: 'prop',
    width: 2.2,
    height: 0.56,
    depth: 1.25,
    stackTopOffset: 0.46,
    canStackOn: true,
    solidCollider: true,
    swatchHex: '#6c4932',
  },
  {
    id: 'soil_mound',
    label: 'Soil Mound',
    category: 'plantsGrowth',
    kind: 'prop',
    width: 1.25,
    height: 0.32,
    depth: 1.25,
    stackTopOffset: 0.28,
    canStackOn: true,
    solidCollider: false,
    swatchHex: '#5c402c',
  },
  {
    id: 'plant_sprout',
    label: 'Sprout',
    stageTag: 'Stage 1',
    category: 'plantsGrowth',
    kind: 'prop',
    width: 0.45,
    height: 0.48,
    depth: 0.45,
    stackTopOffset: 0,
    canStackOn: false,
    solidCollider: false,
    swaysInWind: true,
    swatchHex: '#9ad64b',
  },
  {
    id: 'plant_sapling',
    label: 'Sapling',
    stageTag: 'Stage 2',
    category: 'plantsGrowth',
    kind: 'prop',
    width: 0.7,
    height: 0.98,
    depth: 0.7,
    stackTopOffset: 0,
    canStackOn: false,
    solidCollider: false,
    swaysInWind: true,
    swatchHex: '#64bd47',
  },
  {
    id: 'plant_bud',
    label: 'Flowering Bud',
    stageTag: 'Stage 3',
    category: 'plantsGrowth',
    kind: 'prop',
    width: 0.85,
    height: 1.28,
    depth: 0.85,
    stackTopOffset: 0,
    canStackOn: false,
    solidCollider: false,
    swaysInWind: true,
    swatchHex: '#e67e56',
  },
  {
    id: 'plant_bloom',
    label: 'Full Bloom',
    stageTag: 'Stage 4',
    category: 'plantsGrowth',
    kind: 'prop',
    width: 1.0,
    height: 1.48,
    depth: 1.0,
    stackTopOffset: 0,
    canStackOn: false,
    solidCollider: false,
    swaysInWind: true,
    swatchHex: '#f5be41',
  },
  {
    id: 'plant_harvest',
    label: 'Harvest Crop',
    stageTag: 'Stage 4',
    category: 'plantsGrowth',
    kind: 'prop',
    width: 1.05,
    height: 0.92,
    depth: 1.05,
    stackTopOffset: 0,
    canStackOn: false,
    solidCollider: false,
    swaysInWind: true,
    swatchHex: '#eb8834',
  },

  // --- 5. GARDEN & WATER STORYTELLING ---
  {
    id: 'stone_well',
    label: 'Stone Well',
    category: 'gardenWater',
    kind: 'prop',
    width: 1.9,
    height: 2.9,
    depth: 1.9,
    stackTopOffset: 0,
    canStackOn: false,
    solidCollider: true,
    swatchHex: '#7d8a96',
  },
  {
    id: 'flower_pot',
    label: 'Flower Pot',
    category: 'gardenWater',
    kind: 'prop',
    width: 0.62,
    height: 0.82,
    depth: 0.62,
    stackTopOffset: 0,
    canStackOn: false,
    solidCollider: false,
    swaysInWind: true,
    swatchHex: '#c86c4b',
  },
  {
    id: 'wooden_trellis',
    label: 'Wood Trellis',
    category: 'gardenWater',
    kind: 'prop',
    width: 2.0,
    height: 2.45,
    depth: 0.55,
    stackTopOffset: 0,
    canStackOn: false,
    solidCollider: true,
    swatchHex: '#876342',
  },
  {
    id: 'water_channel',
    label: 'Water Channel',
    category: 'gardenWater',
    kind: 'prop',
    width: 2.0,
    height: 0.48,
    depth: 0.92,
    stackTopOffset: 0.48,
    canStackOn: true,
    solidCollider: false,
    dragDraw: true,
    swatchHex: '#3ec7bc',
  },
  {
    id: 'waterfall_ledge',
    label: 'Waterfall',
    category: 'gardenWater',
    kind: 'prop',
    width: 2.2,
    height: 2.8,
    depth: 1.4,
    stackTopOffset: 2.5,
    canStackOn: false,
    solidCollider: true,
    swatchHex: '#38bdf8',
  },
  {
    id: 'wooden_dock',
    label: 'Wood Dock',
    category: 'gardenWater',
    kind: 'prop',
    width: 2.0,
    height: 0.42,
    depth: 2.6,
    stackTopOffset: 0.42,
    canStackOn: true,
    solidCollider: false,
    dragDraw: true,
    swatchHex: '#9c6e42',
  },
  {
    id: 'wooden_rowboat',
    label: 'Rowboat',
    category: 'gardenWater',
    kind: 'prop',
    width: 1.15,
    height: 0.62,
    depth: 2.45,
    stackTopOffset: 0.25,
    canStackOn: false,
    solidCollider: false,
    swatchHex: '#8d5935',
  },

  // --- 6. VILLAGE STORYTELLING PROPS ---
  {
    id: 'picket_fence',
    label: 'Picket Fence',
    category: 'villageProps',
    kind: 'prop',
    width: 2.0,
    height: 0.98,
    depth: 0.24,
    stackTopOffset: 0,
    canStackOn: false,
    solidCollider: true,
    dragDraw: true,
    swatchHex: '#e6decb',
  },
  {
    id: 'timber_fence',
    label: 'Timber Fence',
    category: 'villageProps',
    kind: 'prop',
    width: 2.0,
    height: 1.05,
    depth: 0.28,
    stackTopOffset: 0,
    canStackOn: false,
    solidCollider: true,
    dragDraw: true,
    swatchHex: '#8a5934',
  },
  {
    id: 'garden_hedge',
    label: 'Garden Hedge',
    category: 'villageProps',
    kind: 'prop',
    width: 2.0,
    height: 1.05,
    depth: 0.78,
    stackTopOffset: 1.05,
    canStackOn: false,
    solidCollider: true,
    dragDraw: true,
    swaysInWind: true,
    swatchHex: '#4f8f41',
  },
  {
    id: 'stone_path_tile',
    label: 'Stone Path',
    category: 'villageProps',
    kind: 'prop',
    width: 1.5,
    height: 0.08,
    depth: 1.5,
    stackTopOffset: 0.08,
    canStackOn: true,
    solidCollider: false,
    dragDraw: true,
    swatchHex: '#b2afa6',
  },
  {
    id: 'glowing_lantern',
    label: 'Lantern Post',
    category: 'villageProps',
    kind: 'prop',
    width: 0.56,
    height: 2.35,
    depth: 0.56,
    stackTopOffset: 0,
    canStackOn: false,
    solidCollider: true,
    emitsWarmLight: true,
    swatchHex: '#fbbf24',
  },
  {
    id: 'wooden_crate',
    label: 'Wooden Crate',
    category: 'villageProps',
    kind: 'prop',
    width: 0.92,
    height: 0.92,
    depth: 0.92,
    stackTopOffset: 0.92,
    canStackOn: true,
    solidCollider: true,
    swatchHex: '#b37f48',
  },
  {
    id: 'oak_barrel',
    label: 'Oak Barrel',
    category: 'villageProps',
    kind: 'prop',
    width: 0.82,
    height: 0.95,
    depth: 0.82,
    stackTopOffset: 0.95,
    canStackOn: true,
    solidCollider: true,
    swatchHex: '#7e4e2d',
  },
  {
    id: 'campfire',
    label: 'Campfire',
    category: 'villageProps',
    kind: 'prop',
    width: 1.35,
    height: 0.9,
    depth: 1.35,
    stackTopOffset: 0,
    canStackOn: false,
    solidCollider: false,
    isAnimatedFire: true,
    swatchHex: '#f59e0b',
  },
  {
    id: 'signpost',
    label: 'Signpost',
    category: 'villageProps',
    kind: 'prop',
    width: 1.15,
    height: 2.15,
    depth: 0.45,
    stackTopOffset: 0,
    canStackOn: false,
    solidCollider: true,
    swatchHex: '#9c6f44',
  },
];

const ASSET_MAP = new Map<string, ModularAssetDef>(MODULAR_ASSETS.map((a) => [a.id, a]));

export function getModularAssetDef(id: string): ModularAssetDef | undefined {
  return ASSET_MAP.get(id);
}

export function getAssetsByCategory(category: ModularCategoryId): ModularAssetDef[] {
  return MODULAR_ASSETS.filter((a) => a.category === category);
}

export function snapCoordinate(value: number, step: number): number {
  const safeStep = step > 0 ? step : 0.5;
  return Math.round(value / safeStep) * safeStep;
}

export function snapPlacementPoint(
  x: number,
  z: number,
  snapEnabled: boolean,
  gridStep: 0.5 | 1.0
): { x: number; z: number } {
  if (!snapEnabled) return { x, z };
  return {
    x: snapCoordinate(x, gridStep),
    z: snapCoordinate(z, gridStep),
  };
}

export function computeStackedElevation(
  hitY: number,
  supportBaseY: number | null,
  supportStackOffset: number | null,
  supportScale: number | null
): number {
  if (supportBaseY !== null && supportStackOffset !== null && supportScale !== null) {
    return supportBaseY + supportStackOffset * supportScale;
  }
  return hitY;
}

export const MIN_PROP_SCALE = 0.6;
export const MAX_PROP_SCALE = 1.6;

export function clampPropScale(scale: number): number {
  return Math.round(Math.max(MIN_PROP_SCALE, Math.min(MAX_PROP_SCALE, scale)) * 10) / 10;
}

export function stepPropRotation(currentRad: number, dir: -1 | 1, snapEnabled: boolean): number {
  const step = snapEnabled ? Math.PI / 2 : Math.PI / 4;
  return currentRad + dir * step;
}

export const MAX_WALL_OPENINGS = 6;

/**
 * Computes a validated, safely clamped wall cutout opening (window or door)
 * in a modular wall's local face coordinates (u in [-w/2, w/2], v in [0, h]).
 */
export function computeWallOpeningPlacement(
  wallDef: ModularAssetDef,
  carveDef: ModularAssetDef,
  localU: number,
  localV: number,
  existing: WallOpening[] = [],
  id = `op-${Date.now()}`
): { ok: true; opening: WallOpening } | { ok: false; reason: string } {
  if (!wallDef.canCarve) {
    return { ok: false, reason: 'This part cannot be carved.' };
  }
  if (!carveDef.carveKind || !carveDef.carveWidth || !carveDef.carveHeight) {
    return { ok: false, reason: 'Select a window cutout, arched window, or wooden door.' };
  }
  if (existing.length >= MAX_WALL_OPENINGS) {
    return { ok: false, reason: `Maximum ${MAX_WALL_OPENINGS} openings per wall.` };
  }

  const sideMargin = 0.16;
  const topMargin = 0.16;
  const bottomMargin = carveDef.carveKind === 'door' ? 0 : 0.24;

  const width = Math.min(carveDef.carveWidth, wallDef.width - sideMargin * 2);
  const height = Math.min(carveDef.carveHeight, wallDef.height - topMargin - bottomMargin);
  if (width <= 0.2 || height <= 0.2) {
    return { ok: false, reason: 'Wall is too small for this opening.' };
  }

  const halfW = width * 0.5;
  const halfWallW = wallDef.width * 0.5;
  const u = Math.max(-halfWallW + sideMargin + halfW, Math.min(halfWallW - sideMargin - halfW, localU));
  const v =
    carveDef.carveKind === 'door'
      ? 0
      : Math.max(bottomMargin, Math.min(wallDef.height - topMargin - height, localV - height * 0.5));

  // Prevent overlapping existing openings on the same wall
  const pad = 0.08;
  for (const op of existing) {
    const overlapX = Math.abs(u - op.u) < (width + op.width) * 0.5 + pad;
    const overlapY = v < op.v + op.height + pad && v + height > op.v - pad;
    if (overlapX && overlapY) {
      return { ok: false, reason: 'Opening overlaps an existing window or door.' };
    }
  }

  return {
    ok: true,
    opening: {
      id,
      kind: carveDef.carveKind,
      u: Math.round(u * 100) / 100,
      v: Math.round(v * 100) / 100,
      width: Math.round(width * 100) / 100,
      height: Math.round(height * 100) / 100,
      arch: Boolean(carveDef.carveArch),
      bare: carveDef.kind === 'carve',
    },
  };
}
