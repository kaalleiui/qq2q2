# Kaze no Oka — Creator Studio & Modular Builder Upgrade

Transform Kaze no Oka into a YouTube Shorts 3D explainer and visual storytelling studio featuring a dedicated Main Menu with New Island creation, a full library of stackable building materials and plant/nature storytelling assets inspired by the attached rock and forest sheets, a clean 9:16 vertical Shorts framing mode, and a permanent fix for black-flickering windows.

## User Review & Critical Decisions

> [!IMPORTANT]
> All core workflow decisions from your answers are locked in below. Review the plan and click **Proceed** to begin implementation, or request any adjustments first.

- **Confirmed — Placement Mechanics**: **Toggleable Snap Grid + Stackable Pieces** — Toggle grid snapping on or off (`G` key or toolbar switch) with selectable grid step (`0.5m` / `1.0m`), and stack bricks, stones, wood beams, walls, roofs, flower pots, and props directly on top of one another using raycast surface-top elevation snapping.
- **Confirmed — YouTube Shorts Filming Tools**: **9:16 Vertical Shorts Viewport + Hide HUD Toggle** — One-click `9:16` framing mask (with crisp vertical safe-area guides and dimmed sidebars outside the Shorts frame) plus a `Hide HUD` toggle (`H` key) that hides every control bar for spotless OBS/screen recording.
- **Confirmed — New Island Flow**: **Main Menu + Blank Flat Grassy Island** — Launch into a translucent Main Menu overlaid on the live 3D scene with **Continue Current World**, **New Blank Flat Island** (a sunlit, level grassy meadow island surrounded by calm sea with zero pre-placed houses so explainers start on a clean stage), **Scenic Kaze no Oka Village** (return to the original hillside village), and **Load Saved Island**.
- **Confirmed — Complete Asset Library**: Build all four requested storytelling packs alongside modular construction pieces:
  1. **Construction Materials & House Parts**: Stone blocks, clay bricks, cut timber logs (with bark grain & tree-ring ends), wood planks, timber pillars, plaster/stone/brick walls, doorway frames, arched windows, pitched roof tiles, wooden stairs, and foundation slabs.
  2. **Mossy Rocks & Forest Nature** *(matched to your attached sheets)*: Faceted cel-shaded mossy boulders, tall crag spires, flat slabs, pebble clusters, painterly multi-tiered broad-leaf oaks, layered pine/spruce trees, leafy shrubs, and horizontal fallen logs.
  3. **Plants & Botanical Growth Stories**: Raised wooden garden beds, soil mounds, and 4 interactive plant growth stages (**Seed / Sprout -> Leafy Sapling -> Flowering Bud -> Full Bloom / Harvest Crop**) so you can visually explain plant life cycles step-by-step.
  4. **Garden & Village Storytelling Props**: Stone well, terracotta flower pots, wooden trellises, stone water channels/troughs, picket & timber fences, wooden crates, oak barrels, warm animated campfires, and directional signposts.
- **Recommended Default — Window Flicker Fix**: Eliminate black flickering on all village house windows and Clockhouse openings by separating every window frame, glass pane, and mullion cleanly proud of both the plaster wall and the inverted back-face ink outline hull, plus adding depth-bias polygon offset on window glass.
- **Recommended Default — Manual Save Compatibility**: Upgrade manual local saves (never auto-saving) to store island preset type (`village` vs. `flat-island`) and all placed modular blocks/props alongside existing buildings, bridges, sculpted terrain, ponds, and water springs, while remaining backward-compatible with older saves.

---

## 1. Overview & Core Concept

