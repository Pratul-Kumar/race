"use client";

import { Canvas } from "@react-three/fiber";
import { GameScene } from "@/components/game/GameScene";
import { ProceduralCharacterMesh } from "@/components/game/ProceduralCharacterMesh";
import { getCharacterById } from "@/game/characters/characterRoster";
import { getEnvironmentById } from "@/game/environments/environmentConfigs";
import { useGameStore } from "@/store/gameStore";

function MenuBackgroundScene() {
  const selectedCharacter = useGameStore((s) => s.selectedCharacter);
  const selectedEnvironment = useGameStore((s) => s.selectedEnvironment);
  const character = getCharacterById(selectedCharacter);
  const env = getEnvironmentById(selectedEnvironment);

  return (
    <>
      <color attach="background" args={[env.skyTopColor]} />
      <fog attach="fog" args={[env.fogColor, 18, 60]} />
      <ambientLight intensity={0.9} />
      <directionalLight position={[6, 12, 8]} intensity={1.3} />

      {/* Ground */}
      <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color={env.roadColor} />
      </mesh>
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.25, 40]} />
        <meshStandardMaterial color={env.laneMarkingColor} />
      </mesh>

      <group position={[0, 0, 0]}>
        <ProceduralCharacterMesh
          character={character}
          animState="idle"
          scale={1.35}
          spinOnIdle
        />
      </group>
    </>
  );
}

export function GameCanvas() {
  const screen = useGameStore((s) => s.screen);
  const qualityLevel = useGameStore((s) => s.saveData.qualityLevel);
  const isGameplay =
    screen === "playing" || screen === "paused" || screen === "gameOver";

  const dpr: [number, number] =
    qualityLevel === "high"
      ? [1, 2]
      : qualityLevel === "medium"
        ? [1, 1.5]
        : [0.75, 1];

  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        shadows={qualityLevel !== "low"}
        dpr={dpr}
        camera={{ position: [0, 3.2, 6.5], fov: 55, near: 0.2, far: 180 }}
        gl={{ antialias: qualityLevel !== "low", powerPreference: "high-performance" }}
      >
        {isGameplay ? <GameScene /> : <MenuBackgroundScene />}
      </Canvas>
    </div>
  );
}
