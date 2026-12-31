"use client";

import {
  Award,
  Coins,
  Flame,
  MapPin,
  Play,
  Settings,
  Swords,
  Trophy,
  User,
} from "lucide-react";
import { getCharacterById } from "@/game/characters/characterRoster";
import { getEnvironmentById } from "@/game/environments/environmentConfigs";
import { useGameStore } from "@/store/gameStore";

export function MainMenu() {
  const selectedCharacter = useGameStore((s) => s.selectedCharacter);
  const selectedEnvironment = useGameStore((s) => s.selectedEnvironment);
  const selectedMode = useGameStore((s) => s.selectedMode);
  const saveData = useGameStore((s) => s.saveData);
  const setScreen = useGameStore((s) => s.setScreen);
  const startGame = useGameStore((s) => s.startGame);

  const char = getCharacterById(selectedCharacter);
  const env = getEnvironmentById(selectedEnvironment);

  return (
    <div
      data-testid="main-menu"
      className="fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-8 pointer-events-none"
    >
      {/* Top Bar: Coins, Best Score, Settings */}
      <div className="flex items-center justify-between gap-2 pointer-events-auto">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-slate-950/80 px-3.5 py-1.5 text-sm font-black text-amber-300 backdrop-blur-md">
            <Coins className="h-4 w-4" />
            <span>{saveData.coins}</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-full border border-sky-400/40 bg-slate-950/80 px-3.5 py-1.5 text-sm font-bold text-sky-300 backdrop-blur-md">
            <Trophy className="h-4 w-4" />
            <span>Best: {saveData.bestScores[selectedMode].toLocaleString()}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setScreen("credits")}
            className="rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-xs font-bold text-slate-200 backdrop-blur-md hover:bg-slate-800 active:scale-95"
          >
            Credits
          </button>
          <button
            type="button"
            aria-label="Settings"
            onClick={() => setScreen("settings")}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-slate-950/80 text-white backdrop-blur-md hover:bg-slate-800 active:scale-95"
          >
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Left / Center Hero Title */}
      <div className="flex flex-col items-start gap-4 max-w-lg pointer-events-auto">
        <div className="inline-flex items-center gap-2 rounded-full border border-orange-400/50 bg-orange-500/20 px-3.5 py-1 text-xs font-black uppercase tracking-widest text-orange-300 backdrop-blur-md">
          <Flame className="h-3.5 w-3.5 text-orange-400" />
          Indian Political Satire Arcade
        </div>

        <div>
          <h1 className="text-5xl font-black italic tracking-tight text-white drop-shadow-[0_4px_18px_rgba(249,115,22,0.7)] sm:text-7xl">
            NETAJI{" "}
            <span className="bg-gradient-to-r from-orange-400 via-amber-300 to-green-400 bg-clip-text text-transparent">
              RUSH
            </span>
          </h1>
          <p className="mt-1 text-base font-bold text-amber-200 sm:text-lg">
            &ldquo;Choose Your Neta. Rule The Highway!&rdquo;
          </p>
        </div>

        {/* Active Loadout Pill */}
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/15 bg-slate-950/75 px-4 py-2.5 text-xs font-semibold text-slate-200 backdrop-blur-md">
          <span className="text-amber-300 font-black">{char.name}</span>
          <span className="text-slate-500">•</span>
          <span className="text-sky-300 font-bold">{env.name}</span>
          <span className="text-slate-500">•</span>
          <span className="uppercase text-emerald-300 font-bold">
            {selectedMode === "challenge40" ? "40s Challenge" : selectedMode}
          </span>
        </div>

        {/* Primary Play & Submenu Buttons */}
        <div className="flex w-full flex-col gap-2.5 sm:max-w-sm">
          <button
            type="button"
            data-testid="play-button"
            onClick={() => startGame()}
            className="flex items-center justify-center gap-3 rounded-2xl border-2 border-yellow-300 bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 px-8 py-4 text-2xl font-black tracking-wide text-white shadow-[0_0_30px_rgba(249,115,22,0.5)] transition hover:scale-[1.02] active:scale-95"
          >
            <Play className="h-7 w-7 fill-current" />
            PLAY NOW
          </button>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              data-testid="nav-characters"
              onClick={() => setScreen("characterSelect")}
              className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-white/20 bg-slate-950/85 p-3 text-xs font-bold text-white backdrop-blur-md hover:border-amber-400 hover:bg-slate-900 active:scale-95"
            >
              <User className="h-5 w-5 text-amber-400" />
              <span>Neta</span>
            </button>

            <button
              type="button"
              data-testid="nav-environments"
              onClick={() => setScreen("environmentSelect")}
              className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-white/20 bg-slate-950/85 p-3 text-xs font-bold text-white backdrop-blur-md hover:border-sky-400 hover:bg-slate-900 active:scale-95"
            >
              <MapPin className="h-5 w-5 text-sky-400" />
              <span>Highway</span>
            </button>

            <button
              type="button"
              data-testid="nav-modes"
              onClick={() => setScreen("modeSelect")}
              className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-white/20 bg-slate-950/85 p-3 text-xs font-bold text-white backdrop-blur-md hover:border-emerald-400 hover:bg-slate-900 active:scale-95"
            >
              <Swords className="h-5 w-5 text-emerald-400" />
              <span>Modes</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Satire Disclaimer & Stats */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300/80 pointer-events-auto">
        <span className="rounded-full bg-slate-950/60 px-3 py-1 backdrop-blur-sm">
          Fictional cartoon political satire. No real-world endorsement.
        </span>
        <span className="flex items-center gap-1.5 rounded-full bg-slate-950/60 px-3 py-1 backdrop-blur-sm">
          <Award className="h-3.5 w-3.5 text-amber-400" />
          Total Kicks: {saveData.stats.totalKicks} • Games: {saveData.stats.totalGames}
        </span>
      </div>
    </div>
  );
}
