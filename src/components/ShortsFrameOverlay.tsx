import React from 'react';

interface ShortsFrameOverlayProps {
  showSafeZones: boolean;
}

export const ShortsFrameOverlay: React.FC<ShortsFrameOverlayProps> = ({ showSafeZones }) => {
  return (
    <div
      data-testid="shorts-frame-overlay"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center"
    >
      {/* Left curtain */}
      <div className="h-full flex-1 bg-black/62" />

      {/* Centered 9:16 Vertical Framing Window */}
      <div className="relative h-full aspect-[9/16] max-w-full shrink-0 border-x border-white/25">
        {/* Subtle Corner Registration Ticks */}
        <span className="absolute left-2 top-2 h-4 w-4 border-l-2 border-t-2 border-white/65" />
        <span className="absolute right-2 top-2 h-4 w-4 border-r-2 border-t-2 border-white/65" />
        <span className="absolute bottom-2 left-2 h-4 w-4 border-b-2 border-l-2 border-white/65" />
        <span className="absolute bottom-2 right-2 h-4 w-4 border-b-2 border-r-2 border-white/65" />

        {/* Quiet Frame Label */}
        <span className="font-mono-tabular absolute left-1/2 top-2.5 -translate-x-1/2 text-[10px] font-medium tracking-[0.18em] text-white/70 uppercase">
          9:16
        </span>

        {/* Optional YouTube Shorts Safe-Zone Guides (avoid bottom captions & right action column) */}
        {showSafeZones && (
          <>
            {/* Top status safe margin */}
            <div className="absolute inset-x-0 top-0 h-[10%] border-b border-dashed border-amber-300/35 bg-amber-300/[0.04]" />

            {/* Right action button column (Like / Comment / Share) */}
            <div className="absolute bottom-[22%] right-0 top-[42%] w-[18%] border-l border-y border-dashed border-sky-300/40 bg-sky-300/[0.05] flex flex-col items-center justify-center gap-3">
              <span className="h-6 w-6 rounded-full border border-sky-300/35" />
              <span className="h-6 w-6 rounded-full border border-sky-300/35" />
              <span className="h-6 w-6 rounded-full border border-sky-300/35" />
            </div>

            {/* Bottom caption / title / audio dead zone */}
            <div className="absolute inset-x-0 bottom-0 h-[21%] border-t border-dashed border-amber-300/40 bg-amber-300/[0.05] flex items-start justify-start p-3">
              <span className="font-mono-tabular text-[9px] uppercase tracking-[0.14em] text-amber-200/75">
                Caption zone
              </span>
            </div>
          </>
        )}
      </div>

      {/* Right curtain */}
      <div className="h-full flex-1 bg-black/62" />
    </div>
  );
};
