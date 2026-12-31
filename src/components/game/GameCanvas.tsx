"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GameScene } from "@/components/game/GameScene";
import { Highway } from "@/components/game/Highway";
import { ProceduralCharacterMesh } from "@/components/game/ProceduralCharacterMesh";
import { getCharacterById } from "@/game/characters/characterRoster";
import type { GameSimulation } from "@/game/engine/GameSimulation";
import { getEnvironmentById } from "@/game/environments/environmentConfigs";
import { useGameStore } from "@/store/gameStore";

type ShowcaseAngle = "front" | "side" | "back" | "kick" | null;

function ShowcaseCamera({ angle }: { angle: ShowcaseAngle }) {
  const { camera } = useThree();

  useEffect(() => {
    if (angle === "front") {
      camera.position.set(0, 1.35, -3.5);
      camera.lookAt(0, 1.08, 0);
    } else if (angle === "side") {
      camera.position.set(3.4, 1.35, 0);
      camera.lookAt(0, 1.08, 0);
    } else if (angle === "back") {
      camera.position.set(0, 1.45, 3.5);
      camera.lookAt(0, 1.08, 0);
    } else if (angle === "kick") {
      camera.position.set(2.5, 1.35, -2.5);
      camera.lookAt(0, 1.05, 0);
    } else {
      // Menu camera: fit whole character + street scene behind it
      camera.position.set(0.9, 1.65, 5.2);
      camera.lookAt(-0.4, 1.15, -6);
    }
  }, [angle, camera]);

  return null;
}

function MenuBackgroundScene({ showcaseAngle }: { showcaseAngle: ShowcaseAngle }) {
  const selectedCharacter = useGameStore((s) => s.selectedCharacter);
  const selectedEnvironment = useGameStore((s) => s.selectedEnvironment);
  const character = getCharacterById(selectedCharacter);
  const env = getEnvironmentById(selectedEnvironment);
  const menuSimRef = useRef<GameSimulation | null>(null);

  return (
    <>
      <color attach="background" args={["#f97316"]} />
      <fog attach="fog" args={["#fb923c", 48, 155]} />
      <hemisphereLight args={["#fed7aa", "#475569", 0.95]} />
      <ambientLight intensity={0.45} />
      <directionalLight
        color="#fff7ed"
        position={[12, 24, 18]}
        intensity={1.55}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-10, 8, -16]} intensity={0.9} color="#fde68a" />

      <ShowcaseCamera angle={showcaseAngle} />

      {/* Full Street Scene behind Menu */}
      {!showcaseAngle ? (
        <Highway simRef={menuSimRef} environment={env} />
      ) : (
        <>
          <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[60, 60]} />
            <meshStandardMaterial color={env.roadColor} roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.25, 40]} />
            <meshStandardMaterial color={env.laneMarkingColor} />
          </mesh>
        </>
      )}

      <group position={[showcaseAngle ? 0 : 0.75, 0, showcaseAngle ? 0 : -0.6]}>
        <ProceduralCharacterMesh
          character={character}
          animState={showcaseAngle === "kick" ? "kick" : "idle"}
          freezeKickAt={showcaseAngle === "kick" ? 0.45 : undefined}
          scale={1.0}
          spinOnIdle={!showcaseAngle}
        />
      </group>
    </>
  );
}

export function GameCanvas({
  showcaseAngle = null,
}: {
  showcaseAngle?: ShowcaseAngle;
}) {
  const screen = useGameStore((s) => s.screen);
  const qualityLevel = useGameStore((s) => s.saveData.qualityLevel);
  const isGameplay =
    !showcaseAngle &&
    (screen === "playing" || screen === "paused" || screen === "gameOver");

  const dpr: [number, number] =
    qualityLevel === "high"
      ? [1, 2]
      : qualityLevel === "medium"
        ? [1, 1.5]
        : [0.75, 1];

  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        shadows={qualityLevel !== "low" ? "soft" : false}
        dpr={dpr}
        camera={{ position: [0.9, 1.65, 5.2], fov: 50, near: 0.2, far: 220 }}
        gl={{
          antialias: qualityLevel !== "low",
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
      >
        {isGameplay ? (
          <GameScene />
        ) : (
          <MenuBackgroundScene showcaseAngle={showcaseAngle} />
        )}
      </Canvas>
    </div>
  );
}
