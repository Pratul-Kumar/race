"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import type { GameSimulation } from "@/game/engine/GameSimulation";
import type { EnvironmentConfig } from "@/types/game";

const SEGMENT_LENGTH = 36;
const SEGMENT_COUNT = 6;

interface HighwayProps {
  simRef: React.MutableRefObject<GameSimulation | null>;
  environment: EnvironmentConfig;
}

function EnvironmentSideProps({
  theme,
  side,
}: {
  theme: EnvironmentConfig["propTheme"];
  side: -1 | 1;
}) {
  const xPos = side * 8.2;

  switch (theme) {
    case "mumbai":
      return (
        <group position={[xPos, 0, 0]}>
          {/* Flyover pillar + tall coastal building */}
          <mesh position={[side * 1.4, 4.5, -8]}>
            <boxGeometry args={[3.5, 9, 4.5]} />
            <meshStandardMaterial color="#f97316" roughness={0.7} />
          </mesh>
          <mesh position={[side * 1.8, 6.2, 6]}>
            <boxGeometry args={[4, 12.4, 4]} />
            <meshStandardMaterial color="#64748b" roughness={0.6} />
          </mesh>
          {/* Roadside stall */}
          <mesh position={[-side * 1.2, 1.1, 0]}>
            <boxGeometry args={[1.8, 2.2, 2.4]} />
            <meshStandardMaterial color="#eab308" />
          </mesh>
          {/* Streetlamp */}
          <mesh position={[-side * 2.3, 2.6, -12]}>
            <cylinderGeometry args={[0.1, 0.12, 5.2, 8]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
        </group>
      );

    case "delhi":
      return (
        <group position={[xPos, 0, 0]}>
          {/* Sandstone Secretariat / India Gate style pillar */}
          <mesh position={[side * 1.2, 3.8, -6]}>
            <boxGeometry args={[2.6, 7.6, 2.8]} />
            <meshStandardMaterial color="#d97706" roughness={0.7} />
          </mesh>
          <mesh position={[side * 1.2, 7.9, -6]}>
            <sphereGeometry args={[1.2, 12, 8]} />
            <meshStandardMaterial color="#b45309" />
          </mesh>
          {/* Green tree */}
          <mesh position={[-side * 1.2, 1.6, 7]}>
            <cylinderGeometry args={[0.25, 0.3, 3.2, 8]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh position={[-side * 1.2, 3.8, 7]}>
            <sphereGeometry args={[1.6, 10, 10]} />
            <meshStandardMaterial color="#15803d" />
          </mesh>
        </group>
      );

    case "gaon":
      return (
        <group position={[xPos, 0, 0]}>
          {/* Village hut */}
          <mesh position={[side * 1.2, 1.2, -4]}>
            <boxGeometry args={[3.0, 2.4, 3.2]} />
            <meshStandardMaterial color="#fef3c7" />
          </mesh>
          <mesh position={[side * 1.2, 3.0, -4]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[2.5, 1.5, 4]} />
            <meshStandardMaterial color="#92400e" />
          </mesh>
          {/* Mustard field patch */}
          <mesh position={[side * 3.5, 0.2, 7]}>
            <boxGeometry args={[5.5, 0.4, 9]} />
            <meshStandardMaterial color="#eab308" />
          </mesh>
        </group>
      );

    case "pahadi":
      return (
        <group position={[xPos, 0, 0]}>
          {/* Pine trees & cliff rocks */}
          <mesh position={[-side * 0.8, 1.2, -6]}>
            <cylinderGeometry args={[0.2, 0.25, 2.4, 8]} />
            <meshStandardMaterial color="#713f12" />
          </mesh>
          <mesh position={[-side * 0.8, 3.5, -6]}>
            <coneGeometry args={[1.5, 3.6, 8]} />
            <meshStandardMaterial color="#14532d" />
          </mesh>
          <mesh position={[side * 2.5, 3.5, 5]}>
            <dodecahedronGeometry args={[3.8, 0]} />
            <meshStandardMaterial color="#475569" roughness={0.9} />
          </mesh>
        </group>
      );

    case "election":
      return (
        <group position={[xPos, 0, 0]}>
          {/* Rally stage & loudspeaker tower */}
          <mesh position={[side * 1.5, 2.0, -5]}>
            <boxGeometry args={[3.2, 4.0, 4.5]} />
            <meshStandardMaterial color="#7c3aed" />
          </mesh>
          <mesh position={[-side * 1.2, 3.2, 6]}>
            <cylinderGeometry args={[0.16, 0.2, 6.4, 8]} />
            <meshStandardMaterial color="#e2e8f0" />
          </mesh>
          {/* Campaign banner */}
          <mesh position={[-side * 1.2, 5.2, 6]}>
            <boxGeometry args={[0.2, 1.6, 3.2]} />
            <meshStandardMaterial
              color="#ff6b00"
              emissive="#ea580c"
              emissiveIntensity={0.35}
            />
          </mesh>
        </group>
      );
  }
}

export function Highway({ simRef, environment }: HighwayProps) {
  const segmentRefs = useRef<(THREE.Group | null)[]>([]);

  useFrame(() => {
    const playerZ = simRef.current?.player.z ?? 0;
    const baseSegment = Math.floor(-playerZ / SEGMENT_LENGTH);

    for (let i = 0; i < SEGMENT_COUNT; i++) {
      const seg = segmentRefs.current[i];
      if (!seg) continue;
      // Recycle segments cleanly ahead of player
      const segIndex = baseSegment - 1 + i;
      seg.position.z = -segIndex * SEGMENT_LENGTH;
    }
  });

  return (
    <group>
      {Array.from({ length: SEGMENT_COUNT }).map((_, idx) => (
        <group
          key={idx}
          ref={(el) => {
            segmentRefs.current[idx] = el;
          }}
          position={[0, 0, -idx * SEGMENT_LENGTH]}
        >
          {/* Ground terrain */}
          <mesh
            position={[0, -0.15, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            receiveShadow
          >
            <planeGeometry args={[90, SEGMENT_LENGTH]} />
            <meshStandardMaterial color={environment.groundColor} roughness={0.95} />
          </mesh>

          {/* Road surface (3 lanes = ~11.2m wide) */}
          <mesh
            position={[0, 0, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            receiveShadow
          >
            <planeGeometry args={[11.2, SEGMENT_LENGTH]} />
            <meshStandardMaterial color={environment.roadColor} roughness={0.85} />
          </mesh>

          {/* Road Shoulders */}
          <mesh position={[-6.1, 0.05, 0]}>
            <boxGeometry args={[1.0, 0.12, SEGMENT_LENGTH]} />
            <meshStandardMaterial color={environment.shoulderColor} />
          </mesh>
          <mesh position={[6.1, 0.05, 0]}>
            <boxGeometry args={[1.0, 0.12, SEGMENT_LENGTH]} />
            <meshStandardMaterial color={environment.shoulderColor} />
          </mesh>

          {/* Dashed Lane Dividers */}
          {[-1.6, 1.6].map((laneLineX) =>
            [-12, -4, 4, 12].map((dashZ) => (
              <mesh
                key={`${laneLineX}_${dashZ}`}
                position={[laneLineX, 0.02, dashZ]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <planeGeometry args={[0.18, 4.2]} />
                <meshStandardMaterial color={environment.laneMarkingColor} />
              </mesh>
            ))
          )}

          {/* Environment Props Left & Right */}
          <EnvironmentSideProps theme={environment.propTheme} side={-1} />
          <EnvironmentSideProps theme={environment.propTheme} side={1} />
        </group>
      ))}
    </group>
  );
}