- **What It Does**: Gives a solo YouTube Shorts creator a cozy, Studio Ghibli–styled 3D tabletop & 3rd-person world where they can spin up a clean flat grassy island in one click, snap and stack bricks, wood logs, walls, roofs, mossy boulders, trees, crops, and garden props live on camera, switch lighting moods, frame a crisp `9:16` vertical composition, and hide the entire UI to record clean explainer shots.
- **Target Audience / Persona**: Short-form educational and storytelling video creator filming vertical `9:16` clips explaining construction mechanics, architecture steps, or botanical/nature stories with Flower Blouse Girl as the on-screen 3rd-person host or in free Orbit studio camera mode.
- **Key Value**: Replaces clunky external 3D asset setup with an instant, unified, hand-painted cel-shaded 3D stage—every rock, brick, timber log, and sprouting plant shares the same stylized anime outline, warm sunlight, violet shadows, and zero-flicker rendering.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Main Menu Entry (Zero-State Launch)**:
   - Opens with the live sunlit 3D world gently orbiting in the background beneath a frosted dark-slate title card on the left third (leaving the scenic 3D world open and breathing on the right).
   - Clear primary actions: **New Blank Flat Island** (primary CTA), **Explore Kaze no Oka Village**, **Continue Session** (when returning via `Menu` button / `Esc`), and **Load Saved Island** (expands existing manual local save slots with one-click load).
2. **Modular Build Mode & Stacking Workflow**:
   - Selecting **Build** opens a sleek horizontal categorized asset tray directly above the bottom dock with 6 clear category tabs: **Materials** (bricks, stones, wood logs, planks, pillars), **House Parts** (walls, doors, windows, roof slopes, stairs, full houses/bridges), **Forest & Rocks** (mossy boulders, crags, oaks, pines, bushes, fallen logs), **Plants & Growth** (garden beds, soil mounds, Stages 1–4 sprouts/saplings/blooms/crops), **Garden & Water** (stone well, flower pots, trellises, stone water channels), and **Village Props** (fences, crates, barrels, campfire, signpost).
   - Hovering over terrain OR over any previously placed block/prop projects a crisp translucent **placement ghost** with an optional subtle **ground snap grid ring** around the cursor.
   - **Snap Grid (`G`)**: Toggles between `0.5m` / `1.0m` grid alignment and smooth free placement.
   - **Vertical Stacking**: Raycasting detects the top face of existing blocks, walls, garden beds, or crates and automatically seats the new piece cleanly on top (`Y = surfaceTop`), allowing real brick-by-brick walls, log cabins, flower pots on crates, and plants inside raised garden beds!
   - **Quick Controls**: `Q` / `E` rotates by `45°` (or `90°` when snapped), `[` / `]` scales piece size (`0.6x`–`1.6x`) for dramatic storytelling variety, **Click** places with a crisp pop-in + undo entry (`Ctrl+Z` / `Ctrl+Y`), and **Remove** highlights and deletes any individual block, prop, plant, house, or bridge cleanly.
