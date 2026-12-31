"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { SafeGLBModel } from "@/components/game/GLBModel";
import type { GameSimulation } from "@/game/engine/GameSimulation";
import type { EnvironmentConfig } from "@/types/game";

const SEGMENT_LENGTH = 36;
const SEGMENT_COUNT = 6;

interface HighwayProps {
  simRef: React.MutableRefObject<GameSimulation | null>;
  environment: EnvironmentConfig;
}

function SunsetSkyDome({
  topColor,
  bottomColor,
  simRef,
}: {
  topColor: string;
  bottomColor: string;
  simRef: React.MutableRefObject<GameSimulation | null>;
}) {
  const domeRef = useRef<THREE.Group>(null);

  const skyShader = useMemo(
    () => ({
      uniforms: {
        topColor: { value: new THREE.Color(topColor) },
        bottomColor: { value: new THREE.Color(bottomColor) },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = position;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 bottomColor;
        varying vec3 vWorldPos;
        void main() {
          float h = clamp(normalize(vWorldPos).y * 1.4 + 0.1, 0.0, 1.0);
          gl_FragColor = vec4(mix(bottomColor, topColor, h), 1.0);
        }
      `,
    }),
    [topColor, bottomColor]
  );

  useFrame(() => {
    if (domeRef.current && simRef.current) {
      domeRef.current.position.z = simRef.current.player.z;
    }
  });

  return (
    <group ref={domeRef}>
      <mesh>
        <sphereGeometry args={[145, 24, 16]} />
        <shaderMaterial
          args={[skyShader]}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>
      {/* Glowing Golden-Hour Sun */}
      <mesh position={[18, 28, -110]}>
        <sphereGeometry args={[11, 20, 20]} />
        <meshBasicMaterial color="#fde047" />
      </mesh>
      <mesh position={[18, 28, -112]}>
        <sphereGeometry args={[16, 20, 20]} />
        <meshBasicMaterial color="#fb923c" transparent opacity={0.35} />
      </mesh>
    </group>
  );
}

function RoadsideProps({
  theme,
  side,
}: {
  theme: EnvironmentConfig["propTheme"];
  side: -1 | 1;
}) {
  const xPos = side * 9.5;
  const stallColor =
    theme === "mumbai"
      ? "#f97316"
      : theme === "delhi"
        ? "#d97706"
        : theme === "gaon"
          ? "#eab308"
          : theme === "pahadi"
            ? "#0284c7"
            : "#7c3aed";

  return (
    <group position={[xPos, 0, 0]}>
      {/* Rounded Low-Poly Tree */}
      <group position={[-side * 0.4, 0, -9]}>
        <mesh position={[0, 1.2, 0]}>
          <cylinderGeometry args={[0.24, 0.32, 2.4, 10]} />
          <meshStandardMaterial color="#78350f" />
        </mesh>
        <mesh position={[0, 3.1, 0]}>
          <sphereGeometry args={[1.45, 12, 10]} />
          <meshStandardMaterial color="#16a34a" roughness={0.85} />
        </mesh>
      </group>

      {/* Utility Pole */}
      <group position={[-side * 1.4, 0, 4]}>
        <mesh position={[0, 3.2, 0]}>
          <cylinderGeometry args={[0.1, 0.13, 6.4, 8]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
        <mesh position={[side * 0.4, 6.1, 0]}>
          <boxGeometry args={[1.2, 0.12, 0.12]} />
          <meshStandardMaterial color="#64748b" />
        </mesh>
      </group>

      {/* Indian Market / Chai Pe Charcha Roadside Stall */}
      <group position={[side * 2.2, 0, 0]}>
        <SafeGLBModel
          url="/models/indian_market.glb"
          targetHeight={4.5}
          rotationY={side === -1 ? Math.PI / 2 : -Math.PI / 2}
          fallback={
            <>
              <mesh position={[0, 1.15, 0]} castShadow>
                <boxGeometry args={[2.2, 2.3, 2.6]} />
                <meshStandardMaterial color={stallColor} roughness={0.65} />
              </mesh>
              <mesh position={[0, 2.5, 0]}>
                <coneGeometry args={[2.1, 0.9, 4]} />
                <meshStandardMaterial color="#dc2626" />
              </mesh>
            </>
          }
        />
      </group>

      {/* Parody Billboard */}
      <group position={[side * 2.2, 0, 12]}>
        <mesh position={[0, 2.5, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 5.0, 8]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh position={[0, 4.6, 0]}>
          <boxGeometry args={[0.22, 2.1, 4.2]} />
          <meshStandardMaterial
            color="#facc15"
            emissive="#ca8a04"
            emissiveIntensity={0.22}
          />
        </mesh>
      </group>
    </group>
  );
}

export function Highway({ simRef, environment }: HighwayProps) {
  const segmentRefs = useRef<(THREE.Group | null)[]>([]);

  useFrame(() => {
    const playerZ = simRef.current?.player.z ?? 0;
    const baseSegment = Math.floor(-playerZ / SEGMENT_LENGTH);

    for (let i = 0; i < SEGMENT_COUNT; i++) {
      const seg = segmentRefs.current[i];
      if (!seg) continue;
      const segIndex = baseSegment - 1 + i;
      seg.position.z = -segIndex * SEGMENT_LENGTH;
    }
  });

  return (
    <group>
      <SunsetSkyDome
        topColor={environment.skyTopColor}
        bottomColor={environment.skyBottomColor}
        simRef={simRef}
      />

      {Array.from({ length: SEGMENT_COUNT }).map((_, idx) => (
        <group
          key={idx}
          ref={(el) => {
            segmentRefs.current[idx] = el;
          }}
          position={[0, 0, -idx * SEGMENT_LENGTH]}
        >
          {/* Clean Green Terrain Tiles */}
          <mesh
            position={[0, -0.15, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            receiveShadow
          >
            <planeGeometry args={[100, SEGMENT_LENGTH]} />
            <meshStandardMaterial
              color={environment.groundColor}
              roughness={0.95}
            />
          </mesh>

          {/* Highway Attack GLB (or crisp 4-lane procedural fallback) */}
          <SafeGLBModel
            url="/models/highway_attack.glb"
            targetHeight={6.0}
            rotationY={0}
            fallback={
              <>
                {/* Dark 4-Lane Highway Surface (4 lanes * 3.0m = 12.6m) */}
                <mesh
                  position={[0, 0, 0]}
                  rotation={[-Math.PI / 2, 0, 0]}
                  receiveShadow
                >
                  <planeGeometry args={[12.8, SEGMENT_LENGTH]} />
                  <meshStandardMaterial
                    color={environment.roadColor}
                    roughness={0.85}
                  />
                </mesh>

                {/* Yellow-and-Black Striped Curbs */}
                {[-14, -10, -6, -2, 2, 6, 10, 14].map((curbZ, cIdx) => {
                  const curbColor = cIdx % 2 === 0 ? "#facc15" : "#18181b";
                  return (
                    <group key={curbZ}>
                      <mesh position={[-6.7, 0.08, curbZ]}>
                        <boxGeometry args={[0.6, 0.16, 4.0]} />
                        <meshStandardMaterial color={curbColor} />
                      </mesh>
                      <mesh position={[6.7, 0.08, curbZ]}>
                        <boxGeometry args={[0.6, 0.16, 4.0]} />
                        <meshStandardMaterial color={curbColor} />
                      </mesh>
                    </group>
                  );
                })}

                {/* Crisp White Dashed Lane Lines for 4 Lanes (-3.0, 0, 3.0) */}
                {[-3.0, 0, 3.0].map((laneLineX) =>
                  [-12, -4, 4, 12].map((dashZ) => (
                    <mesh
                      key={`${laneLineX}_${dashZ}`}
                      position={[laneLineX, 0.02, dashZ]}
                      rotation={[-Math.PI / 2, 0, 0]}
                    >
                      <planeGeometry args={[0.16, 4.2]} />
                      <meshStandardMaterial color="#ffffff" />
                    </mesh>
                  ))
                )}
              </>
            }
          />

          {/* Environment Props Left & Right */}
          <RoadsideProps theme={environment.propTheme} side={-1} />
          <RoadsideProps theme={environment.propTheme} side={1} />
        </group>
      ))}
    </group>
  );
}
