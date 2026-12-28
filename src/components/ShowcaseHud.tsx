import React, { useEffect, useRef, useState } from 'react';
import {
  BookmarkPlus,
  Camera,
  ChevronDown,
  ChevronUp,
  Compass,
  Copy,
  Download,
  Droplets,
  Eraser,
  Eye,
  EyeOff,
  Footprints,
  FolderOpen,
  Grid3x3,
  Hammer,
  Home,
  Menu,
  Minus,
  MousePointer2,
  Orbit,
  Pause,
  Pipette,
  Play,
  Plus,
  Redo2,
  RotateCcw,
  RotateCw,
  Save,
  Shovel,
  Shuffle,
  SlidersHorizontal,
  Smartphone,
  Sun,
  Trash2,
  Undo2,
  Upload,
  Volume2,
  VolumeX,
  Wrench,
} from 'lucide-react';
import {
  BuildCatalogChoice,
  CAMERA_PRESETS,
  CameraPresetId,
  DEFAULT_SHADER_SETTINGS,
  formatTimeOfDay,
  InteractionTool,
  LIGHTING_PRESETS,
  LightingMood,
  MOOD_DEFAULT_HOURS,
  NavigationMode,
  SEASON_PRESETS,
  SeasonId,
  ShaderDebugMode,
  ShaderSettings,
} from '../scene/lightingPresets';
import { SavedPrefab } from '../scene/builderHelpers';
import {
  getAssetsByCategory,
  MAX_PROP_SCALE,
  MIN_PROP_SCALE,
  MODULAR_CATEGORIES,
  ModularAssetId,
  ModularCategoryId,
} from '../scene/modularCatalog';
import { SculptBrushMode } from '../scene/terrainDeform';
import { IslandPreset } from '../scene/terrainMath';
import { SaveSlotSummary } from '../scene/villageStorage';

type DockTab = 'tools' | 'saves' | 'atmosphere' | 'shader' | 'camera';

interface ShowcaseHudProps {
  mood: LightingMood;
  season: SeasonId;
  timeOfDay: number | null;
  growthStage: number;
  growthPlaying: boolean;
  prefabs: SavedPrefab[];
  selectedPrefabId: string | null;
  selectedPropCount: number;
  cameraPreset: CameraPresetId;
  navigationMode: NavigationMode;
  tool: InteractionTool;
  sculptMode: SculptBrushMode;
  brushRadius: number;
  buildChoice: BuildCatalogChoice;
  islandPreset: IslandPreset;
  selectedCategory: ModularCategoryId;
  selectedAssetId: ModularAssetId;
  snapEnabled: boolean;
  gridStep: 0.5 | 1.0;
  propScale: number;
  buildRotationDeg: number;
  houseCount: number;
  bridgeCount: number;
  propCount: number;
  pondCount: number;
  springCount: number;
  flowingWaterActive: boolean;
  digVersion: number;
  canUndo: boolean;
  canRedo: boolean;
  hasUnsavedChanges: boolean;
  bridgeAnchorActive: boolean;
  savedSlots: SaveSlotSummary[];
  statusMessage: string | null;
  sunElevation: number;
  windStrength: number;
  audioEnabled: boolean;
  shader: ShaderSettings;
  collapsed: boolean;
  hideHud: boolean;
  showShortsFrame: boolean;
  showSafeZones: boolean;
  onMoodChange: (mood: LightingMood) => void;
  onSeasonChange: (season: SeasonId) => void;
  onTimeOfDayChange: (hour: number | null) => void;
  onGrowthStageChange: (stage: number) => void;
  onToggleGrowthPlay: () => void;
  onSelectPrefab: (id: string | null) => void;
  onDeletePrefab: (id: string) => void;
  onSavePrefab: (name: string) => boolean;
  onDuplicateSelection: () => void;
  onDeleteSelection: () => void;
  onRotateSelection: (dir: -1 | 1) => void;
  onScaleSelection: (delta: number) => void;
  onEyedropSelection: () => void;
  onClearSelection: () => void;
  onCameraPresetChange: (preset: CameraPresetId) => void;
  onNavigationModeChange: (mode: NavigationMode) => void;
  onToolChange: (tool: InteractionTool) => void;
  onSculptModeChange: (mode: SculptBrushMode) => void;
  onBrushRadiusChange: (radius: number) => void;
  onSelectCategory: (category: ModularCategoryId) => void;
  onSelectAsset: (assetId: ModularAssetId) => void;
  onToggleSnap: () => void;
  onGridStepChange: (step: 0.5 | 1.0) => void;
  onStepRotation: (dir: -1 | 1) => void;
  onScaleDelta: (delta: number) => void;
  onShuffleBuild: () => void;
  onCancelBridge: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onUnstuckWalker: () => void;
  onRandomizeVillage: () => void;
  onResetTerrain: () => void;
  onSaveVillage: (name: string) => void;
  onLoadVillage: (id: string) => void;
  onDeleteVillage: (id: string) => void;
  onExportVillage: (name: string) => void;
  onImportVillageText: (rawJson: string) => void;
  onSunElevationChange: (deg: number) => void;
  onWindStrengthChange: (val: number) => void;
  onAudioToggle: () => void;
  onShaderChange: (patch: Partial<ShaderSettings>) => void;
  onResetShader: () => void;
  onToggleCollapse: () => void;
  onOpenMenu: () => void;
  onToggleHideHud: () => void;
  onToggleShortsFrame: () => void;
  onToggleSafeZones: () => void;
}

const MOOD_LIST: Array<{ id: LightingMood; shortLabel: string }> = [
  { id: 'noon', shortLabel: 'Noon' },
  { id: 'golden', shortLabel: 'Golden' },
  { id: 'twilight', shortLabel: 'Twilight' },
  { id: 'storm', shortLabel: 'Storm' },
];

const SCULPT_MODES: Array<{ id: SculptBrushMode; label: string }> = [
  { id: 'dig', label: 'Dig' },
  { id: 'raise', label: 'Raise' },
  { id: 'smooth', label: 'Smooth' },
  { id: 'grass', label: 'Grass' },
  { id: 'path', label: 'Path' },
  { id: 'waterPour', label: 'Pour' },
  { id: 'waterSpring', label: 'Spring' },
  { id: 'waterFill', label: 'Fill Pond' },
  { id: 'waterDrain', label: 'Drain' },
];

