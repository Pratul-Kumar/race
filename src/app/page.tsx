"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { CharacterSelector } from "@/components/game/CharacterSelector";
import { CreditsModal } from "@/components/game/CreditsModal";
import { EnvironmentSelector } from "@/components/game/EnvironmentSelector";
import { GameHUD } from "@/components/game/GameHUD";
import { GameOverScreen } from "@/components/game/GameOverScreen";
import { MainMenu } from "@/components/game/MainMenu";
import { MobileControls } from "@/components/game/MobileControls";
import { ModeSelector } from "@/components/game/ModeSelector";
import { PauseMenu } from "@/components/game/PauseMenu";
import { SettingsModal } from "@/components/game/SettingsModal";
import { useGameStore } from "@/store/gameStore";

const GameCanvas = dynamic(
  () => import("@/components/game/GameCanvas").then((m) => m.GameCanvas),
  { ssr: false }
);

type ShowcaseAngle = "front" | "side" | "back" | "kick" | null;

export default function HomePage() {
  const screen = useGameStore((s) => s.screen);
  const hydrateSave = useGameStore((s) => s.hydrateSave);
  const [showcaseAngle] = useState<ShowcaseAngle>(() => {
    if (typeof window === "undefined") return null;
    const angle = new URLSearchParams(window.location.search).get("showcase");
    if (
      angle === "front" ||
      angle === "side" ||
      angle === "back" ||
      angle === "kick"
    ) {
      return angle;
    }
    return null;
  });

  useEffect(() => {
    hydrateSave();
  }, [hydrateSave]);

  return (
    <main className="relative h-full w-full overflow-hidden bg-slate-950">
      <GameCanvas showcaseAngle={showcaseAngle} />

      {!showcaseAngle && (
        <>
          {screen === "menu" && <MainMenu />}
          {screen === "characterSelect" && <CharacterSelector />}
          {screen === "environmentSelect" && <EnvironmentSelector />}
          {screen === "modeSelect" && <ModeSelector />}
          {screen === "settings" && <SettingsModal />}
          {screen === "credits" && <CreditsModal />}

          {screen === "playing" && (
            <>
              <GameHUD />
              <MobileControls />
            </>
          )}

          {screen === "paused" && (
            <>
              <GameHUD />
              <PauseMenu />
            </>
          )}

          {screen === "gameOver" && <GameOverScreen />}
        </>
      )}
    </main>
  );
}
