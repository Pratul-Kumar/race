"use client";

import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Flame,
  Infinity as InfinityIcon,
  Skull,
  Target,
} from "lucide-react";
import { BOSS_CHALLENGE_CONFIG, MISSIONS } from "@/game/missions/missionConfigs";
import { useGameStore } from "@/store/gameStore";
import type { GameMode } from "@/types/game";

const MODES: {
  id: GameMode;
  title: string;
  desc: string;
  icon: React.ReactNode;
  accent: string;
}[] = [
  {
    id: "endless",
    title: "Endless Runner",
    desc: "Survive as long as possible! Traffic speeds up and rivals keep coming.",
    icon: <InfinityIcon className="h-6 w-6 text-amber-400" />,
    accent: "border-amber-400",
  },
  {
    id: "challenge40",
    title: "40-Second Challenge",
    desc: "40 seconds on the clock! Score maximum points with kicks and combos.",
    icon: <Clock className="h-6 w-6 text-sky-400" />,
    accent: "border-sky-400",
  },
  {
    id: "mission",
    title: "Mission Mode",
    desc: "Complete progressive highway objectives for bonus coins and XP.",
    icon: <Target className="h-6 w-6 text-emerald-400" />,
    accent: "border-emerald-400",
  },
  {
    id: "boss",
    title: "Boss Challenge",
    desc: `Face ${BOSS_CHALLENGE_CONFIG.name}! Dodge barricades and land kicks to win.`,
    icon: <Skull className="h-6 w-6 text-rose-400" />,
    accent: "border-rose-400",
  },
];

export function ModeSelector() {
  const selectedMode = useGameStore((s) => s.selectedMode);
  const selectedMissionId = useGameStore((s) => s.selectedMissionId);
  const completedMissions = useGameStore((s) => s.saveData.completedMissions);
  const selectMode = useGameStore((s) => s.selectMode);
  const selectMission = useGameStore((s) => s.selectMission);
  const setScreen = useGameStore((s) => s.setScreen);
  const startGame = useGameStore((s) => s.startGame);

  return (
    <div
      data-testid="mode-selector"
      className="fixed inset-0 z-20 flex flex-col justify-between bg-slate-950/60 p-4 backdrop-blur-sm sm:p-6"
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
        <h2 className="text-xl font-black uppercase tracking-wider text-emerald-300 sm:text-2xl">
          Select Game Mode
        </h2>
        <div className="w-20" />
      </div>

      <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 overflow-y-auto py-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {MODES.map((m) => {
            const active = selectedMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                data-testid={`mode-card-${m.id}`}
                onClick={() => selectMode(m.id)}
                className={`flex items-start gap-3 rounded-3xl border-2 p-4 text-left transition ${
                  active
                    ? `${m.accent} bg-slate-900/95 shadow-xl`
                    : "border-white/15 bg-slate-950/85 hover:border-white/40"
                }`}
              >
                <div className="rounded-2xl bg-slate-800 p-3">{m.icon}</div>
                <div>
                  <h3 className="text-lg font-black text-white">{m.title}</h3>
                  <p className="mt-1 text-xs text-slate-300">{m.desc}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Mission Sub-list when Mission Mode is selected */}
        {selectedMode === "mission" && (
          <div className="rounded-3xl border border-emerald-400/40 bg-slate-950/90 p-4">
            <h3 className="mb-3 text-sm font-black uppercase tracking-wider text-emerald-300">
              Choose Mission
            </h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {MISSIONS.map((mission) => {
                const done = completedMissions.includes(mission.id);
                const active = selectedMissionId === mission.id;
                return (
                  <button
                    key={mission.id}
                    type="button"
                    onClick={() => selectMission(mission.id)}
                    className={`flex items-center justify-between rounded-2xl border p-3 text-left transition ${
                      active
                        ? "border-emerald-400 bg-emerald-950/60"
                        : "border-white/10 bg-slate-900/70 hover:border-white/30"
                    }`}
                  >
                    <div>
                      <div className="text-sm font-black text-white">
                        {mission.title}
                      </div>
                      <div className="text-xs text-slate-300">
                        {mission.description}
                      </div>
                    </div>
                    {done && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          data-testid="start-mode-button"
          onClick={() => startGame(selectedMode)}
          className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-green-600 px-10 py-3.5 text-lg font-black text-white shadow-xl hover:brightness-110 active:scale-95"
        >
          <Flame className="h-5 w-5" />
          START {selectedMode === "challenge40" ? "40s CHALLENGE" : selectedMode.toUpperCase()}
        </button>
      </div>
    </div>
  );
}
