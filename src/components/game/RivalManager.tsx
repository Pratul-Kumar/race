"use client";

import { Html } from "@react-three/drei";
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
    <group position={[rival.x, rival.y, rival.z]}>
      <group rotation={[spinX, spinY, 0]}>
        <ProceduralCharacterMesh
          character={cfg}
          animState={rival.kicked ? "fall" : rival.isTelegraphing ? "kick" : "run"}
          scale={0.95}
        />
      </group>

      {/* 0.6s Red "!" Kick Telegraph Warning */}
      {rival.isTelegraphing && !rival.kicked && (
        <Html position={[0, 2.7, 0]} center>
          <div className="animate-bounce rounded-full border-2 border-white bg-rose-600 px-3 py-0.5 text-xl font-black text-white shadow-lg">
            !
          </div>
        </Html>
      )}

      {/* Counter Comic "@#!?" Bubble + Star Particles */}
      {rival.kicked && rival.countered && (
        <>
          <Html position={[0, 2.6, 0]} center>
            <div className="rounded-2xl border-2 border-slate-950 bg-yellow-300 px-2.5 py-1 text-sm font-black text-slate-950 shadow-xl">
              {rival.comicBubble || "@#!?"}
            </div>
          </Html>
          {[
            [-0.8, 1.6, 0.3],
            [0.8, 1.9, -0.2],
            [0, 2.3, 0.4],
          ].map((pos, i) => (
            <mesh
              key={i}
              position={[
                pos[0] * (1 + rival.reactionTimer * 2),
                pos[1],
                pos[2],
              ]}
              rotation={[0, rival.reactionTimer * 10, 0]}
            >
              <octahedronGeometry args={[0.24, 0]} />
              <meshStandardMaterial
                color={i % 2 === 0 ? "#fde047" : "#fb923c"}
                emissive="#facc15"
                emissiveIntensity={0.8}
              />
            </mesh>
          ))}
        </>
      )}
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
  }>({ active: false, x: 0, z: -14, hit: false });

  useFrame(() => {
    const sim = simRef.current;
    if (!sim) return;
    setRivals(
      sim.rivals.filter((r) => r.kicked || r.z < sim.player.z + 0.8)
    );
    setCollectibles([...sim.collectibles]);
    setBossPos({
      active: sim.boss.active && sim.boss.health > 0,
      x: sim.boss.x,
      z: sim.boss.z,
      hit: sim.boss.hitFlashTimer > 0,
    });
  });

  const bossChar = getCharacterById(BOSS_CHALLENGE_CONFIG.characterId);

  return (
    <group>
      {rivals.map((r) => (
        <RivalUnit key={r.id} rival={r} />
      ))}

      {collectibles.map((c) => {
        if (c.kind === "shield") {
          return (
            <mesh
              key={c.id}
              position={[c.x, c.y, c.z]}
              rotation={[0, c.z * 0.2, 0]}
            >
              <torusGeometry args={[0.45, 0.14, 10, 18]} />
              <meshStandardMaterial
                color="#38bdf8"
                emissive="#0284c7"
                emissiveIntensity={0.75}
              />
            </mesh>
          );
        }
        if (c.kind === "chai_turbo") {
          return (
            <group key={c.id} position={[c.x, c.y, c.z]}>
              <mesh>
                <cylinderGeometry args={[0.32, 0.22, 0.55, 12]} />
                <meshStandardMaterial
                  color="#f97316"
                  emissive="#ea580c"
                  emissiveIntensity={0.75}
                />
              </mesh>
              <mesh position={[0, 0.42, 0]}>
                <sphereGeometry args={[0.18, 8, 8]} />
                <meshStandardMaterial color="#fef08a" emissive="#fde047" />
              </mesh>
            </group>
          );
        }
        return (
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
        );
      })}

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
