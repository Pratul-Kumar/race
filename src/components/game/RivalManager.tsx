"use client";

import { useFrame } from "@react-three/fiber";
import { useState } from "react";
import { ProceduralCharacterMesh } from "@/components/game/ProceduralCharacterMesh";
import { getCharacterById } from "@/game/characters/characterRoster";
import type { GameSimulation } from "@/game/engine/GameSimulation";
import { BOSS_CHALLENGE_CONFIG } from "@/game/missions/missionConfigs";
import type { CollectibleEntity, RivalEntity } from "@/types/game";

interface RivalManagerProps {
  simRef: React.MutableRefObject<GameSimulation | null>;
}

function RivalUnit({ rival }: { rival: RivalEntity }) {
  const cfg = getCharacterById(rival.characterId);
  const spinX = rival.kicked ? rival.reactionTimer * rival.rotSpin : 0;
  const spinY = rival.kicked ? rival.reactionTimer * rival.rotSpin * 0.7 : 0;

  return (
    <group
      position={[rival.x, rival.y, rival.z]}
      rotation={[spinX, spinY, 0]}
    >
      <ProceduralCharacterMesh
        character={cfg}
        animState={rival.kicked ? "fall" : "run"}
        scale={0.95}
      />
    </group>
  );
}

export function RivalManager({ simRef }: RivalManagerProps) {
  const [rivals, setRivals] = useState<RivalEntity[]>([]);
  const [collectibles, setCollectibles] = useState<CollectibleEntity[]>([]);
  const [bossPos, setBossPos] = useState<{
    active: boolean;
    x: number;
    z: number;
    hit: boolean;
  }>({ active: false, x: 0, z: -15, hit: false });

  useFrame(({ clock }) => {
    const sim = simRef.current;
    if (!sim) return;
    setRivals([...sim.rivals]);
    setCollectibles([...sim.collectibles]);
    setBossPos({
      active: sim.boss.active && sim.boss.health > 0,
      x: sim.boss.x,
      z: sim.boss.z,
      hit: sim.boss.hitFlashTimer > 0,
    });
    void clock;
  });

  const bossChar = getCharacterById(BOSS_CHALLENGE_CONFIG.characterId);

  return (
    <group>
      {rivals.map((r) => (
        <RivalUnit key={r.id} rival={r} />
      ))}

      {collectibles.map((c) => (
        <mesh
          key={c.id}
          position={[c.x, c.y, c.z]}
          rotation={[0, c.z * 0.3, 0]}
        >
          {c.kind === "ladoo" ? (
            <sphereGeometry args={[0.38, 10, 10]} />
          ) : (
            <cylinderGeometry args={[0.35, 0.35, 0.12, 12]} />
          )}
          <meshStandardMaterial
            color={c.kind === "ladoo" ? "#f97316" : "#facc15"}
            emissive={c.kind === "ladoo" ? "#ea580c" : "#eab308"}
            emissiveIntensity={0.45}
            metalness={0.5}
          />
        </mesh>
      ))}

      {bossPos.active && (
        <group position={[bossPos.x, 0, bossPos.z]}>
          <ProceduralCharacterMesh
            character={bossChar}
            animState={bossPos.hit ? "hit" : "run"}
            isBoss
          />
        </group>
      )}
    </group>
  );
}
