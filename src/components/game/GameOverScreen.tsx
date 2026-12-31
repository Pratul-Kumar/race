"use client";

import { Coins, Home, RotateCcw, Trophy } from "lucide-react";
import { useGameStore } from "@/store/gameStore";

export function GameOverScreen() {
  const lastResult = useGameStore((s) => s.lastResult);
  const restartGame = useGameStore((s) => s.restartGame);
  const setScreen = useGameStore((s) => s.setScreen);

  if (!lastResult) return null;

  return (
    <div
      data-testid="game-over-screen"
      className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
    >
      <div className="animate-pop-in w-full max-w-md rounded-3xl border-2 border-amber-400 bg-gradient-to-b from-slate-900 to-slate-950 p-6 text-center shadow-2xl">
        <div
          className={`inline-block rounded-full px-4 py-1 text-xs font-black uppercase tracking-wider ${
            lastResult.won
              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/50"
              : "bg-rose-500/20 text-rose-300 border border-rose-400/50"
          }`}
        >
          {lastResult.won ? "VICTORY!" : "HIGHWAY WIPEOUT"}
        </div>

        <h2 className="mt-2 text-3xl font-black text-white">
          {lastResult.won ? "CHUNAV JEET GAYE!" : "GAME OVER"}
        </h2>
        <p className="mt-1 text-sm text-slate-300">{lastResult.reason}</p>

        {lastResult.isNewBest && (
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-1 text-xs font-black text-slate-950">
            <Trophy className="h-4 w-4" />
            NEW BEST SCORE!
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3 text-left">
          <div className="rounded-2xl bg-slate-800/80 p-3">
            <div className="text-[11px] font-bold uppercase text-slate-400">
              Final Score
            </div>
            <div
              data-testid="final-score"
              className="text-2xl font-black text-amber-400"
            >
              {lastResult.score.toLocaleString()}
            </div>
          </div>

          <div className="rounded-2xl bg-slate-800/80 p-3">
            <div className="text-[11px] font-bold uppercase text-slate-400">
              Best Score
            </div>
            <div
              data-testid="best-score"
              className="text-2xl font-black text-white"
            >
              {lastResult.bestScore.toLocaleString()}
            </div>
          </div>

          <div className="rounded-2xl bg-slate-800/80 p-3">
            <div className="text-[11px] font-bold uppercase text-slate-400">
              Distance
            </div>
            <div className="text-lg font-extrabold text-sky-300">
              {lastResult.distance}m
            </div>
          </div>

          <div className="rounded-2xl bg-slate-800/80 p-3">
            <div className="text-[11px] font-bold uppercase text-slate-400">
              Kicks / Max Combo
            </div>
            <div className="text-lg font-extrabold text-orange-300">
              {lastResult.kicks} / {lastResult.maxCombo}x
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-amber-400/30 bg-amber-500/10 py-2.5 text-amber-300 font-bold">
          <Coins className="h-5 w-5" />
          <span>+{lastResult.coinsEarned} Coins Earned!</span>
        </div>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            data-testid="retry-button"
            onClick={restartGame}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-600 px-5 py-3.5 text-base font-black text-white shadow-lg hover:brightness-110 active:scale-95"
          >
            <RotateCcw className="h-5 w-5" />
            RETRY
          </button>
          <button
            type="button"
            onClick={() => setScreen("menu")}
            className="flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-slate-800 px-5 py-3.5 font-bold text-white hover:bg-slate-700 active:scale-95"
          >
            <Home className="h-5 w-5" />
            MENU
          </button>
        </div>
      </div>
    </div>
  );
}
