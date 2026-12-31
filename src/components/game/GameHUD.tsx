"use client";

import {
  Flame,
  Gauge,
  Pause,
  Shield,
  Volume2,
  VolumeX,
  Vote,
  Zap,
} from "lucide-react";
import { BOSS_CHALLENGE_CONFIG, MISSIONS } from "@/game/missions/missionConfigs";
import { useGameStore } from "@/store/gameStore";

export function GameHUD() {
  const hud = useGameStore((s) => s.hud);
  const selectedMode = useGameStore((s) => s.selectedMode);
  const selectedMissionId = useGameStore((s) => s.selectedMissionId);
  const muted = useGameStore((s) => s.saveData.audioSettings.muted);
  const updateAudioSettings = useGameStore((s) => s.updateAudioSettings);
  const pauseGame = useGameStore((s) => s.pauseGame);

  const mission =
    MISSIONS.find((m) => m.id === selectedMissionId) ?? MISSIONS[0];
  const distanceProgressPct = Math.min(100, (hud.distance % 1000) / 10);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-5">
      {/* Top Bar */}
      <div className="flex flex-col gap-2">
        {/* Top Distance Progress Bar */}
        <div className="mx-auto w-full max-w-md rounded-full border border-white/15 bg-slate-950/75 p-1 backdrop-blur-md">
          <div className="flex items-center justify-between px-2 text-[10px] font-black uppercase tracking-wider text-amber-200">
            <span>Rank #{hud.rank} / 8</span>
            <span>{hud.distance}m Highway</span>
            <span>{hud.speedKmh} km/h</span>
          </div>
          <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-orange-500 via-amber-400 to-emerald-400 transition-all"
              style={{ width: `${distanceProgressPct}%` }}
            />
          </div>
        </div>

        <div className="flex items-start justify-between gap-3">
          {/* Left: Score, Speed, 3-Vote Chori Icons, Power-ups */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3 rounded-2xl border-2 border-amber-400/60 bg-slate-950/80 px-4 py-2 backdrop-blur-md shadow-lg">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  Score
                </div>
                <div
                  data-testid="hud-score"
                  className="text-2xl font-black tabular-nums text-white sm:text-3xl"
                >
                  {hud.score.toLocaleString()}
                </div>
              </div>
              <div className="h-8 w-px bg-white/15" />
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-orange-300">
                  Laat
                </div>
                <div
                  data-testid="hud-kicks"
                  className="text-lg font-extrabold tabular-nums text-white sm:text-xl"
                >
                  {hud.kicks}
                </div>
              </div>
              <div className="hidden h-8 w-px bg-white/15 sm:block" />
              <div className="hidden items-center gap-1 sm:flex">
                <Gauge className="h-4 w-4 text-sky-400" />
                <span className="text-sm font-black tabular-nums text-sky-200">
                  {hud.speedKmh}
                </span>
              </div>
            </div>

            {/* 3-Vote Chori Icons + Shield / Chai Turbo Badges */}
            <div className="flex items-center gap-2 pl-1">
              <div className="flex items-center gap-1 rounded-full bg-slate-950/75 px-2.5 py-1 border border-white/15">
                <span className="text-[10px] font-black uppercase text-amber-300 mr-1">
                  Votes
                </span>
                {Array.from({ length: hud.maxHealth }).map((_, idx) => (
                  <Vote
                    key={idx}
                    className={`h-5 w-5 transition-transform ${
                      idx < hud.health
                        ? "text-emerald-400 drop-shadow"
                        : "text-slate-600 scale-90"
                    }`}
                  />
                ))}
              </div>

              {hud.shieldActive && (
                <div className="flex items-center gap-1 rounded-full border border-sky-400 bg-sky-950/85 px-2.5 py-1 text-[11px] font-black text-sky-300">
                  <Shield className="h-3.5 w-3.5" />
                  SHIELD
                </div>
              )}

              {hud.turboTimer > 0 && (
                <div className="flex items-center gap-1 rounded-full border border-orange-400 bg-orange-950/85 px-2.5 py-1 text-[11px] font-black text-orange-300 animate-pulse">
                  <Flame className="h-3.5 w-3.5" />
                  CHAI TURBO
                </div>
              )}
            </div>
          </div>

          {/* Center: Mode Timer / Boss Bar / Mission Bar */}
          <div className="flex flex-col items-center gap-2">
            {selectedMode === "challenge40" && (
              <div
                data-testid="hud-timer"
                className={`rounded-2xl border-2 px-5 py-2 text-center backdrop-blur-md shadow-lg ${
                  hud.timeRemaining <= 10
                    ? "border-rose-500 bg-rose-950/85 animate-pulse"
                    : "border-amber-400 bg-slate-950/80"
                }`}
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-200">
                  40s Challenge
                </div>
                <div className="text-2xl font-black tabular-nums text-white">
                  {Math.ceil(hud.timeRemaining)}s
                </div>
              </div>
            )}

            {selectedMode === "mission" && (
              <div className="rounded-2xl border-2 border-emerald-400/70 bg-slate-950/85 px-4 py-2 text-center backdrop-blur-md shadow-lg min-w-[180px]">
                <div className="text-xs font-extrabold text-emerald-300">
                  {mission.title}
                </div>
                <div className="text-[11px] text-slate-200">
                  {hud.missionProgress} / {hud.missionTarget}
                </div>
                <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-400 to-lime-400 transition-all"
                    style={{
                      width: `${Math.min(
                        100,
                        (hud.missionProgress / Math.max(1, hud.missionTarget)) *
                          100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {selectedMode === "boss" && (
              <div
                data-testid="boss-health-bar"
                className="rounded-2xl border-2 border-rose-500 bg-slate-950/85 px-4 py-2 text-center backdrop-blur-md shadow-lg min-w-[210px]"
              >
                <div className="text-xs font-black uppercase tracking-wide text-rose-400">
                  BOSS: {BOSS_CHALLENGE_CONFIG.name}
                </div>
                <div className="mt-1 h-3 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full bg-gradient-to-r from-rose-600 via-orange-500 to-amber-400 transition-all"
                    style={{
                      width: `${Math.max(
                        0,
                        (hud.bossHealth / Math.max(1, hud.bossMaxHealth)) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Right: Combo & Controls */}
          <div className="flex items-center gap-2 pointer-events-auto">
            {hud.combo > 1 && (
              <div className="flex items-center gap-1 rounded-xl border-2 border-yellow-400 bg-gradient-to-r from-orange-600 to-rose-600 px-3 py-1.5 shadow-lg animate-pop-in">
                <Zap className="h-4 w-4 fill-yellow-300 text-yellow-200" />
                <span className="text-sm font-black text-white">
                  {hud.combo}x LAAT
                </span>
              </div>
            )}

            <button
              type="button"
              aria-label={muted ? "Unmute sound" : "Mute sound"}
              onClick={() => updateAudioSettings({ muted: !muted })}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-slate-950/80 text-white hover:bg-slate-800 active:scale-95"
            >
              {muted ? (
                <VolumeX className="h-5 w-5 text-rose-400" />
              ) : (
                <Volume2 className="h-5 w-5 text-emerald-400" />
              )}
            </button>

            <button
              type="button"
              data-testid="pause-button"
              aria-label="Pause game"
              onClick={pauseGame}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-slate-950/80 text-white hover:bg-slate-800 active:scale-95"
            >
              <Pause className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Upper-Third Countdown / Boss Cutaway / Compact Fast-Fading Callout */}
      <div className="flex flex-col items-center justify-start gap-2 pt-1">
        {hud.bossIntroActive && (
          <div className="animate-pop-in rounded-2xl border-2 border-rose-500 bg-slate-950/90 px-6 py-3 text-center shadow-2xl">
            <div className="text-[11px] font-black uppercase tracking-widest text-rose-400">
              Boss Cutaway Intro
            </div>
            <div className="text-2xl font-black text-white sm:text-3xl">
              {BOSS_CHALLENGE_CONFIG.name}
            </div>
          </div>
        )}

        {!hud.bossIntroActive && hud.countdown > 0 && (
          <div className="animate-pop-in text-6xl font-black italic text-amber-300 drop-shadow-[0_6px_24px_rgba(249,115,22,0.9)]">
            {hud.countdown}
          </div>
        )}

        {hud.calloutText && hud.countdown === 0 && (
          <div
            key={hud.calloutId}
            data-testid="meme-callout"
            className="animate-callout rounded-xl border border-yellow-300/90 bg-gradient-to-r from-orange-500/95 via-rose-500/95 to-amber-500/95 px-4 py-1 text-center text-sm font-black uppercase tracking-wider text-white shadow-lg sm:text-base"
          >
            {hud.calloutText}
          </div>
        )}
      </div>

      <div className="flex-1" />

      {/* Bottom Desktop Hint */}
      <div className="hidden justify-center sm:flex">
        <div className="rounded-full bg-slate-950/60 px-4 py-1 text-xs font-semibold text-slate-300 backdrop-blur-sm">
          ← → Steer (4 Lanes) • ↑ Jump • ↓ Slide • SPACE Kick / Counter • ESC Pause
        </div>
      </div>
    </div>
  );
}
