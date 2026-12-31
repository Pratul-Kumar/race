"use client";

import { ArrowLeft, Volume2 } from "lucide-react";
import { useGameStore } from "@/store/gameStore";
import type { QualityLevel } from "@/types/game";

export function SettingsModal() {
  const audio = useGameStore((s) => s.saveData.audioSettings);
  const qualityLevel = useGameStore((s) => s.saveData.qualityLevel);
  const updateAudioSettings = useGameStore((s) => s.updateAudioSettings);
  const setQualityLevel = useGameStore((s) => s.setQualityLevel);
  const setScreen = useGameStore((s) => s.setScreen);

  return (
    <div
      data-testid="settings-modal"
      className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
    >
      <div className="animate-pop-in w-full max-w-md rounded-3xl border-2 border-white/20 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-2xl font-black text-white">
            <Volume2 className="h-6 w-6 text-amber-400" />
            Settings
          </h2>
          <button
            type="button"
            onClick={() => setScreen("menu")}
            className="flex items-center gap-1 rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
        </div>

        <div className="mt-5 flex flex-col gap-4">
          {/* Master Volume */}
          <div>
            <div className="flex justify-between text-xs font-bold text-slate-300">
              <span>Master Volume</span>
              <span>{Math.round(audio.masterVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={audio.masterVolume}
              onChange={(e) =>
                updateAudioSettings({ masterVolume: Number(e.target.value) })
              }
              className="mt-1 w-full accent-orange-500"
            />
          </div>

          {/* SFX Volume */}
          <div>
            <div className="flex justify-between text-xs font-bold text-slate-300">
              <span>Meme & Kick SFX</span>
              <span>{Math.round(audio.sfxVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={audio.sfxVolume}
              onChange={(e) =>
                updateAudioSettings({ sfxVolume: Number(e.target.value) })
              }
              className="mt-1 w-full accent-orange-500"
            />
          </div>

          {/* Music Volume */}
          <div>
            <div className="flex justify-between text-xs font-bold text-slate-300">
              <span>Arcade Music</span>
              <span>{Math.round(audio.musicVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={audio.musicVolume}
              onChange={(e) =>
                updateAudioSettings({ musicVolume: Number(e.target.value) })
              }
              className="mt-1 w-full accent-orange-500"
            />
          </div>

          {/* Toggles */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            <button
              type="button"
              onClick={() => updateAudioSettings({ muted: !audio.muted })}
              className={`rounded-xl py-2 text-xs font-black ${
                audio.muted
                  ? "bg-rose-600 text-white"
                  : "bg-slate-800 text-slate-200"
              }`}
            >
              {audio.muted ? "Muted" : "Sound On"}
            </button>

            <button
              type="button"
              onClick={() =>
                updateAudioSettings({ musicEnabled: !audio.musicEnabled })
              }
              className={`rounded-xl py-2 text-xs font-black ${
                audio.musicEnabled
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-800 text-slate-400"
              }`}
            >
              Music: {audio.musicEnabled ? "ON" : "OFF"}
            </button>

            <button
              type="button"
              onClick={() =>
                updateAudioSettings({ sfxEnabled: !audio.sfxEnabled })
              }
              className={`rounded-xl py-2 text-xs font-black ${
                audio.sfxEnabled
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-800 text-slate-400"
              }`}
            >
              SFX: {audio.sfxEnabled ? "ON" : "OFF"}
            </button>
          </div>

          {/* Graphics Quality */}
          <div className="pt-2">
            <div className="mb-2 text-xs font-bold uppercase text-slate-400">
              Graphics Quality
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(["low", "medium", "high"] as QualityLevel[]).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setQualityLevel(q)}
                  className={`rounded-xl py-2 text-xs font-black uppercase ${
                    qualityLevel === q
                      ? "bg-amber-400 text-slate-950"
                      : "bg-slate-800 text-slate-300"
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
