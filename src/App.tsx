import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BuildCatalogChoice,
  CAMERA_PRESETS,
  CameraPresetId,
  DEFAULT_SHADER_SETTINGS,
  InteractionTool,
  interpolateTimeOfDayPreset,
  LIGHTING_PRESETS,
  LightingMood,
  NavigationMode,
  SeasonId,
  ShaderSettings,
} from './scene/lightingPresets';
import {
  clampPropScale,
  getModularAssetDef,
  ModularAssetId,
  ModularCategoryId,
} from './scene/modularCatalog';
import { SavedPrefab } from './scene/builderHelpers';
import { deletePrefab, listSavedPrefabs, savePrefab } from './scene/prefabStorage';
import { SculptBrushMode } from './scene/terrainDeform';
import { ShowcaseEngine, WorldStatsSnapshot } from './scene/ShowcaseEngine';
import {
  deleteVillageSlot,
  listSavedVillages,
  loadVillageSlot,
  SaveSlotSummary,
  saveVillageSlot,
  validateImportedSnapshot,
} from './scene/villageStorage';
import { MainMenuOverlay } from './components/MainMenuOverlay';
import { ShortsFrameOverlay } from './components/ShortsFrameOverlay';
import { ShowcaseHud } from './components/ShowcaseHud';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ShowcaseEngine | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [menuOpen, setMenuOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return !new URLSearchParams(window.location.search).has('autostart');
  });
  const [hasEnteredWorld, setHasEnteredWorld] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return new URLSearchParams(window.location.search).has('autostart');
  });
  const [mood, setMood] = useState<LightingMood>('noon');
  const [season, setSeason] = useState<SeasonId>('summer');
  const [timeOfDay, setTimeOfDay] = useState<number | null>(null);
  const [growthStage, setGrowthStage] = useState<number>(1.0);
  const [growthPlaying, setGrowthPlaying] = useState<boolean>(false);
  const [prefabs, setPrefabs] = useState<SavedPrefab[]>(() => listSavedPrefabs());
  const [selectedPrefabId, setSelectedPrefabId] = useState<string | null>(null);
  const [selectedPropIds, setSelectedPropIds] = useState<string[]>([]);
  const [marqueeRect, setMarqueeRect] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('overlook');
  const [navigationMode, setNavigationMode] = useState<NavigationMode>('walk');
  const [tool, setTool] = useState<InteractionTool>('explore');
  const [sculptMode, setSculptMode] = useState<SculptBrushMode>('dig');
  const [brushRadius, setBrushRadius] = useState<number>(4.0);
  const [buildChoice, setBuildChoice] = useState<BuildCatalogChoice>('random');
  const [selectedCategory, setSelectedCategory] = useState<ModularCategoryId>('materials');
  const [selectedAssetId, setSelectedAssetId] = useState<ModularAssetId>('clay_brick');
  const [snapEnabled, setSnapEnabled] = useState<boolean>(true);
  const [gridStep, setGridStep] = useState<0.5 | 1.0>(0.5);
  const [propScale, setPropScale] = useState<number>(1.0);
  const [sunElevation, setSunElevation] = useState<number>(LIGHTING_PRESETS.noon.sunElevationDeg);
  const [windStrength, setWindStrength] = useState<number>(LIGHTING_PRESETS.noon.defaultWind);
  const [audioEnabled, setAudioEnabled] = useState<boolean>(false);
  const [worldStats, setWorldStats] = useState<WorldStatsSnapshot>({
    islandPreset: 'village',
    villageSeed: 1042,
    houseCount: 4,
    bridgeCount: 0,
    propCount: 0,
    pondCount: 0,
    springCount: 0,
    flowingWaterActive: false,
    digVersion: 0,
    canUndo: false,
    canRedo: false,
    hasUnsavedChanges: false,
    bridgeAnchorActive: false,
    buildRotationDeg: 0,
  });
  const [savedSlots, setSavedSlots] = useState<SaveSlotSummary[]>(() => listSavedVillages());
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [shader, setShader] = useState<ShaderSettings>(DEFAULT_SHADER_SETTINGS);
  const [hudCollapsed, setHudCollapsed] = useState<boolean>(false);
  const [hideHud, setHideHud] = useState<boolean>(false);
  const [showShortsFrame, setShowShortsFrame] = useState<boolean>(false);
  const [showSafeZones, setShowSafeZones] = useState<boolean>(true);
  const [contextLost, setContextLost] = useState<boolean>(false);

  const showStatus = useCallback((msg: string) => {
    setStatusMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setStatusMessage(null);
      toastTimerRef.current = null;
    }, 3800);
  }, []);

  // Mount Three.js WebGLRenderer and Scene exactly ONCE
  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const startWithMenu =
      typeof window !== 'undefined' && !new URLSearchParams(window.location.search).has('autostart');
    const engine = new ShowcaseEngine(
      mountEl,
      {
        mood: 'noon',
        season: 'summer',
        timeOfDay: null,
        growthStage: 1.0,
        cameraPreset: 'overlook',
        navigationMode: 'walk',
        tool: 'explore',
        sculptMode: 'dig',
        brushRadius: 4.0,
        buildChoice: 'random',
        selectedAssetId: 'clay_brick',
        selectedPrefabId: null,
        snapEnabled: true,
        gridStep: 0.5,
        propScale: 1.0,
        menuOpen: startWithMenu,
        sunElevation: LIGHTING_PRESETS.noon.sunElevationDeg,
        windStrength: LIGHTING_PRESETS.noon.defaultWind,
        audioEnabled: false,
        shader: DEFAULT_SHADER_SETTINGS,
      },
      {
        onWebGLContextLost: (lost) => setContextLost(lost),
        onWorldStatsChange: (stats) => setWorldStats(stats),
        onStatusMessage: (msg) => showStatus(msg),
        onSelectionChange: (ids) => setSelectedPropIds(ids),
        onMarqueeChange: (rect) => setMarqueeRect(rect),
        onEyedropAsset: (assetId, scale) => {
          setSelectedAssetId(assetId);
          setSelectedPrefabId(null);
          setPropScale(clampPropScale(scale));
          const def = getModularAssetDef(assetId);
          if (def && def.category !== 'prefabs') {
            setSelectedCategory(def.category);
          }
          setTool('build');
        },
      }
    );
    engine.setPrefabs(listSavedPrefabs());
    engineRef.current = engine;

    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      engine.dispose();
      engineRef.current = null;
    };
  }, [showStatus]);

  // Sync saved prefabs list to the running engine
  useEffect(() => {
    engineRef.current?.setPrefabs(prefabs);
  }, [prefabs]);

  // Animate sprout-to-bloom growth timelapse when enabled
  useEffect(() => {
    if (!growthPlaying) return;
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      setGrowthStage((prev) => {
        const next = prev + dt * 0.22;
        if (next >= 1.0) {
          setGrowthPlaying(false);
          return 1.0;
        }
        return next;
      });
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [growthPlaying]);

  // Push reactive UI controls to the running engine without tearing down WebGL
  useEffect(() => {
    engineRef.current?.updateState({
      mood,
      season,
      timeOfDay,
      growthStage,
      cameraPreset,
      navigationMode,
      tool,
      sculptMode,
      brushRadius,
      buildChoice,
      selectedAssetId,
      selectedPrefabId,
      snapEnabled,
      gridStep,
      propScale,
      menuOpen,
      sunElevation,
      windStrength,
      audioEnabled,
      shader,
    });
  }, [
    mood,
    season,
    timeOfDay,
    growthStage,
    cameraPreset,
    navigationMode,
    tool,
    sculptMode,
    brushRadius,
    buildChoice,
    selectedAssetId,
    selectedPrefabId,
    snapEnabled,
    gridStep,
    propScale,
    menuOpen,
    sunElevation,
    windStrength,
    audioEnabled,
    shader,
  ]);

  // Warn on browser page close when manual unsaved edits exist (zero auto-save)
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!worldStats.hasUnsavedChanges) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [worldStats.hasUnsavedChanges]);

  const handleMoodChange = useCallback((nextMood: LightingMood) => {
    const preset = LIGHTING_PRESETS[nextMood];
    setMood(nextMood);
    setTimeOfDay(null);
    setSunElevation(preset.sunElevationDeg);
    setWindStrength(preset.defaultWind);
    setShader((prev) => ({ ...prev, cloudShadowDepth: preset.defaultCloudShadow }));
  }, []);

  const handleTimeOfDayChange = useCallback((hour: number | null) => {
    setTimeOfDay(hour);
    if (hour !== null) {
      const preset = interpolateTimeOfDayPreset(hour);
      setSunElevation(Math.round(preset.sunElevationDeg));
    }
  }, []);

  const handleToggleGrowthPlay = useCallback(() => {
    setGrowthPlaying((prev) => {
      if (!prev) {
        setGrowthStage((curr) => (curr >= 0.99 ? 0.0 : curr));
      }
      return !prev;
    });
  }, []);

  const handleCameraPresetChange = useCallback((nextPreset: CameraPresetId) => {
    setNavigationMode('orbit');
    setCameraPreset(nextPreset);
  }, []);

  const handleRandomizeVillage = useCallback(() => {
    engineRef.current?.randomizeVillage();
  }, []);

  const handleResetTerrain = useCallback(() => {
    engineRef.current?.resetTerrain();
  }, []);

  const handleUndo = useCallback(() => {
    engineRef.current?.undo();
  }, []);

  const handleRedo = useCallback(() => {
    engineRef.current?.redo();
  }, []);

  const handleSelectCategory = useCallback((category: ModularCategoryId) => {
    setSelectedCategory(category);
    if (category !== 'prefabs') {
      setSelectedPrefabId(null);
    }
  }, []);

  const handleSelectAsset = useCallback((assetId: ModularAssetId) => {
    setSelectedAssetId(assetId);
    setSelectedPrefabId(null);
    const def = getModularAssetDef(assetId);
    if (def && def.kind !== 'prop' && def.structureChoice) {
      setBuildChoice(def.structureChoice);
    }
  }, []);

  const handleSelectPrefab = useCallback((id: string | null) => {
    setSelectedPrefabId(id);
    if (id) {
      setTool('build');
      setSelectedCategory('prefabs');
    }
  }, []);

  const handleSavePrefab = useCallback(
    (name: string): boolean => {
      const engine = engineRef.current;
      if (!engine) return false;
      const created = engine.saveSelectionAsPrefab(name);
      if (!created) return false;
      const res = savePrefab(created);
      if (!res.ok) {
        showStatus(res.error);
        return false;
      }
      setPrefabs(res.prefabs);
      showStatus(`Saved prefab "${created.name}" (${created.parts.length} parts).`);
      return true;
    },
    [showStatus]
  );

  const handleDeletePrefab = useCallback(
    (id: string) => {
      const next = deletePrefab(id);
      setPrefabs(next);
      setSelectedPrefabId((curr) => (curr === id ? null : curr));
      showStatus('Deleted saved prefab.');
    },
    [showStatus]
  );

  const handleDuplicateSelection = useCallback(() => {
    engineRef.current?.duplicateSelection();
  }, []);

  const handleDeleteSelection = useCallback(() => {
    engineRef.current?.deleteSelection();
  }, []);

  const handleRotateSelection = useCallback((dir: -1 | 1) => {
    engineRef.current?.rotateSelection(dir);
  }, []);

  const handleScaleSelection = useCallback((delta: number) => {
    engineRef.current?.scaleSelection(delta);
  }, []);

  const handleEyedropSelection = useCallback(() => {
    engineRef.current?.eyedropSelection();
  }, []);

  const handleClearSelection = useCallback(() => {
    engineRef.current?.clearSelection();
  }, []);

  const handleStepRotation = useCallback((dir: -1 | 1) => {
    engineRef.current?.stepBuildRotation(dir);
  }, []);

  const handleScaleDelta = useCallback((delta: number) => {
    setPropScale((prev) => clampPropScale(prev + delta));
  }, []);

  const handleShuffleBuild = useCallback(() => {
    engineRef.current?.shuffleBuildPreview();
  }, []);

  const handleCancelBridge = useCallback(() => {
    engineRef.current?.cancelBridgeStart();
  }, []);

  const handleUnstuckWalker = useCallback(() => {
    engineRef.current?.unstuckWalker();
  }, []);

  const handleNewFlatIsland = useCallback(() => {
    engineRef.current?.loadBlankFlatIsland();
    setTool('build');
    setNavigationMode('orbit');
    setCameraPreset('overlook');
    setHasEnteredWorld(true);
    setMenuOpen(false);
    setHideHud(false);
  }, []);

  const handleLoadScenicVillage = useCallback(() => {
    engineRef.current?.loadScenicVillage();
    setTool('explore');
    setNavigationMode('walk');
    setHasEnteredWorld(true);
    setMenuOpen(false);
    setHideHud(false);
  }, []);

  const handleContinueWorld = useCallback(() => {
    setHasEnteredWorld(true);
    setMenuOpen(false);
  }, []);

  const handleSaveVillage = useCallback(
    (name: string) => {
      const engine = engineRef.current;
      if (!engine) return;
      const snap = engine.createSnapshot(name);
      const res = saveVillageSlot(snap);
      if (!res.ok) {
        showStatus(res.error ?? 'Failed to save village.');
        return;
      }
      setSavedSlots(listSavedVillages());
      showStatus(`Saved "${snap.name}" to browser storage.`);
    },
    [showStatus]
  );

  const handleLoadVillage = useCallback(
    (id: string) => {
      const engine = engineRef.current;
      if (!engine) return;
      const snap = loadVillageSlot(id);
      if (!snap) {
        showStatus('Saved village slot not found.');
        return;
      }
      const ok = engine.loadSnapshot(snap);
      if (ok) {
        handleMoodChange(snap.mood);
        setHasEnteredWorld(true);
        setMenuOpen(false);
      }
    },
    [handleMoodChange, showStatus]
  );

  const handleDeleteVillage = useCallback(
    (id: string) => {
      const res = deleteVillageSlot(id);
      if (!res.ok) {
        showStatus(res.error ?? 'Failed to delete saved village.');
        return;
      }
      setSavedSlots(listSavedVillages());
      showStatus('Deleted saved village slot.');
    },
    [showStatus]
  );

  const handleExportVillage = useCallback(
    (name: string) => {
      const engine = engineRef.current;
      if (!engine) return;
      const snap = engine.createSnapshot(name);
      const blob = new Blob([JSON.stringify(snap, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const safeName = snap.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'kaze-no-oka';
      a.href = url;
      a.download = `${safeName}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showStatus(`Exported "${snap.name}.json".`);
    },
    [showStatus]
  );

  const handleImportVillageText = useCallback(
    (rawJson: string) => {
      const engine = engineRef.current;
      if (!engine) return;
      const validated = validateImportedSnapshot(rawJson);
      if (!validated.ok || !validated.snapshot) {
        showStatus(validated.error ?? 'Invalid village JSON file.');
        return;
      }
      const ok = engine.loadSnapshot(validated.snapshot);
      if (ok) {
        handleMoodChange(validated.snapshot.mood);
      }
    },
    [handleMoodChange, showStatus]
  );

  const handleShaderChange = useCallback((patch: Partial<ShaderSettings>) => {
    setShader((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleResetShader = useCallback(() => {
    setShader(DEFAULT_SHADER_SETTINGS);
  }, []);

  // Keyboard shortcuts: Ctrl/Cmd+Z undo, Ctrl/Cmd+Shift+Z redo, Esc menu, H hide UI, G snap, [ / ] scale, Q/E rotate, Z/X/C/V tools, R shuffle/randomize, U unstuck, F walk, 1-5 views
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (e.key === 'Escape') {
        if (hasEnteredWorld) {
          setMenuOpen((prev) => !prev);
        }
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) engineRef.current?.redo();
        else engineRef.current?.undo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        engineRef.current?.redo();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (menuOpen) return;

      if (e.key === 'h' || e.key === 'H') {
        setHideHud((prev) => !prev);
      } else if (e.key === 'g' || e.key === 'G') {
        setSnapEnabled((prev) => !prev);
      } else if (e.key === '[') {
        setPropScale((prev) => clampPropScale(prev - 0.1));
      } else if (e.key === ']') {
        setPropScale((prev) => clampPropScale(prev + 0.1));
      } else if (e.key === 'f' || e.key === 'F') {
        setNavigationMode((prev) => (prev === 'walk' ? 'orbit' : 'walk'));
      } else if (e.key === 'u' || e.key === 'U') {
        engineRef.current?.unstuckWalker();
      } else if (e.key === 'z' || e.key === 'Z') {
        setTool('explore');
      } else if (e.key === 'v' || e.key === 'V') {
        setTool('select');
      } else if (e.key === 'x' || e.key === 'X') {
        setTool('sculpt');
      } else if (e.key === 'c' || e.key === 'C' || e.key === 'b' || e.key === 'B') {
        setTool('build');
      } else if (tool === 'select' && (e.key === 'Backspace' || e.key === 'Delete')) {
        e.preventDefault();
        engineRef.current?.deleteSelection();
      } else if (tool === 'select' && (e.key === 'd' || e.key === 'D')) {
        engineRef.current?.duplicateSelection();
      } else if (tool === 'select' && (e.key === 'i' || e.key === 'I')) {
        engineRef.current?.eyedropSelection();
      } else if (tool === 'select' && e.key === 'ArrowLeft') {
        e.preventDefault();
        engineRef.current?.nudgeSelection(-gridStep, 0);
      } else if (tool === 'select' && e.key === 'ArrowRight') {
        e.preventDefault();
        engineRef.current?.nudgeSelection(gridStep, 0);
      } else if (tool === 'select' && e.key === 'ArrowUp') {
        e.preventDefault();
        engineRef.current?.nudgeSelection(0, -gridStep);
      } else if (tool === 'select' && e.key === 'ArrowDown') {
        e.preventDefault();
        engineRef.current?.nudgeSelection(0, gridStep);
      } else if (e.key === 'q' || e.key === 'Q') {
        if (tool === 'build') engineRef.current?.stepBuildRotation(-1);
        else if (tool === 'select') engineRef.current?.rotateSelection(-1);
      } else if (e.key === 'e' || e.key === 'E') {
        if (tool === 'build') engineRef.current?.stepBuildRotation(1);
        else if (tool === 'select') engineRef.current?.rotateSelection(1);
      } else if (e.key === 'r' || e.key === 'R') {
        if (tool === 'build') {
          engineRef.current?.shuffleBuildPreview();
        } else {
          engineRef.current?.randomizeVillage();
        }
      } else if (e.key >= '1' && e.key <= '5') {
        const idx = Number(e.key) - 1;
        const preset = CAMERA_PRESETS[idx];
        if (preset) {
          setNavigationMode('orbit');
          setCameraPreset(preset.id);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tool, navigationMode, menuOpen, hasEnteredWorld, gridStep]);

  return (
    <main
      className="relative h-screen w-screen overflow-hidden bg-[#0e1824]"
      data-menu-open={menuOpen ? 'true' : 'false'}
      data-island-preset={worldStats.islandPreset}
      data-mood={mood}
      data-season={season}
      data-time-of-day={timeOfDay !== null ? timeOfDay.toFixed(2) : ''}
      data-growth={growthStage.toFixed(2)}
      data-selected-count={selectedPropIds.length}
      data-prefab-count={prefabs.length}
      data-camera={cameraPreset}
      data-nav={navigationMode}
      data-tool={tool}
      data-sculpt-mode={sculptMode}
      data-build-choice={buildChoice}
      data-selected-asset={selectedAssetId}
      data-snap-enabled={snapEnabled ? 'true' : 'false'}
      data-grid-step={gridStep}
      data-prop-scale={propScale.toFixed(1)}
      data-shorts-frame={showShortsFrame ? 'true' : 'false'}
      data-hide-hud={hideHud ? 'true' : 'false'}
      data-village-seed={worldStats.villageSeed}
      data-house-count={worldStats.houseCount}
      data-bridge-count={worldStats.bridgeCount}
      data-prop-count={worldStats.propCount}
      data-pond-count={worldStats.pondCount}
      data-spring-count={worldStats.springCount}
      data-flowing-water={worldStats.flowingWaterActive ? 'true' : 'false'}
      data-sun-elevation={Math.round(sunElevation)}
      data-dig-version={worldStats.digVersion}
      data-can-undo={worldStats.canUndo ? 'true' : 'false'}
      data-can-redo={worldStats.canRedo ? 'true' : 'false'}
      data-unsaved={worldStats.hasUnsavedChanges ? 'true' : 'false'}
      data-save-count={savedSlots.length}
      data-shader-pass={shader.debugMode}
      data-hud-collapsed={hudCollapsed ? 'true' : 'false'}
    >
      {/* Isolated Empty WebGL Mount Container */}
      <div
        ref={canvasMountRef}
        data-testid="webgl-viewport"
        className="absolute inset-0 h-full w-full"
      />

      {/* Marquee Box-Select Overlay */}
      {marqueeRect && !menuOpen && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-[20] rounded border border-sky-300/90 bg-sky-400/15"
          style={{
            left: marqueeRect.left,
            top: marqueeRect.top,
            width: marqueeRect.width,
            height: marqueeRect.height,
          }}
        />
      )}

      {/* YouTube Shorts 9:16 Vertical Framing Overlay */}
      {showShortsFrame && !menuOpen && <ShortsFrameOverlay showSafeZones={showSafeZones} />}

      {/* Graceful WebGL Context Loss Fallback */}
      {contextLost && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#0e1824]/95 p-6 text-center">
          <div className="max-w-sm rounded-2xl border border-white/15 bg-[#142235] p-6">
            <h2 className="font-display text-lg font-semibold text-white">
              Graphics context paused
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              WebGL rendering was interrupted by the browser. Reload the page to restore the 3D
              environment showcase.
            </p>
          </div>
        </div>
      )}

      {/* Main Menu Overlay over Live 3D World */}
      {menuOpen && (
        <MainMenuOverlay
          hasEnteredWorld={hasEnteredWorld}
          islandPreset={worldStats.islandPreset}
          hasUnsavedChanges={worldStats.hasUnsavedChanges}
          houseCount={worldStats.houseCount}
          propCount={worldStats.propCount}
          savedSlots={savedSlots}
          onContinue={handleContinueWorld}
          onStartFlatIsland={handleNewFlatIsland}
          onStartVillage={handleLoadScenicVillage}
          onLoadSlot={handleLoadVillage}
          onDeleteSlot={handleDeleteVillage}
        />
      )}

      {/* Ergonomic Collapsible Studio HUD (hidden while Main Menu is open) */}
      {!menuOpen && (
        <ShowcaseHud
          mood={mood}
          season={season}
          timeOfDay={timeOfDay}
          growthStage={growthStage}
          growthPlaying={growthPlaying}
          prefabs={prefabs}
          selectedPrefabId={selectedPrefabId}
          selectedPropCount={selectedPropIds.length}
          cameraPreset={cameraPreset}
          navigationMode={navigationMode}
          tool={tool}
          sculptMode={sculptMode}
          brushRadius={brushRadius}
          buildChoice={buildChoice}
          islandPreset={worldStats.islandPreset}
          selectedCategory={selectedCategory}
          selectedAssetId={selectedAssetId}
          snapEnabled={snapEnabled}
          gridStep={gridStep}
          propScale={propScale}
          buildRotationDeg={worldStats.buildRotationDeg}
          houseCount={worldStats.houseCount}
          bridgeCount={worldStats.bridgeCount}
          propCount={worldStats.propCount}
          pondCount={worldStats.pondCount}
          springCount={worldStats.springCount}
          flowingWaterActive={worldStats.flowingWaterActive}
          digVersion={worldStats.digVersion}
          canUndo={worldStats.canUndo}
          canRedo={worldStats.canRedo}
          hasUnsavedChanges={worldStats.hasUnsavedChanges}
          bridgeAnchorActive={worldStats.bridgeAnchorActive}
          savedSlots={savedSlots}
          statusMessage={statusMessage}
          sunElevation={sunElevation}
          windStrength={windStrength}
          audioEnabled={audioEnabled}
          shader={shader}
          collapsed={hudCollapsed}
          hideHud={hideHud}
          showShortsFrame={showShortsFrame}
          showSafeZones={showSafeZones}
          onMoodChange={handleMoodChange}
          onSeasonChange={setSeason}
          onTimeOfDayChange={handleTimeOfDayChange}
          onGrowthStageChange={setGrowthStage}
          onToggleGrowthPlay={handleToggleGrowthPlay}
          onSelectPrefab={handleSelectPrefab}
          onDeletePrefab={handleDeletePrefab}
          onSavePrefab={handleSavePrefab}
          onDuplicateSelection={handleDuplicateSelection}
          onDeleteSelection={handleDeleteSelection}
          onRotateSelection={handleRotateSelection}
          onScaleSelection={handleScaleSelection}
          onEyedropSelection={handleEyedropSelection}
          onClearSelection={handleClearSelection}
          onCameraPresetChange={handleCameraPresetChange}
          onNavigationModeChange={setNavigationMode}
          onToolChange={setTool}
          onSculptModeChange={setSculptMode}
          onBrushRadiusChange={setBrushRadius}
          onSelectCategory={handleSelectCategory}
          onSelectAsset={handleSelectAsset}
          onToggleSnap={() => setSnapEnabled((prev) => !prev)}
          onGridStepChange={setGridStep}
          onStepRotation={handleStepRotation}
          onScaleDelta={handleScaleDelta}
          onShuffleBuild={handleShuffleBuild}
          onCancelBridge={handleCancelBridge}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onUnstuckWalker={handleUnstuckWalker}
          onRandomizeVillage={handleRandomizeVillage}
          onResetTerrain={handleResetTerrain}
          onSaveVillage={handleSaveVillage}
          onLoadVillage={handleLoadVillage}
          onDeleteVillage={handleDeleteVillage}
          onExportVillage={handleExportVillage}
          onImportVillageText={handleImportVillageText}
          onSunElevationChange={setSunElevation}
          onWindStrengthChange={setWindStrength}
          onAudioToggle={() => setAudioEnabled((prev) => !prev)}
          onShaderChange={handleShaderChange}
          onResetShader={handleResetShader}
          onToggleCollapse={() => setHudCollapsed((prev) => !prev)}
          onOpenMenu={() => setMenuOpen(true)}
          onToggleHideHud={() => setHideHud((prev) => !prev)}
          onToggleShortsFrame={() => setShowShortsFrame((prev) => !prev)}
          onToggleSafeZones={() => setShowSafeZones((prev) => !prev)}
        />
      )}
    </main>
  );
}