const SHADER_PASSES: Array<{ id: ShaderDebugMode; label: string }> = [
  { id: 'final', label: 'Final' },
  { id: 'lighting', label: 'Lighting' },
  { id: 'cel', label: 'Cel Map' },
  { id: 'normals', label: 'Normals' },
];

const SEASON_LIST: Array<{ id: SeasonId; label: string; dotHex: string }> = [
  { id: 'spring', label: 'Sakura', dotHex: '#f5b8c9' },
  { id: 'summer', label: 'Summer', dotHex: '#92d65a' },
  { id: 'autumn', label: 'Autumn', dotHex: '#e89648' },
  { id: 'winter', label: 'Winter', dotHex: '#cfe4f5' },
];

export const ShowcaseHud: React.FC<ShowcaseHudProps> = ({
  mood,
  season,
  timeOfDay,
  growthStage,
  growthPlaying,
  prefabs,
  selectedPrefabId,
  selectedPropCount,
  cameraPreset,
  navigationMode,
  tool,
  sculptMode,
  brushRadius,
  buildChoice,
  islandPreset,
  selectedCategory,
  selectedAssetId,
  snapEnabled,
  gridStep,
  propScale,
  buildRotationDeg,
  houseCount,
  bridgeCount,
  propCount,
  pondCount,
  springCount,
  flowingWaterActive,
  digVersion,
  canUndo,
  canRedo,
  hasUnsavedChanges,
  bridgeAnchorActive,
  savedSlots,
  statusMessage,
  sunElevation,
  windStrength,
  audioEnabled,
  shader,
  collapsed,
  hideHud,
  showShortsFrame,
  showSafeZones,
  onMoodChange,
  onSeasonChange,
  onTimeOfDayChange,
  onGrowthStageChange,
  onToggleGrowthPlay,
  onSelectPrefab,
  onDeletePrefab,
  onSavePrefab,
  onDuplicateSelection,
  onDeleteSelection,
  onRotateSelection,
  onScaleSelection,
  onEyedropSelection,
  onClearSelection,
  onCameraPresetChange,
  onNavigationModeChange,
  onToolChange,
  onSculptModeChange,
  onBrushRadiusChange,
  onSelectCategory,
  onSelectAsset,
  onToggleSnap,
  onGridStepChange,
  onStepRotation,
  onScaleDelta,
  onShuffleBuild,
  onCancelBridge,
  onUndo,
  onRedo,
  onUnstuckWalker,
  onRandomizeVillage,
  onResetTerrain,
  onSaveVillage,
  onLoadVillage,
  onDeleteVillage,
  onExportVillage,
  onImportVillageText,
  onSunElevationChange,
  onWindStrengthChange,
  onAudioToggle,
  onShaderChange,
  onResetShader,
  onToggleCollapse,
  onOpenMenu,
  onToggleHideHud,
  onToggleShortsFrame,
  onToggleSafeZones,
}) => {
  const [activeTab, setActiveTab] = useState<DockTab>('tools');
  const [saveName, setSaveName] = useState<string>(
    islandPreset === 'flat-island' ? 'My Flat Island' : 'Hilltop Village'
  );
  const categoryAssets = getAssetsByCategory(selectedCategory);
  const activeAsset = categoryAssets.find((a) => a.id === selectedAssetId);
  const isFullStructureMode =
    selectedAssetId === 'full_tavern' ||
    selectedAssetId === 'full_windmill' ||
    selectedAssetId === 'full_cottage' ||
    selectedAssetId === 'full_bakery' ||
    selectedAssetId === 'full_lighthouse' ||
    selectedAssetId === 'full_bridge';
  const isBridgeSelected = selectedAssetId === 'full_bridge' || buildChoice === 'bridge';
  const [confirmLoadId, setConfirmLoadId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [prefabName, setPrefabName] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Focus the Tools strip automatically whenever the user picks Select / Sculpt / Build / Remove
  useEffect(() => {
    if (tool === 'select' || tool === 'sculpt' || tool === 'build' || tool === 'remove') {
      setActiveTab('tools');
    }
  }, [tool]);

  // Clear pending inline confirmations when unsaved state clears
  useEffect(() => {
    if (!hasUnsavedChanges) {
      setConfirmLoadId(null);
      setConfirmReset(false);
    }
  }, [hasUnsavedChanges]);

  const toolHint = (() => {
    if (tool === 'sculpt') {
      if (sculptMode === 'waterPour') {
        return 'Left-drag to pour live water that flows downhill into channels & pools';
      }
      if (sculptMode === 'waterSpring') {
        return 'Click hillside to place a continuous mountain spring feeding flowing streams';
      }
      if (sculptMode === 'waterFill') {
        return 'Click inside a dug pit to fill an enclosed pond';
      }
      if (sculptMode === 'waterDrain') {
        return 'Click a pond, stream, or spring to drain it dry';
      }
      return 'Left-drag to sculpt terrain · Right-drag to orbit';
    }
    if (tool === 'select') {
      return selectedPropCount > 0
        ? `${selectedPropCount} selected · Drag to move · D duplicate · I eyedrop · Del delete`
        : 'Click prop to select · Shift+click multi · Drag empty ground to box-select';
    }
    if (tool === 'build') {
      if (selectedPrefabId) {
        const pf = prefabs.find((p) => p.id === selectedPrefabId);
        return `Stamping prefab "${pf?.name ?? 'Prefab'}" · Click to place · Q/E rotate`;
      }
      if (isBridgeSelected) {
        return bridgeAnchorActive
          ? 'Click opposite bank (5–22m) to finish Stone Bridge · Right-click to cancel'
          : 'Click first bank to start an arched Stone Bridge';
      }
      if (isFullStructureMode) {
        return 'Click green ghost to place · Q/E rotate · R shuffle style';
      }
      if (selectedAssetId === 'carve_window') {
        return 'Click any plaster, stone, or brick wall to carve a window opening';
      }
      if (selectedAssetId === 'arched_window') {
        return 'Click a wall to carve & install an arched window, or place standalone';
      }
      if (selectedAssetId === 'wooden_door') {
        return 'Click a wall to carve & mount a hinged door, or place standalone';
      }
      if (activeAsset?.dragDraw) {
        return 'Click to place or drag to paint a continuous line · Q/E rotate · G snap';
      }
      return 'Click to place or stack · G snap grid · Q/E rotate · [ / ] scale';
    }
    if (tool === 'remove') {
      return 'Click any highlighted prop, building, or bridge to remove it';
    }
    return navigationMode === 'walk'
      ? 'WASD walk · Shift sprint · Drag orbit · Scroll zoom'
      : 'Drag to orbit · Scroll to zoom · Switch to 3rd POV to walk';
  })();

  const handleSavePrefabSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = onSavePrefab(prefabName.trim() || `Prefab ${prefabs.length + 1}`);
    if (ok) {
      setPrefabName('');
    }
  };

  const handleSelectTool = (nextTool: InteractionTool) => {
    onToolChange(nextTool);
    setActiveTab('tools');
  };

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveVillage(saveName);
  };

  const handleRequestLoad = (id: string) => {
    if (hasUnsavedChanges && confirmLoadId !== id) {
      setConfirmLoadId(id);
      return;
    }
    setConfirmLoadId(null);
    onLoadVillage(id);
  };

  const handleRequestReset = () => {
    if (hasUnsavedChanges && !confirmReset) {
      setConfirmReset(true);
      return;
    }
    setConfirmReset(false);
    onResetTerrain();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportVillageText(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  if (hideHud) {
    return (
      <div className="pointer-events-none fixed inset-0 z-[25] flex items-start justify-end p-4">
        <button
          type="button"
          onClick={onToggleHideHud}
          aria-label="Show UI"
          data-testid="restore-hud-btn"
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0b1120]/75 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 transition-colors hover:bg-[#0b1120]/95 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-300 whitespace-nowrap shrink-0"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Show UI (H)</span>
        </button>
      </div>
    );
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-[25] flex flex-col justify-between p-4 sm:p-5">
      {/* Top Bar: Editorial Wordmark (Left) + Studio Tools Strip (Right) */}
      <header className="flex items-start justify-between gap-3">
        <div className="pointer-events-auto min-w-0">
          <h1
            className="font-display text-xl font-semibold tracking-tight text-white sm:text-2xl"
            style={{
              textShadow: '0 2px 16px rgba(18, 12, 38, 0.92), 0 1px 3px rgba(18, 12, 38, 0.95)',
            }}
          >
            Kaze no Oka
          </h1>
          <p
            className="mt-0.5 truncate text-xs font-medium text-white"
            style={{
              textShadow: '0 2px 14px rgba(18, 12, 38, 0.95), 0 1px 3px rgba(18, 12, 38, 0.98)',
            }}
          >
            {islandPreset === 'flat-island' ? 'Flat Island' : 'Scenic Village'}
            <span aria-hidden="true" className="mx-1.5 text-white/70">
              ·
            </span>
            {SEASON_PRESETS[season].label}
            <span aria-hidden="true" className="mx-1.5 text-white/70">
              ·
            </span>
            {timeOfDay !== null ? formatTimeOfDay(timeOfDay) : LIGHTING_PRESETS[mood].label}
            <span aria-hidden="true" className="mx-1.5 text-white/70">
              ·
            </span>
            {navigationMode === 'walk' && tool !== 'explore'
              ? `3rd POV · ${toolHint}`
              : toolHint}
          </p>
        </div>

        {/* Top-Right Studio Actions: Menu, 9:16 Shorts Frame, Safe Zones, Hide HUD */}
        <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
          {showShortsFrame && (
            <button
              type="button"
              onClick={onToggleSafeZones}
              aria-pressed={showSafeZones}
              aria-label="Toggle Shorts Safe Zones"
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-300 ${
                showSafeZones
                  ? 'border-amber-300/45 bg-amber-400/20 text-amber-100'
                  : 'border-white/15 bg-[#0b1120]/85 text-slate-300 hover:bg-[#162036] hover:text-white'
              }`}
            >
              <span>Safe Zones</span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleShortsFrame}
            aria-pressed={showShortsFrame}
            aria-label="Toggle 9:16 Shorts Frame"
            data-testid="shorts-toggle-btn"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-300 ${
              showShortsFrame
                ? 'border-sky-300/50 bg-sky-400/20 text-sky-100'
                : 'border-white/15 bg-[#0b1120]/85 text-slate-200 hover:bg-[#162036] hover:text-white'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
            <span>9:16</span>
          </button>
          <button
            type="button"
            onClick={onToggleHideHud}
            aria-label="Hide HUD"
            title="Hide HUD (H)"
            data-testid="hide-hud-btn"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0b1120]/85 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-[#162036] hover:text-white focus-visible:outline-2 focus-visible:outline-sky-300 whitespace-nowrap shrink-0"
          >
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Hide UI</span>
          </button>
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open Main Menu"
            title="Main Menu (Esc)"
            data-testid="open-menu-btn"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0b1120]/85 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-[#162036] hover:text-white focus-visible:outline-2 focus-visible:outline-sky-300 whitespace-nowrap shrink-0"
          >
            <Menu className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Menu</span>
          </button>
        </div>
      </header>

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="flex flex-col items-center">
        {/* Quiet Non-Blocking Status Banner (Pond rejection, Save feedback, Unstuck) */}
        {statusMessage && (
          <div
            role="status"
            aria-live="polite"
            data-testid="status-toast"
            className="pointer-events-auto mb-1.5 rounded-lg border border-white/15 bg-[#121226]/95 px-3 py-1 text-xs font-medium text-sky-100 shadow-lg"
          >
            {statusMessage}
          </div>
        )}

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Show Controls' : 'Hide Controls'}
          className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#121226]/92 px-3 py-1 text-xs font-medium text-slate-200 shadow-md transition-colors hover:bg-[#1d1c3a] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 whitespace-nowrap shrink-0"
        >
          {collapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Show Controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hide Controls</span>
            </>
          )}
        </button>

        <section
          aria-label="Environment Controls"
          className={`pointer-events-auto w-full max-w-[min(1280px,96vw)] overflow-hidden rounded-2xl border border-white/14 bg-[#121226]/94 text-slate-100 shadow-2xl transition-all duration-200 ${
            collapsed
              ? 'pointer-events-none max-h-0 translate-y-4 border-transparent opacity-0'
              : 'max-h-[460px] translate-y-0 opacity-100'
          }`}
        >
          {/* Row 1: Lighting Moods + Primary Tools + Orbit/Walk + Section Tabs + Sound */}
          <div className="flex flex-wrap items-center justify-between gap-1 border-b border-white/10 px-2.5 py-2 xl:flex-nowrap sm:px-3">
            {/* Lighting Mood Segmented Control */}
            <div
              role="group"
              aria-label="Lighting Mood"
              className="flex items-center gap-0.5 rounded-xl bg-white/[0.06] p-1"
            >
              {MOOD_LIST.map((item) => {
                const isActive = mood === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onMoodChange(item.id)}
                    aria-pressed={isActive}
                    className={`rounded-lg px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-300 ${
                      isActive
                        ? 'bg-slate-100 text-slate-950 shadow-sm'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {item.shortLabel}
                  </button>
                );
              })}
            </div>

            {/* Interactive Tool Switcher: Explore / Select / Sculpt / Build / Remove */}
            <div
              role="group"
              aria-label="Interaction Tool"
              className="flex items-center gap-0.5 rounded-xl bg-white/[0.06] p-1"
            >
              <button
                type="button"
                aria-label="Explore Tool"
                aria-pressed={tool === 'explore'}
                onClick={() => handleSelectTool('explore')}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-300 ${
                  tool === 'explore'
                    ? 'bg-sky-400 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Explore</span>
              </button>
              <button
                type="button"
                aria-label="Select Tool"
                aria-pressed={tool === 'select'}
                onClick={() => handleSelectTool('select')}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-300 ${
                  tool === 'select'
                    ? 'bg-violet-400 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <MousePointer2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Select</span>
              </button>
              <button
                type="button"
                aria-label="Sculpt Tool"
                aria-pressed={tool === 'sculpt'}
                onClick={() => handleSelectTool('sculpt')}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-300 ${
                  tool === 'sculpt'
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Shovel className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sculpt</span>
              </button>
              <button
                type="button"
                aria-label="Build Tool"
                aria-pressed={tool === 'build'}
                onClick={() => handleSelectTool('build')}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-300 ${
                  tool === 'build'
                    ? 'bg-emerald-400 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Hammer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Build</span>
              </button>
              <button
                type="button"
                aria-label="Remove Tool"
                aria-pressed={tool === 'remove'}
                onClick={() => handleSelectTool('remove')}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-300 ${
                  tool === 'remove'
                    ? 'bg-rose-400 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Remove</span>
              </button>
            </div>

            {/* Right Controls: Orbit/Walk + Section Tabs + Audio */}
            <div className="flex items-center gap-1.5">
              <div
                role="group"
                aria-label="Navigation Mode"
                className="flex items-center gap-0.5 rounded-xl bg-white/[0.06] p-1"
              >
                <button
                  type="button"
                  aria-label="Orbit Mode"
                  aria-pressed={navigationMode === 'orbit'}
                  onClick={() => onNavigationModeChange('orbit')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    navigationMode === 'orbit'
                      ? 'bg-white/18 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Orbit className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden xl:inline">Orbit</span>
                </button>
                <button
                  type="button"
                  aria-label="3rd POV Mode"
                  aria-pressed={navigationMode === 'walk'}
                  onClick={() => onNavigationModeChange('walk')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    navigationMode === 'walk'
                      ? 'bg-emerald-400/25 text-emerald-200'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Footprints className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden xl:inline">3rd POV</span>
                </button>
              </div>

              <div
                role="tablist"
                aria-label="Control Sections"
                className="flex items-center gap-0.5 rounded-xl bg-white/[0.06] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-label="Tools"
                  aria-selected={activeTab === 'tools'}
                  onClick={() => setActiveTab('tools')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'tools'
                      ? 'bg-white/16 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden lg:inline">Tools</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-label="Saves"
                  aria-selected={activeTab === 'saves'}
                  onClick={() => setActiveTab('saves')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'saves'
                      ? 'bg-white/16 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden lg:inline">Saves</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-label="Atmosphere"
                  aria-selected={activeTab === 'atmosphere'}
                  onClick={() => setActiveTab('atmosphere')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'atmosphere'
                      ? 'bg-white/16 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden lg:inline">Sky</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-label="Shader"
                  aria-selected={activeTab === 'shader'}
                  onClick={() => setActiveTab('shader')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'shader'
                      ? 'bg-white/16 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden lg:inline">Shader</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-label="Views"
                  aria-selected={activeTab === 'camera'}
                  onClick={() => setActiveTab('camera')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'camera'
                      ? 'bg-white/16 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden lg:inline">Views</span>
                </button>
              </div>

              <button
                type="button"
                onClick={onAudioToggle}
                aria-pressed={audioEnabled}
                aria-label={audioEnabled ? 'Mute meadow wind' : 'Enable meadow wind'}
                title={audioEnabled ? 'Mute meadow wind' : 'Enable meadow wind'}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-sky-300 ${
                  audioEnabled
                    ? 'border-sky-300/40 bg-sky-400/20 text-sky-200'
                    : 'border-white/10 bg-white/[0.05] text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {audioEnabled ? (
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Row 2: Contextual Tool Options / Saves / Sky / Shader / Views */}
          <div className="px-3.5 py-2.5 sm:px-4">
            {activeTab === 'tools' && tool === 'select' && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono-tabular rounded-lg bg-violet-400/20 px-2 py-1 text-[11px] font-semibold text-violet-100 whitespace-nowrap shrink-0">
                    {selectedPropCount} selected
                  </span>
                  <button
                    type="button"
                    onClick={onDuplicateSelection}
                    disabled={selectedPropCount === 0}
                    aria-label="Duplicate selected props"
                    title="Duplicate (D)"
                    className="inline-flex items-center gap-1 rounded-xl border border-white/12 bg-white/[0.06] px-2 py-1 text-xs font-medium text-slate-200 hover:bg-white/14 disabled:opacity-40 whitespace-nowrap shrink-0"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Duplicate</span>
                  </button>
                  <button
                    type="button"
                    onClick={onEyedropSelection}
                    disabled={selectedPropCount === 0}
                    aria-label="Eyedrop selected prop"
                    title="Eyedrop (I)"
                    className="inline-flex items-center gap-1 rounded-xl border border-white/12 bg-white/[0.06] px-2 py-1 text-xs font-medium text-slate-200 hover:bg-white/14 disabled:opacity-40 whitespace-nowrap shrink-0"
                  >
                    <Pipette className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Eyedrop</span>
                  </button>
                  <div className="flex items-center gap-0.5 rounded-xl bg-white/[0.06] p-0.5">
                    <button
                      type="button"
                      onClick={() => onRotateSelection(-1)}
                      disabled={selectedPropCount === 0}
                      aria-label="Rotate selection left"
                      className="rounded-lg p-1 text-slate-200 hover:bg-white/12 disabled:opacity-35"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRotateSelection(1)}
                      disabled={selectedPropCount === 0}
                      aria-label="Rotate selection right"
                      className="rounded-lg p-1 text-slate-200 hover:bg-white/12 disabled:opacity-35"
                    >
                      <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="flex items-center gap-0.5 rounded-xl bg-white/[0.06] p-0.5">
                    <button
                      type="button"
                      onClick={() => onScaleSelection(-0.1)}
                      disabled={selectedPropCount === 0}
                      aria-label="Shrink selection"
                      className="rounded-lg p-1 text-slate-200 hover:bg-white/12 disabled:opacity-35"
                    >
                      <Minus className="h-3 w-3" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onScaleSelection(0.1)}
                      disabled={selectedPropCount === 0}
                      aria-label="Enlarge selection"
                      className="rounded-lg p-1 text-slate-200 hover:bg-white/12 disabled:opacity-35"
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={onDeleteSelection}
                    disabled={selectedPropCount === 0}
                    aria-label="Delete selected props"
                    title="Delete (Del)"
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-400/30 bg-rose-500/15 px-2 py-1 text-xs font-medium text-rose-100 hover:bg-rose-500/25 disabled:opacity-40 whitespace-nowrap shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                  {selectedPropCount > 0 && (
                    <button
                      type="button"
                      onClick={onClearSelection}
                      className="rounded-xl border border-white/10 px-2 py-1 text-xs text-slate-300 hover:text-white whitespace-nowrap shrink-0"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <form onSubmit={handleSavePrefabSubmit} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    aria-label="Prefab name"
                    maxLength={32}
                    value={prefabName}
                    onChange={(e) => setPrefabName(e.target.value)}
                    disabled={selectedPropCount === 0}
                    placeholder="Prefab name..."
                    className="w-32 rounded-lg border border-white/15 bg-white/[0.07] px-2 py-1 text-xs text-white placeholder:text-slate-400 focus:border-violet-300 focus:outline-none disabled:opacity-40"
                  />
                  <button
                    type="submit"
                    disabled={selectedPropCount === 0}
                    className="inline-flex items-center gap-1 rounded-xl bg-violet-400 px-2.5 py-1 text-xs font-semibold text-slate-950 hover:bg-violet-300 disabled:opacity-40 whitespace-nowrap shrink-0"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Save Prefab</span>
                  </button>
                  <button
                    type="button"
                    onClick={onUndo}
                    disabled={!canUndo}
                    aria-label="Undo"
                    className="inline-flex items-center rounded-xl border border-white/12 bg-white/[0.06] p-1.5 text-slate-200 hover:bg-white/14 disabled:opacity-40 shrink-0"
                  >
                    <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={onRedo}
                    disabled={!canRedo}
                    aria-label="Redo"
                    className="inline-flex items-center rounded-xl border border-white/12 bg-white/[0.06] p-1.5 text-slate-200 hover:bg-white/14 disabled:opacity-40 shrink-0"
                  >
                    <Redo2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </form>
              </div>
            )}

            {activeTab === 'tools' && tool === 'sculpt' && (
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div
                  role="group"
                  aria-label="Sculpt Brush Mode"
                  className="flex flex-wrap items-center gap-1 rounded-xl bg-white/[0.05] p-1"
                >
                  {SCULPT_MODES.map((m) => {
                    const isActive = sculptMode === m.id;
                    const isWater =
                      m.id === 'waterPour' ||
                      m.id === 'waterSpring' ||
                      m.id === 'waterFill' ||
                      m.id === 'waterDrain';
                    return (
                      <button
                        key={m.id}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => onSculptModeChange(m.id)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-300 ${
                          isActive
                            ? isWater
                              ? 'bg-sky-400 text-slate-950 font-semibold'
                              : 'bg-amber-400 text-slate-950 font-semibold'
                            : 'text-slate-300 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        {(m.id === 'waterPour' || m.id === 'waterSpring' || m.id === 'waterFill') && (
                          <Droplets className="h-3 w-3" aria-hidden="true" />
                        )}
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>

                <label className="flex items-center gap-2 text-xs text-slate-300 whitespace-nowrap shrink-0">
                  <span>Brush</span>
                  <input
                    type="range"
                    aria-label="Brush Size"
                    min={2}
                    max={9}
                    step={0.5}
                    value={brushRadius}
                    onChange={(e) => onBrushRadiusChange(Number(e.target.value))}
                    className="showcase-slider w-24"
                  />
                  <span className="font-mono-tabular text-slate-100 w-7">
                    {brushRadius.toFixed(1)}m
                  </span>
                </label>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onUndo}
                    disabled={!canUndo}
                    aria-label="Undo"
                    title="Undo (Ctrl+Z)"
                    className="inline-flex items-center gap-1 rounded-xl border border-white/12 bg-white/[0.06] px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:bg-white/14 disabled:opacity-40 whitespace-nowrap shrink-0"
                  >
                    <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Undo</span>
                  </button>
                  <button
                    type="button"
                    onClick={onRedo}
                    disabled={!canRedo}
                    aria-label="Redo"
                    title="Redo (Ctrl+Shift+Z)"
                    className="inline-flex items-center gap-1 rounded-xl border border-white/12 bg-white/[0.06] px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:bg-white/14 disabled:opacity-40 whitespace-nowrap shrink-0"
                  >
                    <Redo2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Redo</span>
                  </button>

                  {confirmReset ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={handleRequestReset}
                        className="rounded-xl bg-rose-500 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-400 whitespace-nowrap shrink-0"
                      >
                        Confirm Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="rounded-xl border border-white/14 px-2 py-1 text-xs text-slate-300 hover:text-white whitespace-nowrap shrink-0"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleRequestReset}
                      disabled={digVersion === 0 && pondCount === 0 && !flowingWaterActive && springCount === 0}
                      className="inline-flex items-center gap-1 rounded-xl border border-white/12 bg-white/[0.06] px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:bg-white/14 disabled:opacity-40 whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'tools' && tool === 'build' && (
              <div className="flex flex-col gap-2">
                {/* Category Tabs + Snap Grid / Rotation / Scale / Undo Strip */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div
                    role="tablist"
                    aria-label="Modular Asset Categories"
                    className="flex items-center gap-0.5 overflow-x-auto rounded-xl bg-white/[0.05] p-1"
                  >
                    {MODULAR_CATEGORIES.map((cat) => {
                      const isActive = selectedCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => onSelectCategory(cat.id)}
                          className={`rounded-lg px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-300 ${
                            isActive
                              ? 'bg-emerald-400 text-slate-950 font-semibold'
                              : 'text-slate-300 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {isBridgeSelected ? (
                      bridgeAnchorActive && (
                        <button
                          type="button"
                          onClick={onCancelBridge}
                          className="rounded-xl border border-rose-300/40 bg-rose-500/20 px-2.5 py-1 text-xs font-medium text-rose-100 hover:bg-rose-500/30 whitespace-nowrap shrink-0"
                        >
                          Cancel Bank A
                        </button>
                      )
                    ) : (
                      <>
                        {/* Snap Grid Toggle & Step */}
                        <div className="flex items-center gap-0.5 rounded-xl bg-white/[0.06] p-0.5">
                          <button
                            type="button"
                            onClick={onToggleSnap}
                            aria-pressed={snapEnabled}
                            title="Toggle Snap Grid (G)"
                            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                              snapEnabled
                                ? 'bg-sky-400/25 text-sky-100'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            <Grid3x3 className="h-3 w-3" aria-hidden="true" />
                            <span>Snap</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onGridStepChange(gridStep === 0.5 ? 1.0 : 0.5)}
                            disabled={!snapEnabled}
                            aria-label={`Grid step ${gridStep} meters`}
                            title="Switch grid step (0.5m / 1.0m)"
                            className="font-mono-tabular rounded-lg px-1.5 py-1 text-[11px] text-slate-200 hover:bg-white/10 disabled:opacity-35 whitespace-nowrap shrink-0"
                          >
                            {gridStep.toFixed(1)}m
                          </button>
                        </div>

                        {/* Rotation Controls */}
                        <div className="flex items-center gap-0.5 rounded-xl bg-white/[0.06] p-0.5">
                          <button
                            type="button"
                            onClick={() => onStepRotation(-1)}
                            aria-label="Rotate Left"
                            title="Rotate Left (Q)"
                            className="rounded-lg p-1 text-slate-200 hover:bg-white/12"
                          >
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="font-mono-tabular min-w-[34px] text-center text-[11px] text-slate-300">
                            {buildRotationDeg}°
                          </span>
                          <button
                            type="button"
                            onClick={() => onStepRotation(1)}
                            aria-label="Rotate Right"
                            title="Rotate Right (E)"
                            className="rounded-lg p-1 text-slate-200 hover:bg-white/12"
                          >
                            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        {/* Scale Controls for Modular Props */}
                        {!isFullStructureMode && (
                          <div className="flex items-center gap-0.5 rounded-xl bg-white/[0.06] p-0.5">
                            <button
                              type="button"
                              onClick={() => onScaleDelta(-0.1)}
                              disabled={propScale <= MIN_PROP_SCALE}
                              aria-label="Decrease scale"
                              title="Shrink ([)"
                              className="rounded-lg p-1 text-slate-200 hover:bg-white/12 disabled:opacity-35"
                            >
                              <Minus className="h-3 w-3" aria-hidden="true" />
                            </button>
                            <span className="font-mono-tabular min-w-[32px] text-center text-[11px] text-slate-300">
                              {propScale.toFixed(1)}x
                            </span>
                            <button
                              type="button"
                              onClick={() => onScaleDelta(0.1)}
                              disabled={propScale >= MAX_PROP_SCALE}
                              aria-label="Increase scale"
                              title="Enlarge (])"
                              className="rounded-lg p-1 text-slate-200 hover:bg-white/12 disabled:opacity-35"
                            >
                              <Plus className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </div>
                        )}

                        {isFullStructureMode && (
                          <button
                            type="button"
                            onClick={onShuffleBuild}
                            aria-label="Shuffle Building Style"
                            title="Shuffle Style (R)"
                            className="inline-flex items-center gap-1 rounded-xl border border-violet-300/35 bg-violet-400/20 px-2.5 py-1 text-xs font-medium text-violet-100 hover:bg-violet-400/30 whitespace-nowrap shrink-0"
                          >
                            <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Shuffle</span>
                          </button>
                        )}
                      </>
                    )}

                    <button
                      type="button"
                      onClick={onUndo}
                      disabled={!canUndo}
                      aria-label="Undo"
                      title="Undo (Ctrl+Z)"
                      className="inline-flex items-center rounded-xl border border-white/12 bg-white/[0.06] p-1.5 text-slate-200 hover:bg-white/14 disabled:opacity-40 shrink-0"
                    >
                      <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={onRedo}
                      disabled={!canRedo}
                      aria-label="Redo"
                      title="Redo (Ctrl+Shift+Z)"
                      className="inline-flex items-center rounded-xl border border-white/12 bg-white/[0.06] p-1.5 text-slate-200 hover:bg-white/14 disabled:opacity-40 shrink-0"
                    >
                      <Redo2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Horizontal Asset Palette Strip (or Saved Prefabs Library) */}
                {selectedCategory === 'prefabs' ? (
                  <div
                    role="group"
                    aria-label="Saved Prefabs"
                    className="flex items-center gap-1.5 overflow-x-auto pb-0.5"
                  >
                    {prefabs.length === 0 ? (
                      <span className="py-1 text-xs text-slate-400">
                        No saved prefabs yet. Switch to Select mode, drag a box around props, and
                        click Save Prefab.
                      </span>
                    ) : (
                      prefabs.map((pf) => {
                        const isActive = selectedPrefabId === pf.id;
                        return (
                          <div
                            key={pf.id}
                            className={`inline-flex items-center gap-1 rounded-xl border px-2 py-1 shrink-0 ${
                              isActive
                                ? 'border-violet-300/80 bg-violet-400/25 text-white'
                                : 'border-white/10 bg-white/[0.04] text-slate-200'
                            }`}
                          >
                            <button
                              type="button"
                              aria-pressed={isActive}
                              onClick={() => onSelectPrefab(isActive ? null : pf.id)}
                              className="inline-flex items-center gap-1.5 text-left whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-300"
                            >
                              <BookmarkPlus className="h-3.5 w-3.5 text-violet-200" aria-hidden="true" />
                              <span className="text-[11px] font-medium">{pf.name}</span>
                              <span className="font-mono-tabular text-[10px] text-slate-400">
                                ({pf.parts.length})
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeletePrefab(pf.id)}
                              aria-label={`Delete prefab ${pf.name}`}
                              className="ml-0.5 rounded p-0.5 text-slate-400 hover:text-rose-300"
                            >
                              <Trash2 className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </div>
                        );
                      })
                    )}
                    <span className="ml-auto pl-2 font-mono-tabular text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                      {prefabs.length} prefabs
                    </span>
                  </div>
                ) : (
                  <div
                    role="group"
                    aria-label={`${MODULAR_CATEGORIES.find((c) => c.id === selectedCategory)?.label ?? 'Modular'} Assets`}
                    className="flex items-center gap-1.5 overflow-x-auto pb-0.5"
                  >
                    {categoryAssets.map((asset) => {
                      const isSelected = !selectedPrefabId && selectedAssetId === asset.id;
                      return (
                        <button
                          key={asset.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => onSelectAsset(asset.id)}
                          className={`inline-flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-300 ${
                            isSelected
                              ? 'border-emerald-300/70 bg-emerald-400/20 text-white'
                              : 'border-white/10 bg-white/[0.04] text-slate-200 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="h-3 w-3 rounded-[4px] border border-white/25 shrink-0"
                            style={{ backgroundColor: asset.swatchHex }}
                          />
                          <span className="flex flex-col leading-tight">
                            <span className="text-[11px] font-medium">{asset.label}</span>
                            {asset.stageTag && (
                              <span className="text-[9px] text-slate-400">{asset.stageTag}</span>
                            )}
                          </span>
                        </button>
                      );
                    })}
                    {activeAsset?.dragDraw && (
                      <span className="ml-1 pl-2 border-l border-white/10 text-[10px] text-emerald-300/90 whitespace-nowrap shrink-0">
                        Drag line
                      </span>
                    )}
                    {activeAsset?.canStackOn && (
                      <span className="ml-1 pl-2 border-l border-white/10 text-[10px] text-slate-400 whitespace-nowrap shrink-0">
                        Stackable surface
                      </span>
                    )}
                    <span className="ml-auto pl-2 font-mono-tabular text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                      {propCount} props · {houseCount}b
                    </span>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'tools' && (tool === 'explore' || tool === 'remove') && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onRandomizeVillage}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-violet-300/35 bg-violet-400/20 px-3 py-1.5 text-xs font-semibold text-violet-100 transition-colors hover:bg-violet-400/30 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-300"
                  >
                    <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Randomize Houses</span>
                  </button>

                  <button
                    type="button"
                    onClick={onUndo}
                    disabled={!canUndo}
                    aria-label="Undo"
                    className="inline-flex items-center gap-1 rounded-xl border border-white/14 bg-white/[0.06] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/14 disabled:opacity-40 whitespace-nowrap shrink-0"
                  >
                    <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Undo</span>
                  </button>

                  <button
                    type="button"
                    onClick={onRedo}
                    disabled={!canRedo}
                    aria-label="Redo"
                    className="inline-flex items-center gap-1 rounded-xl border border-white/14 bg-white/[0.06] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/14 disabled:opacity-40 whitespace-nowrap shrink-0"
                  >
                    <Redo2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Redo</span>
                  </button>

                  {navigationMode === 'walk' && (
                    <button
                      type="button"
                      onClick={onUnstuckWalker}
                      className="inline-flex items-center gap-1 rounded-xl border border-emerald-300/35 bg-emerald-400/20 px-2.5 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-400/30 whitespace-nowrap shrink-0"
                    >
                      <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Unstuck (U)</span>
                    </button>
                  )}
                </div>

                <span className="font-mono-tabular text-[11px] text-slate-300 whitespace-nowrap">
                  {houseCount} buildings · {propCount} props · {bridgeCount} bridges · {pondCount}{' '}
                  ponds
                  {springCount > 0 ? ` · ${springCount} springs` : ''}
                  {hasUnsavedChanges ? ' · Unsaved' : ''}
                </span>
              </div>
            )}

            {activeTab === 'saves' && (
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <form onSubmit={handleSaveSubmit} className="flex flex-wrap items-center gap-1.5">
                    <input
                      type="text"
                      aria-label="Village save name"
                      maxLength={48}
                      value={saveName}
                      onChange={(e) => setSaveName(e.target.value)}
                      placeholder="Village name..."
                      className="w-44 rounded-lg border border-white/15 bg-white/[0.07] px-2.5 py-1 text-xs text-white placeholder:text-slate-400 focus:border-sky-300 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-300 whitespace-nowrap shrink-0"
                    >
                      <Save className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Save Village</span>
                    </button>
                  </form>

                  <div className="flex items-center gap-1.5">
                    {hasUnsavedChanges && (
                      <span className="text-[11px] font-medium text-amber-300 whitespace-nowrap">
                        Unsaved changes (manual save only)
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => onExportVillage(saveName)}
                      className="inline-flex items-center gap-1 rounded-xl border border-white/14 bg-white/[0.06] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/14 whitespace-nowrap shrink-0"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Export JSON</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1 rounded-xl border border-white/14 bg-white/[0.06] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/14 whitespace-nowrap shrink-0"
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Import JSON</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".json,application/json"
                      onChange={handleFileChange}
                      className="hidden"
                      aria-label="Import village JSON file"
                    />
                  </div>
                </div>

                {savedSlots.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    No saved villages yet. Sculpt ponds or build houses, then click Save Village to
                    store a manual snapshot.
                  </p>
                ) : (
                  <div className="flex max-h-28 flex-col gap-1 overflow-y-auto pr-1">
                    {savedSlots.map((slot) => (
                      <div
                        key={slot.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Home className="h-3.5 w-3.5 text-emerald-300 shrink-0" aria-hidden="true" />
                          <span className="truncate font-medium text-white">{slot.name}</span>
                          <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                            {slot.islandPreset === 'flat-island' ? 'Flat Island' : 'Village'} ·{' '}
                            {slot.structureCount}b {slot.propCount}p · {slot.pondCount} ponds ·{' '}
                            {slot.mood}
                          </span>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {confirmLoadId === slot.id ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleRequestLoad(slot.id)}
                                className="rounded-lg bg-amber-400 px-2 py-1 text-[11px] font-semibold text-slate-950 hover:bg-amber-300 whitespace-nowrap"
                              >
                                Discard & Load
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmLoadId(null)}
                                className="rounded-lg border border-white/14 px-2 py-1 text-[11px] text-slate-300 hover:text-white whitespace-nowrap"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleRequestLoad(slot.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-sky-300/35 bg-sky-400/15 px-2 py-1 text-[11px] font-medium text-sky-100 hover:bg-sky-400/25 whitespace-nowrap"
                            >
                              <FolderOpen className="h-3 w-3" aria-hidden="true" />
                              <span>Load</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onDeleteVillage(slot.id)}
                            aria-label={`Delete ${slot.name}`}
                            className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] p-1 text-slate-400 hover:border-rose-400/40 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'atmosphere' && (
              <div className="flex flex-col gap-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div
                    role="group"
                    aria-label="Season Palette"
                    className="flex items-center gap-1 rounded-xl bg-white/[0.06] p-1"
                  >
                    {SEASON_LIST.map((item) => {
                      const isActive = season === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() => onSeasonChange(item.id)}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-300 ${
                            isActive
                              ? 'bg-slate-100 text-slate-950 shadow-sm'
                              : 'text-slate-300 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 rounded-full border border-black/20 shrink-0"
                            style={{ backgroundColor: item.dotHex }}
                          />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onToggleGrowthPlay}
                      aria-pressed={growthPlaying}
                      aria-label={growthPlaying ? 'Pause growth timelapse' : 'Play growth timelapse'}
                      className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        growthPlaying
                          ? 'border-emerald-300/60 bg-emerald-400/25 text-emerald-100'
                          : 'border-white/12 bg-white/[0.06] text-slate-200 hover:bg-white/14'
                      }`}
                    >
                      {growthPlaying ? (
                        <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{growthPlaying ? 'Pause Growth' : 'Grow Timelapse'}</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <label className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs text-slate-300">
                      <span>Time of Day</span>
                      <span className="font-mono-tabular text-slate-100">
                        {formatTimeOfDay(timeOfDay ?? MOOD_DEFAULT_HOURS[mood])}
                      </span>
                    </div>
                    <input
                      type="range"
                      aria-label="Time of Day"
                      min={0}
                      max={24}
                      step={0.25}
                      value={timeOfDay ?? MOOD_DEFAULT_HOURS[mood]}
                      onChange={(e) => onTimeOfDayChange(Number(e.target.value))}
                      className="showcase-slider w-full"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs text-slate-300">
                      <span>Plant Growth</span>
                      <span className="font-mono-tabular text-slate-100">
                        {Math.round(growthStage * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      aria-label="Plant Growth Stage"
                      min={0}
                      max={1}
                      step={0.01}
                      value={growthStage}
                      onChange={(e) => onGrowthStageChange(Number(e.target.value))}
                      className="showcase-slider w-full"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs text-slate-300">
                      <span>Sun Elevation</span>
                      <span className="font-mono-tabular text-slate-100">
                        {Math.round(sunElevation)}°
                      </span>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={82}
                      step={1}
                      value={sunElevation}
                      onChange={(e) => onSunElevationChange(Number(e.target.value))}
                      className="showcase-slider w-full"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs text-slate-300">
                      <span>Meadow Wind</span>
                      <span className="font-mono-tabular text-slate-100">
                        {Math.round(windStrength * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={windStrength}
                      onChange={(e) => onWindStrengthChange(Number(e.target.value))}
                      className="showcase-slider w-full"
                    />
                  </label>
                </div>
              </div>
            )}

            {activeTab === 'shader' && (
              <div className="flex flex-col gap-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-slate-300">Render Pass</span>
                    <div
                      role="group"
                      aria-label="Shader Pass Inspector"
                      className="flex items-center gap-1 rounded-xl bg-white/[0.06] p-0.5"
                    >
                      {SHADER_PASSES.map((pass) => {
                        const isActive = shader.debugMode === pass.id;
                        return (
                          <button
                            key={pass.id}
                            type="button"
                            aria-pressed={isActive}
                            onClick={() => onShaderChange({ debugMode: pass.id })}
                            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-300 ${
                              isActive
                                ? 'bg-sky-400/25 text-sky-100'
                                : 'text-slate-300 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            {pass.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onResetShader}
                    aria-label="Reset shader settings"
                    title="Reset shader settings"
                    disabled={
                      shader.celBands === DEFAULT_SHADER_SETTINGS.celBands &&
                      shader.outlineStrength === DEFAULT_SHADER_SETTINGS.outlineStrength &&
                      shader.cloudShadowDepth === DEFAULT_SHADER_SETTINGS.cloudShadowDepth &&
                      shader.brushDetail === DEFAULT_SHADER_SETTINGS.brushDetail &&
                      shader.debugMode === DEFAULT_SHADER_SETTINGS.debugMode
                    }
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/12 bg-white/[0.05] px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:bg-white/12 disabled:opacity-40 whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 items-center gap-3 sm:grid-cols-4">
                  <label className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs text-slate-300">
                      <span>Cel Bands</span>
                      <span className="font-mono-tabular text-slate-100">{shader.celBands}</span>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={6}
                      step={1}
                      value={shader.celBands}
                      onChange={(e) => onShaderChange({ celBands: Number(e.target.value) })}
                      className="showcase-slider w-full"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs text-slate-300">
                      <span>Ink Outline</span>
                      <span className="font-mono-tabular text-slate-100">
                        {Math.round(shader.outlineStrength * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={shader.outlineStrength}
                      onChange={(e) => onShaderChange({ outlineStrength: Number(e.target.value) })}
                      className="showcase-slider w-full"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs text-slate-300">
                      <span>Cloud Shadows</span>
                      <span className="font-mono-tabular text-slate-100">
                        {Math.round(shader.cloudShadowDepth * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={shader.cloudShadowDepth}
                      onChange={(e) => onShaderChange({ cloudShadowDepth: Number(e.target.value) })}
                      className="showcase-slider w-full"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs text-slate-300">
                      <span>Brush Detail</span>
                      <span className="font-mono-tabular text-slate-100">
                        {Math.round(shader.brushDetail * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={shader.brushDetail}
                      onChange={(e) => onShaderChange({ brushDetail: Number(e.target.value) })}
                      className="showcase-slider w-full"
                    />
                  </label>
                </div>
              </div>
            )}

            {activeTab === 'camera' && (
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
                  {CAMERA_PRESETS.map((cam, idx) => {
                    const isActive = navigationMode === 'orbit' && cameraPreset === cam.id;
                    return (
                      <button
                        key={cam.id}
                        type="button"
                        onClick={() => onCameraPresetChange(cam.id)}
                        aria-pressed={isActive}
                        className={`rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-300 ${
                          isActive
                            ? 'border-sky-300/60 bg-sky-400/20 text-white'
                            : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <span className="mr-1 font-mono-tabular text-[11px] text-slate-400">
                          {idx + 1}
                        </span>
                        {cam.label}
                      </button>
                    );
                  })}
                </div>
                <span className="hidden text-[11px] text-slate-400 lg:inline whitespace-nowrap shrink-0">
                  F 3rd POV · G snap · H hide UI · Z/V/X/C tools · D dup · I drop
                </span>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