3. **YouTube Shorts 9:16 Filming Flow**:
   - Clicking **9:16 Shorts** in the top-right studio strip enables a crisp vertical `9:16` centered letterbox mask (`506×900` on `1440×900` desktop) with subtle safe-zone corner ticks (avoiding YouTube's bottom caption and right-side like-button dead zones!) while keeping 3D rendering sharp inside the frame.
   - Clicking **Hide HUD** (or pressing `H`) smoothly fades out all menus, docks, and title text, leaving only the clean 3D scene (and optional 9:16 crop edges) plus a tiny hover-revealed corner hint (`Press H to show UI`) so the creator can record spotless clips immediately.

### Visual Identity & Theme

- **Aesthetic Direction**: Warm Studio Ghibli storybook diorama paired with crisp dark-frosted studio controls (`bg-slate-950/75 backdrop-blur-md border border-white/10`) that stay visually subordinate to the bright painterly 3D canvas.
- **Color Palette & Mood**:
  - *3D Assets*: Directly matched to your two attached sheets — warm olive-taupe and cool slate faceted boulders topped with bright chartreuse-lime moss tufts, multi-layered forest-green oak canopies with dark-indigo undersides, layered spruce pines, warm golden-ochre fallen timber logs with bark furrows, terracotta clay bricks, and vivid green-to-blossom botanical stages.
  - *HUD Surfaces*: Deep slate frosted glass (`#0b1120/78`), crisp white display text (`#f8fafc`), muted slate secondary labels (`#94a3b8`), and one focused sky/emerald accent (`#38bdf8` / `#10b981`) for active mode & primary CTAs.
- **Typography & Hierarchy**: Clean editorial display pairing (`Fraunces` for the Main Menu & Kaze no Oka wordmark, `Plus Jakarta Sans` for crisp single-line HUD controls, `tabular-nums` for grid size, scale, and asset counts). Zero pill-badge clutter on static metadata; metadata uses clean inline `·` separators.
- **Interactive Feedback & Motion**:
  - Ghost previews pulse gently and shift green (valid) or rose (blocked); placed blocks settle in `< 160ms` with a subtle drop-pop bounce; plant growth stages gently sway with the global wind shader; campfires flicker with warm amber embers and rising smoke wisps.
  - WebGL context-loss listener safely surfaces a non-destructive recovery notice if the GPU resets.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Root-Cause Fix for Black-Flickering Windows**
  - *Chosen Approach*: Audit and offset every window assembly on both procedural houses and the Clockhouse so glass panes sit cleanly proud of both the wall face AND the back-face inverted ink-outline hull, separate mullions from glass planes by explicit non-zero depth, and enable subtle depth-bias polygon offset on glowing window glass.
  - *Why*: The black flickering is caused by depth-buffer Z-fighting between the dark inverted ink-outline mesh (inflated `~0.07m` outward along normals) and coplanar window frames/panes (`0.04m–0.09m`). Fixing the geometry offsets eliminates flickering permanently at every camera distance without disabling anime outlines.
  - *Alternatives Considered*: Removing ink outlines from buildings entirely (rejected because crisp ink outlines are core to the visual style).

- **Decision 2: Unified Modular Prop & Stackable Block Engine**
  - *Chosen Approach*: Introduce a dedicated modular asset catalog where every piece (brick, stone block, log, wall, mossy rock, tree, plant growth stage, garden prop) declares its bounding box (`width`, `height`, `depth`), stackability (`canStackOn`), category, and procedural stylized geometry builder sharing the global cel/outline shader uniforms.
  - *Why*: Raycasting against both the terrain mesh and all `canStackOn` placed pieces gives effortless Minecraft/diorama-style stacking (bricks on bricks, roofs on walls, plants inside raised garden beds, flower pots on crates) while keeping Undo/Redo and manual saving unified in a single array.
  - *Alternatives Considered*: Separate ad-hoc placement systems per asset type (rejected as brittle and incompatible with cross-stacking like placing pots on wood tables).

- **Decision 3: Blank Flat Grassy Island Mode vs. Scenic Village Mode**
  - *Chosen Approach*: Parameterize the terrain heightmap & deformer with an `islandPreset` (`'village' | 'flat-island'`). In `'flat-island'` mode, the central `56m × 56m` plateau is perfectly level lush meadow at a clean elevation (`+2.8m`) tapering softly down to a calm turquoise coastline around the perimeter, with zero pre-placed buildings, zero dirt trail, and Flower Blouse Girl standing neatly at center-stage ready for building.
  - *Why*: Explainer videos about building mechanics or plant growth look dramatically cleaner on a flat stage without hills sloping under bricks or houses photobombing the background—while preserving 100% of Kaze no Oka's hillside village whenever the creator wants it.
  - *Alternatives Considered*: Flattening the existing village with a giant brush (rejected because coastline, landmarks, and rocks would remain awkwardly embedded).

- **Decision 4: 9:16 Vertical Shorts Framing Overlay**
  - *Chosen Approach*: Provide a non-destructive `9:16` viewport framing mode that centers a crisp vertical `9:16` canvas guide with dimmed outer letterbox curtains and subtle toggleable YouTube Shorts UI safe-area markers (bottom caption zone + right action column), paired with `H` to hide all studio UI cleanly.
  - *Why*: Lets creators compose vertical shots accurately on a standard 16:9 desktop monitor and crop directly to the centered 9:16 frame in OBS or any editor without resizing their browser window.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Architecture & Component Diagram

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                          Application Shell                              │
│  ┌──────────────────────┐  ┌───────────────────────┐  ┌──────────────┐ │
│  │  Main Menu Overlay   │  │  9:16 Shorts Frame &  │  │ Studio HUD & │ │
│  │  • New Blank Island  │  │  Clean-Record (H key) │  │ Modular Build│ │
│  │  • Scenic Village    │  │  • Letterbox Mask     │  │ Asset Palette│ │
│  │  • Continue / Load   │  │  • Safe-Zone Guides   │  │ • 6 Packs    │ │
│  └──────────┬───────────┘  └───────────┬───────────┘  │ • Snap/Scale │ │
│             │                          │              └──────┬───────┘ │
└─────────────┼──────────────────────────┼─────────────────────┼─────────┘
              └──────────────────────────┼─────────────────────┘
                                         ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                       3D World & Studio Engine                          │
│  ┌──────────────────────────┐      ┌─────────────────────────────────┐  │
│  │ Island Terrain Pipeline  │      │ Modular Asset & Stacking System │  │
│  │ • Preset: Village | Flat │      │ • 30+ Procedural Stylized Assets│  │
│  │ • Dual-Res Sculpt & Flow │      │ • Surface-Top Raycast Stacking  │  │
│  │ • Window Z-Fight Fix     │      │ • Toggleable Grid Snap & Rotate │  │
│  └────────────┬─────────────┘      │ • Animated Plants & Campfire    │  │
│               │                    └────────────────┬────────────────┘  │
│               ▼                                     ▼                   │
│  ┌───────────────────────────────────────────────────────────────────┐  │
│  │   Unified State, Bounded Undo/Redo Stack & Manual Save Storage    │  │
│  │   • Buildings + Bridges + Modular Props + Terrain + Water + Mood  │  │
│  │   • Manual-Only Local Saves (RLE Compressed, Backward-Compatible) │  │
│  └───────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
```

### Data Model & State

- **Island Preset (`IslandPreset`)**: `'village' | 'flat-island'` — determines base heightfield, coastline shape, trail presence, and whether scenic landmarks (Clockhouse, Hero Oak, Signpost, initial 4 village plots) spawn on load.
- **Modular Prop Record (`SavedPropRecord`)**: `{ id, assetId, x, y, z, rotationY, scale, seed }` — stores exact stacked `y` elevation so multi-story brick walls, elevated roofs, and potted plants inside garden beds persist across Undo/Redo and manual saves without collapsing to ground level.
- **Placement State**: `{ selectedCategory, selectedAssetId, snapEnabled, gridStep (0.5 | 1.0), rotationY, scale, showShortsFrame, hideHud, menuOpen }`.
- **Snapshot Schema Upgrade**: Extends manual save snapshots with optional `islandPreset` (defaults to `'village'` for older saves) and `props: SavedPropRecord[]` (defaults to `[]`), preserving full backward compatibility and manual-only save discipline.

### Interactive Component & State Mapping

- **Main Menu Overlay**:
  - *New Blank Flat Island*: Checks unsaved-changes guard -> resets engine to `'flat-island'` preset -> clears structures/props/ponds -> seats Flower Blouse Girl at center meadow -> closes menu ready to build.
  - *Scenic Kaze no Oka Village*: Checks unsaved-changes guard -> loads full `'village'` preset with zero-flicker houses -> closes menu.
  - *Continue / Esc*: Resumes current scene untouched without resetting state.
  - *Load Saved Island*: Displays saved manual slots with island type, structure/prop count, and mood -> restores terrain, preset, buildings, bridges, modular props, and water.
- **Modular Build Palette & Viewport Raycaster**:
  - Category tabs filter the 30+ assets cleanly without cluttering the viewport.
  - Pointer hover raycasts against `(stackable placed props + terrain mesh)` -> snaps `(x, z)` if `snapEnabled` -> computes stacked `y` from hit top face -> positions live ghost preview + grid ring.
  - Click captures Undo snapshot -> instantiates stylized 3D mesh + collision box (for solid walls/boulders/trees) -> pushes to placed props & updates counters.
  - Remove tool highlights hovered building, bridge, OR individual modular prop/block with a rose ring and removes it cleanly with full Undo support.
- **Shorts Framing & Studio Controls**:
  - `9:16` button toggles vertical Shorts crop frame + optional subtle safe-zone corner ticks; works seamlessly in both **3rd POV** and **Orbit** camera modes.
  - `H` key / **Hide HUD** button hides all UI chrome cleanly for zero-distraction recording and restores it instantly on pressing `H` again.
