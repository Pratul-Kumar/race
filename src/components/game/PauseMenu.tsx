"use client";

import { Home, Play, RotateCcw, Settings } from "lucide-react";
import { useGameStore } from "@/store/gameStore";

export function PauseMenu() {
  const resumeGame = useGameStore((s) => s.resumeGame);
  const restartGame = useGameStore((s) => s.restartGame);
  const setScreen = useGameStore((s) => s.setScreen);

  return (
    <div
      data-testid="pause-menu"
      className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
    >
      <div className="animate-pop-in w-full max-w-sm rounded-3xl border-2 border-amber-400/60 bg-slate-900 p-6 text-center shadow-2xl">
        <h2 className="text-3xl font-black uppercase tracking-wide text-amber-400">
          Game Paused
        </h2>
        <p className="mt-1 text-sm text-slate-300">
          Catch your breath, Netaji!
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            data-testid="resume-button"
            onClick={resumeGame}
            className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-green-600 px-6 py-3.5 text-lg font-black text-white shadow-lg hover:brightness-110 active:scale-95"
          >
            <Play className="h-5 w-5 fill-current" />
            RESUME
          </button>

          <button
            type="button"
            onClick={restartGame}
            className="flex items-center justify-center gap-2 rounded-2xl bg-amber-500 px-6 py-3 font-bold text-slate-950 shadow hover:bg-amber-400 active:scale-95"
          >
            <RotateCcw className="h-5 w-5" />
            RESTART
          </button>

          <button
            type="button"
            onClick={() => setScreen("settings")}
            className="flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-slate-800 px-6 py-3 font-bold text-white hover:bg-slate-700 active:scale-95"
          >
            <Settings className="h-5 w-5" />
            SETTINGS
          </button>

          <button
            type="button"
            onClick={() => setScreen("menu")}
            className="flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-slate-800/70 px-6 py-3 font-bold text-slate-200 hover:bg-slate-700 active:scale-95"
          >
            <Home className="h-5 w-5" />
            MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
}
