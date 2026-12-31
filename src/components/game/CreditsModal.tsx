"use client";

import { ArrowLeft } from "lucide-react";
import { useEffect } from "react";
import { SKETCHFAB_MODELS } from "@/game/assets/modelRegistry";
import { memeAudio } from "@/game/audio/MemeAudioEngine";
import { useGameStore } from "@/store/gameStore";

export function CreditsModal() {
  const setScreen = useGameStore((s) => s.setScreen);

  useEffect(() => {
    memeAudio.play("credits");
  }, []);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md">
      <div className="animate-pop-in max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-3xl border-2 border-amber-400/50 bg-slate-900 p-6 text-center shadow-2xl">
        <h2 className="text-2xl font-black text-amber-400">NETAJI RUSH</h2>
        <p className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-400">
          Choose Your Neta. Rule The Highway!
        </p>

        <div className="mt-4 space-y-2 text-xs text-slate-300">
          <p>
            An original 3D Indian political satire arcade highway runner built
            with Next.js, Three.js, React Three Fiber, TypeScript, and Web Audio
            API.
          </p>
          <p className="rounded-xl bg-slate-800/80 p-3 text-slate-400">
            All characters, vehicles, environments, and meme sound effects are
            original fictional satire created for entertainment purposes only.
          </p>
        </div>

        <div className="mt-4 rounded-2xl border border-white/10 bg-slate-950/70 p-3 text-left">
          <div className="mb-2 text-[11px] font-black uppercase tracking-wider text-amber-300">
            Sketchfab 3D Model Attributions
          </div>
          <ul className="space-y-1 text-[11px] text-slate-300">
            {SKETCHFAB_MODELS.map((m) => (
              <li key={m.key} className="flex items-center justify-between gap-2">
                <a
                  href={m.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-sky-300 hover:underline"
                >
                  {m.title}
                </a>
                <span className="text-slate-400">by {m.author}</span>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={() => setScreen("menu")}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-2.5 text-sm font-black text-slate-950 hover:bg-amber-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Menu
        </button>
      </div>
    </div>
  );
}
