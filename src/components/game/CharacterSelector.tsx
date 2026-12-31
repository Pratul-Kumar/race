"use client";

import { ArrowLeft, Check, Coins, Lock, Zap } from "lucide-react";
import { CHARACTER_ROSTER } from "@/game/characters/characterRoster";
import { useGameStore } from "@/store/gameStore";

function StatBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-24 font-bold text-slate-300">{label}</span>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400"
          style={{ width: `${Math.min(100, value * 10)}%` }}
        />
      </div>
      <span className="w-6 text-right font-black text-amber-300">{value}</span>
    </div>
  );
}

export function CharacterSelector() {
  const selectedCharacter = useGameStore((s) => s.selectedCharacter);
  const saveData = useGameStore((s) => s.saveData);
  const selectCharacter = useGameStore((s) => s.selectCharacter);
  const unlockCharacter = useGameStore((s) => s.unlockCharacter);
  const setScreen = useGameStore((s) => s.setScreen);
  const startGame = useGameStore((s) => s.startGame);

  const activeChar =
    CHARACTER_ROSTER.find((c) => c.id === selectedCharacter) ??
    CHARACTER_ROSTER[0];

  return (
    <div
      data-testid="character-selector"
      className="fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-6 pointer-events-none"
    >
      {/* Header */}
      <div className="flex items-center justify-between pointer-events-auto">
        <button
          type="button"
          onClick={() => setScreen("menu")}
          className="flex items-center gap-2 rounded-xl border border-white/20 bg-slate-950/85 px-4 py-2 text-sm font-bold text-white backdrop-blur-md hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <h2 className="text-xl font-black uppercase tracking-wider text-amber-300 drop-shadow sm:text-2xl">
          Choose Your Neta
        </h2>

        <div className="flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-slate-950/85 px-3.5 py-1.5 text-sm font-black text-amber-300">
          <Coins className="h-4 w-4" />
          <span>{saveData.coins}</span>
        </div>
      </div>

      {/* Bottom Split: Roster & Active Stats */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between pointer-events-auto">
        {/* Character Cards */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:max-w-2xl">
          {CHARACTER_ROSTER.map((char) => {
            const unlocked = saveData.unlockedCharacters.includes(char.id);
            const isSelected = selectedCharacter === char.id;
            return (
              <button
                key={char.id}
                type="button"
                data-testid={`char-card-${char.id}`}
                onClick={() => {
                  if (unlocked) selectCharacter(char.id);
                  else unlockCharacter(char.id);
                }}
                className={`flex flex-col items-start gap-1 rounded-2xl border-2 p-3 text-left backdrop-blur-md transition ${
                  isSelected
                    ? "border-amber-400 bg-orange-950/85 shadow-lg"
                    : unlocked
                      ? "border-white/20 bg-slate-950/80 hover:border-white/50"
                      : "border-slate-700 bg-slate-950/70 opacity-85"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-black uppercase text-sky-300">
                    {char.movementClass}
                  </span>
                  {isSelected ? (
                    <Check className="h-4 w-4 text-amber-400" />
                  ) : !unlocked ? (
                    <Lock className="h-3.5 w-3.5 text-rose-400" />
                  ) : null}
                </div>

                <div className="mt-1 text-sm font-black text-white">
                  {char.shortName}
                </div>

                {!unlocked && (
                  <div className="flex items-center gap-1 text-[11px] font-bold text-amber-300">
                    <Coins className="h-3 w-3" />
                    <span>Unlock {char.unlockCost}</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Character Details & Stats */}
        <div className="w-full rounded-3xl border-2 border-amber-400/50 bg-slate-950/85 p-4 backdrop-blur-md lg:max-w-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-black text-white">
                {activeChar.name}
              </h3>
              <p className="text-xs font-medium text-amber-300">
                {activeChar.tagline}
              </p>
            </div>
            <span className="rounded-xl bg-orange-500/20 px-2.5 py-1 text-xs font-black uppercase text-orange-300 border border-orange-400/40">
              {activeChar.movementClass}
            </span>
          </div>

          <div className="mt-3 rounded-xl bg-slate-900/90 p-2.5 text-xs">
            <div className="flex items-center gap-1.5 font-black text-emerald-300">
              <Zap className="h-3.5 w-3.5" />
              <span>{activeChar.specialAbilityName}</span>
            </div>
            <p className="mt-0.5 text-slate-300">
              {activeChar.specialAbilityDesc}
            </p>
          </div>

          <div className="mt-3 flex flex-col gap-1.5">
            <StatBar label="Speed" value={activeChar.stats.speed} />
            <StatBar label="Handling" value={activeChar.stats.handling} />
            <StatBar label="Kick Power" value={activeChar.stats.kickPower} />
            <StatBar label="Stability" value={activeChar.stats.stability} />
          </div>

          <button
            type="button"
            onClick={() => startGame()}
            className="mt-4 w-full rounded-2xl bg-gradient-to-r from-orange-500 to-rose-600 py-3 text-base font-black text-white shadow-lg hover:brightness-110 active:scale-95"
          >
            PLAY AS {activeChar.shortName.toUpperCase()}
          </button>
        </div>
      </div>
    </div>
  );
}
