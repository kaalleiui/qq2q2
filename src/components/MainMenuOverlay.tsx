import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Compass,
  FolderOpen,
  Layers,
  Play,
  Trash2,
} from 'lucide-react';
import { IslandPreset } from '../scene/terrainMath';
import { SaveSlotSummary } from '../scene/villageStorage';

interface MainMenuOverlayProps {
  hasEnteredWorld: boolean;
  islandPreset: IslandPreset;
  hasUnsavedChanges: boolean;
  houseCount: number;
  propCount: number;
  savedSlots: SaveSlotSummary[];
  onContinue: () => void;
  onStartFlatIsland: () => void;
  onStartVillage: () => void;
  onLoadSlot: (id: string) => void;
  onDeleteSlot: (id: string) => void;
}

type PendingAction =
  | { type: 'flat-island' }
  | { type: 'village' }
  | { type: 'load'; id: string; name: string }
  | null;

export const MainMenuOverlay: React.FC<MainMenuOverlayProps> = ({
  hasEnteredWorld,
  islandPreset,
  hasUnsavedChanges,
  houseCount,
  propCount,
  savedSlots,
  onContinue,
  onStartFlatIsland,
  onStartVillage,
  onLoadSlot,
  onDeleteSlot,
}) => {
  const [savesExpanded, setSavesExpanded] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);

  const triggerWithGuard = (action: NonNullable<PendingAction>) => {
    if (hasUnsavedChanges) {
      setPendingAction(action);
      return;
    }
    executeAction(action);
  };

  const executeAction = (action: NonNullable<PendingAction>) => {
    setPendingAction(null);
    if (action.type === 'flat-island') {
      onStartFlatIsland();
    } else if (action.type === 'village') {
      onStartVillage();
    } else {
      onLoadSlot(action.id);
    }
  };

  const pendingLabel =
    pendingAction?.type === 'flat-island'
      ? 'Start a new blank flat island?'
      : pendingAction?.type === 'village'
        ? 'Open the scenic Kaze no Oka village?'
        : pendingAction
          ? `Load "${pendingAction.name}"?`
          : '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Kaze no Oka Main Menu"
      data-testid="main-menu-overlay"
      className="fixed inset-0 z-30 flex items-center bg-gradient-to-r from-[#070d18]/80 via-[#070d18]/25 to-transparent p-5 sm:p-10"
    >
      <div className="w-full max-w-[380px] rounded-2xl border border-white/12 bg-[#0b1120]/90 p-6 text-slate-100 shadow-2xl sm:p-7">
        <div className="border-b border-white/10 pb-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-emerald-300/90">
            Creator Studio
          </p>
          <h1 className="font-display mt-1.5 text-4xl font-semibold tracking-tight text-white">
            Kaze no Oka
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            Stage modular cottages, forest clearings, and growth stories on an open sunlit island.
          </p>
          {hasEnteredWorld && (
            <p className="mt-3 text-xs text-slate-400">
              Active: {islandPreset === 'flat-island' ? 'Flat Island' : 'Scenic Village'}
              <span aria-hidden="true" className="mx-1.5 text-white/30">
                ·
              </span>
              <span className="font-mono-tabular text-slate-300">
                {houseCount} buildings · {propCount} props
              </span>
              {hasUnsavedChanges ? ' · Unsaved' : ''}
            </p>
          )}
        </div>

        {pendingAction ? (
          <div className="mt-5 rounded-xl border border-amber-300/30 bg-amber-400/10 p-4">
            <h2 className="text-sm font-semibold text-amber-100">{pendingLabel}</h2>
            <p className="mt-1 text-xs leading-relaxed text-amber-200/85">
              You have unsaved edits in the current session. Saves are manual only, so switching
              now will discard them.
            </p>
            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => executeAction(pendingAction)}
                className="inline-flex flex-1 items-center justify-center rounded-xl bg-amber-400 px-3 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-300 whitespace-nowrap"
              >
                Discard &amp; Continue
              </button>
              <button
                type="button"
                onClick={() => setPendingAction(null)}
                className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/12 whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 flex flex-col gap-2.5">
            {hasEnteredWorld && (
              <button
                type="button"
                onClick={onContinue}
                className="inline-flex w-full items-center justify-between rounded-xl border border-sky-300/35 bg-sky-400/15 px-4 py-3 text-sm font-semibold text-sky-50 transition-colors hover:bg-sky-400/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Play className="h-4 w-4 text-sky-300" aria-hidden="true" />
                  <span>Continue Current World</span>
                </span>
                <ArrowRight className="h-4 w-4 text-sky-300" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={() => triggerWithGuard({ type: 'flat-island' })}
              className="inline-flex w-full items-center justify-between rounded-xl bg-emerald-400 px-4 py-3 text-sm font-semibold text-slate-950 shadow-sm transition-colors hover:bg-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
            >
              <span className="inline-flex items-center gap-2.5">
                <Layers className="h-4 w-4" aria-hidden="true" />
                <span>New Blank Flat Island</span>
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => triggerWithGuard({ type: 'village' })}
              className="inline-flex w-full items-center justify-between rounded-xl border border-white/14 bg-white/[0.06] px-4 py-3 text-sm font-medium text-slate-100 transition-colors hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
            >
              <span className="inline-flex items-center gap-2.5">
                <Compass className="h-4 w-4 text-amber-300" aria-hidden="true" />
                <span>Explore Kaze no Oka Village</span>
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
            </button>

            <div className="pt-1">
              <button
                type="button"
                aria-expanded={savesExpanded}
                onClick={() => setSavesExpanded((prev) => !prev)}
                className="inline-flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-sky-300"
              >
                <span className="inline-flex items-center gap-2">
                  <FolderOpen className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>Load Saved Island</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono-tabular text-[11px] text-slate-400">
                  <span>{savedSlots.length}</span>
                  {savesExpanded ? (
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </span>
              </button>

              {savesExpanded && (
                <div className="mt-2 max-h-44 space-y-1.5 overflow-y-auto pr-0.5">
                  {savedSlots.length === 0 ? (
                    <p className="rounded-lg border border-white/8 bg-white/[0.02] px-3 py-2.5 text-xs text-slate-400">
                      No saved islands yet. Use the Saves tab inside the studio to store a manual
                      snapshot.
                    </p>
                  ) : (
                    savedSlots.map((slot) => (
                      <div
                        key={slot.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-white">{slot.name}</p>
                          <p className="mt-0.5 truncate text-[11px] text-slate-400">
                            {slot.islandPreset === 'flat-island' ? 'Flat Island' : 'Village'}
                            <span aria-hidden="true" className="mx-1 text-white/25">
                              ·
                            </span>
                            <span className="font-mono-tabular">
                              {slot.structureCount}b {slot.propCount}p
                            </span>
                            <span aria-hidden="true" className="mx-1 text-white/25">
                              ·
                            </span>
                            {slot.mood}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              triggerWithGuard({ type: 'load', id: slot.id, name: slot.name })
                            }
                            className="rounded-lg border border-sky-300/35 bg-sky-400/15 px-2.5 py-1 text-[11px] font-medium text-sky-100 hover:bg-sky-400/25 whitespace-nowrap"
                          >
                            Load
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${slot.name}`}
                            onClick={() => onDeleteSlot(slot.id)}
                            className="rounded-lg border border-white/10 bg-white/[0.04] p-1 text-slate-400 hover:border-rose-400/40 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        <p className="mt-5 border-t border-white/10 pt-3.5 text-[11px] text-slate-400">
          WASD walk · C build · G snap grid · H hide UI · Esc menu
        </p>
      </div>
    </div>
  );
};
