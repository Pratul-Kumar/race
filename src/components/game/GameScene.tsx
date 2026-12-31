"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GameCamera } from "@/components/game/GameCamera";
import { Highway } from "@/components/game/Highway";
import { ProceduralCharacterMesh } from "@/components/game/ProceduralCharacterMesh";
import { RivalManager } from "@/components/game/RivalManager";
import { TrafficManager } from "@/components/game/TrafficManager";
import { getCharacterById } from "@/game/characters/characterRoster";
import { GAMEPLAY_CONFIG } from "@/game/config/gameplayConfig";
import { GameSimulation } from "@/game/engine/GameSimulation";
import { getEnvironmentById } from "@/game/environments/environmentConfigs";
import { useGameStore } from "@/store/gameStore";
import type { AnimationState } from "@/types/game";

export type GameInputAction =
  | "left"
  | "right"
  | "jump"
  | "slide"
  | "kick"
  | "pause";

const inputListeners = new Set<(action: GameInputAction) => void>();

export function dispatchGameInput(action: GameInputAction): void {
  inputListeners.forEach((fn) => fn(action));
}

export function GameScene() {
  const screen = useGameStore((s) => s.screen);
  const selectedCharacter = useGameStore((s) => s.selectedCharacter);
  const selectedEnvironment = useGameStore((s) => s.selectedEnvironment);
  const selectedMode = useGameStore((s) => s.selectedMode);
  const selectedMissionId = useGameStore((s) => s.selectedMissionId);
  const runId = useGameStore((s) => s.runId);
  const qualityLevel = useGameStore((s) => s.saveData.qualityLevel);
  const updateHud = useGameStore((s) => s.updateHud);
  const finishRun = useGameStore((s) => s.finishRun);
  const pauseGame = useGameStore((s) => s.pauseGame);
  const resumeGame = useGameStore((s) => s.resumeGame);

  const character = getCharacterById(selectedCharacter);
  const environment = getEnvironmentById(selectedEnvironment);

  const simRef = useRef<GameSimulation | null>(null);
  const playerGroupRef = useRef<THREE.Group>(null);
  const [animState, setAnimState] = useState<AnimationState>("run");
  const [kickSide, setKickSide] = useState<"left" | "right">("right");
  const [landingSquash, setLandingSquash] = useState(0);
  const [leanAngle, setLeanAngle] = useState(0);
  const [playerSpeed, setPlayerSpeed] = useState(18.75);
  const [shieldActive, setShieldActive] = useState(false);
  const [turboActive, setTurboActive] = useState(false);

  useEffect(() => {
    const sim = new GameSimulation(
      selectedCharacter,
      selectedEnvironment,
      selectedMode,
      selectedMissionId,
      {
        onHudSync: () => {
          updateHud({
            score: Math.floor(sim.score),
            distance: Math.floor(sim.distance),
            timeRemaining: sim.timeRemaining,
            elapsedTime: sim.elapsedTime,
            kicks: sim.kicks,
            dodges: sim.dodges,
            combo: sim.combo,
            maxCombo: sim.maxCombo,
            health: sim.player.health,
            maxHealth: sim.player.maxHealth,
            bossHealth: sim.boss.health,
            bossMaxHealth: sim.boss.maxHealth,
            calloutText: sim.calloutText,
            calloutId: sim.calloutId,
            missionProgress: sim.getMissionProgress(),
            missionTarget: sim.mission.targetValue,
            rank: sim.rank,
            speedKmh: Math.round(
              sim.player.speed * GAMEPLAY_CONFIG.speed.kmhPerWorldUnit
            ),
            shieldActive: sim.player.shieldActive,
            turboTimer: sim.player.turboTimer,
            countdown: Math.ceil(sim.countdownTimer / 0.5),
            bossIntroActive: sim.bossIntroTimer > 0,
          });
        },
        onFinish: (result) => {
          finishRun(result);
        },
      }
    );
    simRef.current = sim;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runId]);

  useEffect(() => {
    const handleAction = (action: GameInputAction) => {
      const currentScreen = useGameStore.getState().screen;
      if (action === "pause") {
        if (currentScreen === "playing") pauseGame();
        else if (currentScreen === "paused") resumeGame();
        return;
      }
      if (currentScreen !== "playing" || !simRef.current) return;

      switch (action) {
        case "left":
          simRef.current.moveLeft();
          break;
        case "right":
          simRef.current.moveRight();
          break;
        case "jump":
          simRef.current.jump();
          break;
        case "slide":
          simRef.current.slide();
          break;
        case "kick":
          simRef.current.triggerKick();
          break;
      }
    };

    inputListeners.add(handleAction);

    const onKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName.toLowerCase();
      if (
        activeTag === "input" ||
        activeTag === "textarea" ||
        activeTag === "select"
      ) {
        return;
      }

      const currentScreen = useGameStore.getState().screen;
      if (currentScreen !== "playing" && currentScreen !== "paused") return;

      if (
        [
          "ArrowLeft",
          "ArrowRight",
          "ArrowUp",
          "ArrowDown",
          "Space",
          " ",
        ].includes(e.key)
      ) {
        e.preventDefault();
      }

      switch (e.key) {
        case "ArrowLeft":
        case "a":
        case "A":
          handleAction("left");
          break;
        case "ArrowRight":
        case "d":
        case "D":
          handleAction("right");
          break;
        case "ArrowUp":
        case "w":
        case "W":
          handleAction("jump");
          break;
        case "ArrowDown":
        case "s":
        case "S":
          handleAction("slide");
          break;
        case " ":
        case "Spacebar":
          handleAction("kick");
          break;
        case "Escape":
          handleAction("pause");
          break;
      }
    };

    window.addEventListener("keydown", onKeyDown, { passive: false });
    return () => {
      inputListeners.delete(handleAction);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [pauseGame, resumeGame]);

  useFrame((_, dt) => {
    const sim = simRef.current;
    if (!sim) return;

    if (screen === "playing") {
      sim.update(dt);
    }

    if (playerGroupRef.current) {
      playerGroupRef.current.position.set(
        sim.player.x,
        sim.player.y,
        sim.player.z
      );
      playerGroupRef.current.visible =
        sim.player.invulnTimer <= 0 ||
        Math.floor(sim.player.invulnTimer * 16) % 2 === 0;
    }

    if (sim.player.animState !== animState) {
      setAnimState(sim.player.animState);
    }
    if (sim.player.kickSide !== kickSide) {
      setKickSide(sim.player.kickSide);
    }
    const nextSquash =
      sim.player.landingTimer > 0
        ? sim.player.landingTimer / GAMEPLAY_CONFIG.jump.landingSquashDuration
        : 0;
    if (Math.abs(nextSquash - landingSquash) > 0.05) {
      setLandingSquash(nextSquash);
    }
    if (Math.abs(sim.player.leanAngle - leanAngle) > 0.02) {
      setLeanAngle(sim.player.leanAngle);
    }
    if (Math.abs(sim.player.speed - playerSpeed) > 0.25) {
      setPlayerSpeed(sim.player.speed);
    }
    if (sim.player.shieldActive !== shieldActive) {
      setShieldActive(sim.player.shieldActive);
    }
    const isTurbo = sim.player.turboTimer > 0;
    if (isTurbo !== turboActive) {
      setTurboActive(isTurbo);
    }
  });

  return (
    <>
      <color attach="background" args={["#f97316"]} />
      <fog attach="fog" args={["#fb923c", 48, 155]} />

      <hemisphereLight args={["#fed7aa", "#475569", 0.95]} />
      <directionalLight
        color="#fff7ed"
        position={[12, 24, 18]}
        intensity={1.55}
        castShadow={qualityLevel !== "low"}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />
      {/* Warm rim light from front-left to separate character silhouette */}
      <directionalLight
        color="#fde68a"
        position={[-10, 8, -16]}
        intensity={0.95}
      />

      <GameCamera simRef={simRef} environment={environment} />
      <Highway simRef={simRef} environment={environment} />
      <TrafficManager simRef={simRef} />
      <RivalManager simRef={simRef} />

      <group ref={playerGroupRef}>
        <ProceduralCharacterMesh
          character={character}
          animState={animState}
          kickSide={kickSide}
          landingSquash={landingSquash}
          leanAngle={leanAngle}
          shieldActive={shieldActive}
          turboActive={turboActive}
          speed={playerSpeed}
        />
      </group>
    </>
  );
}
