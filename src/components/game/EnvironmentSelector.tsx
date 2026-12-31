"use client";

import { ArrowLeft, Check, Coins, Lock, MapPin } from "lucide-react";
import { ENVIRONMENTS } from "@/game/environments/environmentConfigs";
import { useGameStore } from "@/store/gameStore";

export function EnvironmentSelector() {
  const selectedEnvironment = useGameStore((s) => s.selectedEnvironment);
  const saveData = useGameStore((s) => s.saveData);
  const selectEnvironment = useGameStore((s) => s.selectEnvironment);
  const unlockEnvironment = useGameStore((s) => s.unlockEnvironment);
  const setScreen = useGameStore((s) => s.setScreen);
  const startGame = useGameStore((s) => s.startGame);

  return (
    <div
      data-testid="environment-selector"
      className="fixed inset-0 z-20 flex flex-col justify-between bg-slate-950/55 p-4 backdrop-blur-sm sm:p-6"
    >
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setScreen("menu")}
          className="flex items-center gap-2 rounded-xl border border-white/20 bg-slate-950/85 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <h2 className="text-xl font-black uppercase tracking-wider text-sky-300 sm:text-2xl">
          Select Highway
        </h2>

        <div className="flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-slate-950/85 px-3.5 py-1.5 text-sm font-black text-amber-300">
          <Coins className="h-4 w-4" />
          <span>{saveData.coins}</span>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-3 overflow-y-auto py-4 sm:grid-cols-2 lg:grid-cols-3">
        {ENVIRONMENTS.map((env) => {
          const unlocked = saveData.unlockedEnvironments.includes(env.id);
          const isSelected = selectedEnvironment === env.id;

          return (
            <div
              key={env.id}
              data-testid={`env-card-${env.id}`}
              onClick={() => {
                if (unlocked) selectEnvironment(env.id);
                else unlockEnvironment(env.id);
              }}
              className={`cursor-pointer rounded-3xl border-2 p-4 transition ${
                isSelected
                  ? "border-sky-400 bg-slate-900/95 shadow-xl"
                  : unlocked
                    ? "border-white/15 bg-slate-950/85 hover:border-white/40"
                    : "border-slate-800 bg-slate-950/75 opacity-85"
              }`}
            >
              {/* Color Preview Strip */}
              <div
                className="mb-3 flex h-14 items-center justify-between rounded-2xl px-3"
                style={{
                  background: `linear-gradient(135deg, ${env.skyTopColor}, ${env.skyBottomColor})`,
                }}
              >
                <MapPin className="h-5 w-5 text-white drop-shadow" />
                <span className="rounded-full bg-slate-950/70 px-2.5 py-0.5 text-[11px] font-black uppercase text-white">
                  {env.difficulty}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black text-white">{env.name}</h3>
                {isSelected ? (
                  <Check className="h-5 w-5 text-sky-400" />
                ) : !unlocked ? (
                  <Lock className="h-4 w-4 text-rose-400" />
                ) : null}
              </div>

              <div className="text-xs font-bold text-amber-300">
                {env.subtitle}
              </div>
              <p className="mt-1.5 text-xs text-slate-300">{env.description}</p>

              {!unlocked && (
                <div className="mt-3 inline-flex items-center gap-1 rounded-xl bg-amber-500/20 px-3 py-1 text-xs font-black text-amber-300">
                  <Coins className="h-3.5 w-3.5" />
                  Unlock for {env.unlockCost} Coins
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => startGame()}
          className="rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 px-10 py-3.5 text-lg font-black text-white shadow-xl hover:brightness-110 active:scale-95"
        >
          RACE THIS HIGHWAY
        </button>
      </div>
    </div>
  );
}
