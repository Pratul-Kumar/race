"use client";

import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import * as THREE from "three";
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
          opacity={rival.kicked ? rival.opacity : 1}
          speed={rival.speed}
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

function SpinningPickup({ c }: { c: CollectibleEntity }) {
  const ref = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.rotation.y = t * 3.6 + c.id * 0.5;
    ref.current.position.y = c.y + Math.sin(t * 4.5 + c.id) * 0.14;
  });

  if (c.kind === "shield") {
    return (
      <group ref={ref} position={[c.x, c.y, c.z]}>
        <mesh>
          <torusGeometry args={[0.45, 0.14, 10, 18]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0ea5e9"
            emissiveIntensity={1.2}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.26, 10, 10]} />
          <meshBasicMaterial color="#bae6fd" transparent opacity={0.45} />
        </mesh>
      </group>
    );
  }
  if (c.kind === "chai_turbo") {
    return (
      <group ref={ref} position={[c.x, c.y, c.z]}>
        <mesh>
          <cylinderGeometry args={[0.32, 0.22, 0.55, 12]} />
          <meshStandardMaterial
            color="#f97316"
            emissive="#fb923c"
            emissiveIntensity={1.2}
          />
        </mesh>
        <mesh position={[0, 0.42, 0]}>
          <sphereGeometry args={[0.2, 10, 10]} />
          <meshBasicMaterial color="#fef08a" />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.48, 0.04, 8, 16]} />
          <meshBasicMaterial color="#fde047" transparent opacity={0.65} />
        </mesh>
      </group>
    );
  }
  return (
    <group ref={ref} position={[c.x, c.y, c.z]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        {c.kind === "ladoo" ? (
          <sphereGeometry args={[0.36, 12, 12]} />
        ) : (
          <cylinderGeometry args={[0.36, 0.36, 0.12, 16]} />
        )}
        <meshStandardMaterial
          color={c.kind === "ladoo" ? "#fb923c" : "#facc15"}
          emissive={c.kind === "ladoo" ? "#f97316" : "#eab308"}
          emissiveIntensity={1.0}
          metalness={0.55}
          roughness={0.25}
        />
      </mesh>
      <mesh>
        <torusGeometry args={[0.44, 0.03, 6, 16]} />
        <meshBasicMaterial color="#fef08a" transparent opacity={0.5} />
      </mesh>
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

      {collectibles.map((c) => (
        <SpinningPickup key={c.id} c={c} />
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
