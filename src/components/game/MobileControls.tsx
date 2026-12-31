"use client";

import { ArrowLeft, ArrowRight, ArrowUp, Flame } from "lucide-react";
import { useRef } from "react";
import { dispatchGameInput } from "@/components/game/GameScene";

export function MobileControls() {
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const onTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    const touch = e.changedTouches[0];
    if (!start || !touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    touchStartRef.current = null;

    if (Math.abs(dx) < 28 && Math.abs(dy) < 28) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      dispatchGameInput(dx > 0 ? "right" : "left");
    } else {
      dispatchGameInput(dy < 0 ? "jump" : "slide");
    }
  };

  return (
    <div
      className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-end p-4 sm:hidden"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="pointer-events-auto flex items-end justify-between gap-4">
        {/* Left & Right Movement */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            data-testid="mobile-left"
            aria-label="Move Left"
            onClick={() => dispatchGameInput("left")}
            className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-white/30 bg-slate-950/75 text-white shadow-xl active:scale-90 active:bg-orange-600"
          >
            <ArrowLeft className="h-8 w-8" />
          </button>
          <button
            type="button"
            data-testid="mobile-right"
            aria-label="Move Right"
            onClick={() => dispatchGameInput("right")}
            className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-white/30 bg-slate-950/75 text-white shadow-xl active:scale-90 active:bg-orange-600"
          >
            <ArrowRight className="h-8 w-8" />
          </button>
        </div>

        {/* Jump & Large Kick Button */}
        <div className="flex items-end gap-3">
          <button
            type="button"
            data-testid="mobile-jump"
            aria-label="Jump"
            onClick={() => dispatchGameInput("jump")}
            className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-sky-400/60 bg-sky-950/80 text-sky-200 shadow-xl active:scale-90"
          >
            <ArrowUp className="h-7 w-7" />
          </button>

          <button
            type="button"
            data-testid="mobile-kick"
            aria-label="Kick"
            onClick={() => dispatchGameInput("kick")}
            className="flex h-20 w-24 flex-col items-center justify-center rounded-3xl border-4 border-yellow-300 bg-gradient-to-br from-orange-500 to-rose-600 font-black text-white shadow-2xl active:scale-90"
          >
            <Flame className="h-7 w-7 fill-yellow-300 text-yellow-200" />
            <span className="text-sm tracking-wider">KICK!</span>
          </button>
        </div>
      </div>
    </div>
  );
}
