"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { GameSimulation } from "@/game/engine/GameSimulation";
import { useGameStore } from "@/store/gameStore";
import type { EnvironmentConfig } from "@/types/game";

const SEGMENT_LENGTH = 36;
const SEGMENT_COUNT = 6;

interface HighwayProps {
  simRef: React.MutableRefObject<GameSimulation | null>;
  environment: EnvironmentConfig;
}

function createAsphaltTexture(texScale = 1, anisotropy = 4): THREE.CanvasTexture {
  const size = Math.round(512 * texScale);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.scale(texScale, texScale);
    ctx.fillStyle = "#23252c";
    ctx.fillRect(0, 0, 512, 512);

    ctx.fillStyle = "rgba(12, 13, 18, 0.28)";
    for (const laneCenter of [64, 192, 320, 448]) {
      ctx.fillRect(laneCenter - 26, 0, 14, 512);
      ctx.fillRect(laneCenter + 12, 0, 14, 512);
    }

    const grainCount = Math.round(6500 * texScale);
    for (let i = 0; i < grainCount; i++) {
      const x = (i * 73) % 512;
      const y = (i * 139 + (i % 17) * 29) % 512;
      const shade = i % 3 === 0 ? 54 : i % 2 === 0 ? 28 : 42;
      ctx.fillStyle = `rgb(${shade},${shade + 1},${shade + 4})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 3);
  tex.anisotropy = anisotropy;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createFootpathTexture(texScale = 1, anisotropy = 4): THREE.CanvasTexture {
  const size = Math.round(256 * texScale);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.scale(texScale, texScale);
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(0, 0, 256, 256);

    // Subtle paver brick variation
    for (let y = 0; y < 256; y += 32) {
      for (let x = 0; x < 256; x += 64) {
        ctx.fillStyle = ((x + y) / 32) % 2 === 0 ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.05)";
        ctx.fillRect(x + 2, y + 2, 60, 28);
      }
    }

    ctx.strokeStyle = "rgba(30, 41, 59, 0.35)";
    ctx.lineWidth = 2;
    for (let y = 0; y < 256; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
    for (let x = 0; x < 256; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 6);
  tex.anisotropy = anisotropy;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createWallTexture(baseHex: string, texScale = 1): THREE.CanvasTexture {
  const size = Math.round(128 * texScale);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.scale(texScale, texScale);
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = "rgba(120, 53, 15, 0.08)";
    for (let y = 0; y < 128; y += 16) {
      ctx.fillRect(0, y, 128, 2);
      const offset = (y / 16) % 2 === 0 ? 0 : 16;
      for (let x = offset; x < 128; x += 32) {
        ctx.fillRect(x, y, 2, 16);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createShutterTexture(baseHex: string, texScale = 1): THREE.CanvasTexture {
  const size = Math.round(128 * texScale);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.scale(texScale, texScale);
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 10) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.25)";
      ctx.fillRect(0, y, 128, 3);
      ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
      ctx.fillRect(0, y + 3, 128, 2);
    }
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, 114, 128, 14);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createLitBuildingTexture(
  baseHex: string,
  variant: 0 | 1 | 2 | 3 = 0
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 256);

    // Subtle horizontal floor bands
    ctx.fillStyle = "rgba(15, 23, 42, 0.12)";
    for (let y = 12; y < 245; y += 28) {
      ctx.fillRect(0, y, 128, 3);
    }

    const winW = variant === 1 ? 20 : variant === 2 ? 12 : 15;
    const winH = variant === 1 ? 14 : variant === 2 ? 20 : 16;
    const stepX = variant === 1 ? 30 : 24;
    const stepY = variant === 2 ? 30 : 26;

    for (let y = 18; y < 235; y += stepY) {
      for (let x = 12; x < 112; x += stepX) {
        const seed = (x * 13 + y * 7 + variant * 19) % 7;
        const lit = seed !== 0 && seed !== 3;
        // Window frame
        ctx.fillStyle = "#334155";
        ctx.fillRect(x - 1, y - 1, winW + 2, winH + 2);
        // Window glass
        ctx.fillStyle = lit
          ? seed % 2 === 0
            ? "#fde047"
            : "#fef08a"
          : "#1e293b";
        ctx.fillRect(x, y, winW, winH);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSignTexture(
  text: string,
  subtext: string,
  bgHex: string,
  fgHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 256);

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, 492, 236);

    ctx.fillStyle = fgHex;
    ctx.font = "900 44px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(text, 256, 112);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 28px sans-serif";
    ctx.fillText(subtext, 256, 176);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function DistantCitySkyline() {
  const towersRef = useRef<THREE.InstancedMesh>(null);
  const domesRef = useRef<THREE.InstancedMesh>(null);
  const tanksRef = useRef<THREE.InstancedMesh>(null);
  const towerCount = 96;
  const domeCount = 24;
  const tankCount = 32;

  const skylineTex = useMemo(() => {
    if (typeof document === "undefined") return null;
    return createLitBuildingTexture("#3b264d");
  }, []);

  useEffect(() => {
    return () => {
      skylineTex?.dispose();
    };
  }, [skylineTex]);

  useEffect(() => {
    const towers = towersRef.current;
    const domes = domesRef.current;
    const tanks = tanksRef.current;
    if (!towers || !domes || !tanks) return;

    const dummy = new THREE.Object3D();
    let dIdx = 0;
    let tIdx = 0;

    for (let i = 0; i < towerCount; i++) {
      const angle = (i / towerCount) * Math.PI * 2;
      const radius = 120 + (i % 4) * 5;
      const height = 4.5 + ((i * 17) % 12);
      const width = 4.2 + ((i * 5) % 5.5);
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;

      dummy.position.set(x, height * 0.5 - 1.2, z);
      dummy.rotation.set(0, -angle, 0);
      dummy.scale.set(width, height, width * 0.8);
      dummy.updateMatrix();
      towers.setMatrixAt(i, dummy.matrix);

      if (i % 4 === 0 && dIdx < domeCount) {
        dummy.position.set(x, height - 1.0, z);
        dummy.scale.set(width * 0.42, width * 0.38, width * 0.42);
        dummy.updateMatrix();
        domes.setMatrixAt(dIdx++, dummy.matrix);
      } else if (i % 3 === 1 && tIdx < tankCount) {
        dummy.position.set(x + 0.8, height - 0.6, z);
        dummy.scale.set(0.95, 1.15, 0.95);
        dummy.updateMatrix();
        tanks.setMatrixAt(tIdx++, dummy.matrix);
      }
    }
    towers.instanceMatrix.needsUpdate = true;
    domes.count = dIdx;
    domes.instanceMatrix.needsUpdate = true;
    tanks.count = tIdx;
    tanks.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group>
      <instancedMesh ref={towersRef} args={[undefined, undefined, towerCount]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial
          map={skylineTex}
          color="#6d4c7d"
          transparent
          opacity={0.78}
        />
      </instancedMesh>
      <instancedMesh ref={domesRef} args={[undefined, undefined, domeCount]}>
        <sphereGeometry args={[1, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshBasicMaterial color="#4a2c5a" transparent opacity={0.78} />
      </instancedMesh>
      <instancedMesh ref={tanksRef} args={[undefined, undefined, tankCount]}>
        <cylinderGeometry args={[0.7, 0.7, 1.2, 8]} />
        <meshBasicMaterial color="#312e81" transparent opacity={0.72} />
      </instancedMesh>
    </group>
  );
}

function SunsetSkyDome({
  simRef,
}: {
  simRef: React.MutableRefObject<GameSimulation | null>;
}) {
  const domeRef = useRef<THREE.Group>(null);

  const skyShader = useMemo(
    () => ({
      uniforms: {
        topColor: { value: new THREE.Color("#0f172a") },
        midColor: { value: new THREE.Color("#1d4ed8") },
        horizonColor: { value: new THREE.Color("#fb923c") },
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
        uniform vec3 midColor;
        uniform vec3 horizonColor;
        varying vec3 vWorldPos;
        void main() {
          float h = clamp(normalize(vWorldPos).y, 0.0, 1.0);
          vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.34, h));
          col = mix(col, topColor, smoothstep(0.32, 0.85, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    }),
    []
  );

  useFrame(() => {
    if (domeRef.current && simRef.current) {
      domeRef.current.position.z = simRef.current.player.z;
    }
  });

  return (
    <group ref={domeRef}>
      <mesh>
        <sphereGeometry args={[165, 28, 18]} />
        <shaderMaterial
          args={[skyShader]}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      <mesh position={[18, 22, -135]}>
        <sphereGeometry args={[4.2, 20, 20]} />
        <meshBasicMaterial color="#fef08a" fog={false} />
      </mesh>
      <mesh position={[18, 22, -137]}>
        <sphereGeometry args={[7.2, 20, 20]} />
        <meshBasicMaterial color="#fb923c" transparent opacity={0.28} fog={false} />
      </mesh>

      <DistantCitySkyline />
    </group>
  );
}

interface SceneryTextures {
  houseTex1: THREE.CanvasTexture | null;
  houseTex2: THREE.CanvasTexture | null;
  houseTex3: THREE.CanvasTexture | null;
  houseTex4: THREE.CanvasTexture | null;
  wallTex1: THREE.CanvasTexture | null;
  wallTex2: THREE.CanvasTexture | null;
  shutterTex1: THREE.CanvasTexture | null;
  shutterTex2: THREE.CanvasTexture | null;
  shopSign1: THREE.CanvasTexture | null;
  shopSign2: THREE.CanvasTexture | null;
  billboard1: THREE.CanvasTexture | null;
  billboard2: THREE.CanvasTexture | null;
}

const BUILDING_TINTS = ["#ffffff", "#fde68a", "#fed7aa", "#bbf7d0", "#bae6fd", "#fecdd3"];

function RoadsideScenery({
  segIdx,
  textures,
}: {
  segIdx: number;
  textures: SceneryTextures;
}) {
  const billboardTex = segIdx % 2 === 0 ? textures.billboard1 : textures.billboard2;
  const houseTexList = [
    textures.houseTex1,
    textures.houseTex2,
    textures.houseTex3,
    textures.houseTex4,
  ];

  const buildingSpecs = [
    { x: 17.5, z: -10, w: 5.8, d: 7.2, baseH: 7.6 },
    { x: 17.5, z: 4, w: 6.2, d: 6.8, baseH: 9.8 },
    { x: 23.5, z: -3, w: 5.5, d: 8.4, baseH: 6.2 },
  ];

  return (
    <group>
      {([-1, 1] as const).map((side) => {
        const s = side;
        const signTex = (segIdx + (s === 1 ? 1 : 0)) % 2 === 0 ? textures.shopSign1 : textures.shopSign2;
        const awningColor = s === -1 ? "#dc2626" : "#2563eb";
        const awningColor2 = s === -1 ? "#ea580c" : "#16a34a";

        return (
          <group key={s}>
            {/* SHOP 1 (Front of segment) */}
            <group position={[s * 11.4, 0, -11]}>
              <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
                <boxGeometry args={[4.4, 3.6, 5.2]} />
                <meshStandardMaterial map={textures.wallTex1} color="#fef3c7" roughness={0.85} />
              </mesh>
              {/* Rolling Shop Shutter */}
              <mesh position={[-s * 2.22, 1.15, 0]} rotation={[0, -s * (Math.PI / 2), 0]}>
                <planeGeometry args={[3.8, 2.0]} />
                <meshStandardMaterial map={textures.shutterTex1} roughness={0.55} metalness={0.35} />
              </mesh>
              {/* Awning */}
              <mesh position={[-s * 2.5, 2.35, 0]} rotation={[0, 0, s * 0.25]} castShadow>
                <boxGeometry args={[1.5, 0.14, 5.0]} />
                <meshStandardMaterial color={awningColor} roughness={0.6} />
              </mesh>
              {/* Shop Signboard */}
              <mesh position={[-s * 2.25, 3.2, 0]} rotation={[0, -s * (Math.PI / 2), 0]}>
                <planeGeometry args={[4.4, 1.1]} />
                <meshBasicMaterial map={signTex} />
              </mesh>
            </group>

            {/* SHOP 2 (Back of segment) */}
            <group position={[s * 11.4, 0, 6]}>
              <mesh position={[0, 1.7, 0]} castShadow receiveShadow>
                <boxGeometry args={[4.2, 3.4, 5.6]} />
                <meshStandardMaterial map={textures.wallTex2} color="#fed7aa" roughness={0.85} />
              </mesh>
              {/* Rolling Shop Shutter */}
              <mesh position={[-s * 2.12, 1.1, 0]} rotation={[0, -s * (Math.PI / 2), 0]}>
                <planeGeometry args={[4.0, 1.9]} />
                <meshStandardMaterial map={textures.shutterTex2} roughness={0.55} metalness={0.35} />
              </mesh>
              <mesh position={[-s * 2.4, 2.25, 0]} rotation={[0, 0, s * 0.25]} castShadow>
                <boxGeometry args={[1.5, 0.14, 5.4]} />
                <meshStandardMaterial color={awningColor2} roughness={0.6} />
              </mesh>
              <mesh position={[-s * 2.15, 3.05, 0]} rotation={[0, -s * (Math.PI / 2), 0]}>
                <planeGeometry args={[4.6, 1.1]} />
                <meshBasicMaterial map={signTex} />
              </mesh>
            </group>

            {/* VARIED MULTI-STORY INDIAN BUILDINGS WITH ROOFTOPS & WINDOWS */}
            {buildingSpecs.map((b, bIdx) => {
              const seed = segIdx * 7 + bIdx * 3 + (s === 1 ? 5 : 0);
              const h = b.baseH + ((seed * 1.3) % 3.6);
              const tex = houseTexList[seed % houseTexList.length];
              const tint = BUILDING_TINTS[seed % BUILDING_TINTS.length];
              const roofStyle = seed % 3;

              return (
                <group key={bIdx} position={[s * b.x, 0, b.z]}>
                  <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
                    <boxGeometry args={[b.w, h, b.d]} />
                    <meshStandardMaterial map={tex} color={tint} roughness={0.85} />
                  </mesh>
                  {roofStyle === 0 && (
                    <>
                      {/* Parapet + Overhead Water Tank */}
                      <mesh position={[0, h + 0.22, 0]}>
                        <boxGeometry args={[b.w + 0.2, 0.44, b.d + 0.2]} />
                        <meshStandardMaterial color="#475569" roughness={0.85} />
                      </mesh>
                      <mesh position={[s * 0.8, h + 1.05, 0.6]}>
                        <cylinderGeometry args={[0.68, 0.68, 1.25, 12]} />
                        <meshStandardMaterial color="#0f172a" roughness={0.6} />
                      </mesh>
                    </>
                  )}
                  {roofStyle === 1 && (
                    <>
                      {/* Stepped Penthouse + Antenna */}
                      <mesh position={[0, h + 0.7, 0]}>
                        <boxGeometry args={[b.w * 0.55, 1.4, b.d * 0.52]} />
                        <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
                      </mesh>
                      <mesh position={[0, h + 2.1, 0]}>
                        <cylinderGeometry args={[0.04, 0.06, 1.6, 6]} />
                        <meshStandardMaterial color="#64748b" metalness={0.5} />
                      </mesh>
                    </>
                  )}
                  {roofStyle === 2 && (
                    <>
                      {/* Sloped Terracotta Roof Cap + AC Unit */}
                      <mesh position={[0, h + 0.65, 0]} rotation={[0, Math.PI / 4, 0]}>
                        <coneGeometry args={[b.w * 0.68, 1.3, 4]} />
                        <meshStandardMaterial color="#b45309" roughness={0.75} />
                      </mesh>
                      <mesh position={[-s * (b.w * 0.35), h - 1.2, 0]}>
                        <boxGeometry args={[0.55, 0.45, 0.8]} />
                        <meshStandardMaterial color="#f1f5f9" roughness={0.5} />
                      </mesh>
                    </>
                  )}
                </group>
              );
            })}

            {/* LEAFY TREE WITH LAYERED LEAF CLUSTERS */}
            <group position={[s * 9.5, 0, -3]}>
              <mesh position={[0, 1.3, 0]} castShadow>
                <cylinderGeometry args={[0.18, 0.28, 2.6, 8]} />
                <meshStandardMaterial color="#78350f" />
              </mesh>
              <mesh position={[-0.3, 2.2, 0.2]} rotation={[0.3, 0, 0.45]}>
                <cylinderGeometry args={[0.07, 0.11, 0.9, 6]} />
                <meshStandardMaterial color="#78350f" />
              </mesh>
              <mesh position={[0, 2.95, 0]} castShadow>
                <dodecahedronGeometry args={[1.05, 1]} />
                <meshStandardMaterial color="#166534" roughness={0.85} />
              </mesh>
              <mesh position={[-0.55, 3.25, 0.35]} castShadow>
                <dodecahedronGeometry args={[0.78, 1]} />
                <meshStandardMaterial color="#15803d" roughness={0.85} />
              </mesh>
              <mesh position={[0.58, 3.15, -0.32]} castShadow>
                <dodecahedronGeometry args={[0.82, 1]} />
                <meshStandardMaterial color="#15803d" roughness={0.85} />
              </mesh>
              <mesh position={[0.12, 3.85, 0.15]} castShadow>
                <dodecahedronGeometry args={[0.74, 1]} />
                <meshStandardMaterial color="#22c55e" roughness={0.8} />
              </mesh>
              <mesh position={[-0.25, 3.55, -0.45]} castShadow>
                <dodecahedronGeometry args={[0.66, 1]} />
                <meshStandardMaterial color="#16a34a" roughness={0.82} />
              </mesh>
            </group>

            {/* PALM TREE WITH LAYERED FROND CLUSTERS */}
            <group position={[s * 9.6, 0, 13]}>
              <mesh position={[0, 2.2, 0]} rotation={[0, 0, -s * 0.08]} castShadow>
                <cylinderGeometry args={[0.12, 0.22, 4.4, 8]} />
                <meshStandardMaterial color="#92400e" />
              </mesh>
              <group position={[s * 0.18, 4.35, 0]}>
                {[0, 1, 2, 3, 4, 5].map((fIdx) => {
                  const ang = (fIdx / 6) * Math.PI * 2;
                  return (
                    <group key={fIdx} rotation={[0, ang, 0]}>
                      <mesh position={[0.65, 0.15, 0]} rotation={[0, 0, -0.38]} castShadow>
                        <boxGeometry args={[1.45, 0.08, 0.42]} />
                        <meshStandardMaterial
                          color={fIdx % 2 === 0 ? "#16a34a" : "#15803d"}
                          roughness={0.8}
                        />
                      </mesh>
                    </group>
                  );
                })}
                <mesh position={[0, 0.25, 0]}>
                  <dodecahedronGeometry args={[0.35, 0]} />
                  <meshStandardMaterial color="#22c55e" roughness={0.8} />
                </mesh>
              </group>
            </group>

            {/* PEOPLE AT STALLS (Legs, Arms, Torso, Head, Varied Clothes) */}
            {[-11.5, -9.8, 5.5].map((pz, pIdx) => {
              const shirtColors = ["#e11d48", "#2563eb", "#16a34a", "#f59e0b", "#7c3aed"];
              const shirt = shirtColors[(segIdx + pIdx + (s === 1 ? 2 : 0)) % shirtColors.length];
              const pant = pIdx % 2 === 0 ? "#1e293b" : "#334155";
              return (
                <group
                  key={pIdx}
                  position={[s * 8.4, 0.16, pz]}
                  rotation={[0, -s * (Math.PI / 2), 0]}
                >
                  {/* Left & Right Legs */}
                  <mesh position={[-0.08, 0.34, 0]}>
                    <cylinderGeometry args={[0.055, 0.048, 0.68, 8]} />
                    <meshStandardMaterial color={pant} />
                  </mesh>
                  <mesh position={[0.08, 0.34, 0]}>
                    <cylinderGeometry args={[0.055, 0.048, 0.68, 8]} />
                    <meshStandardMaterial color={pant} />
                  </mesh>
                  {/* Torso */}
                  <mesh position={[0, 0.9, 0]}>
                    <cylinderGeometry args={[0.16, 0.14, 0.5, 10]} />
                    <meshStandardMaterial color={shirt} />
                  </mesh>
                  {/* Left & Right Arms */}
                  <mesh position={[-0.2, 0.88, 0]} rotation={[0, 0, -0.15]}>
                    <cylinderGeometry args={[0.042, 0.036, 0.44, 8]} />
                    <meshStandardMaterial color={shirt} />
                  </mesh>
                  <mesh position={[0.2, 0.88, 0]} rotation={[0, 0, 0.15]}>
                    <cylinderGeometry args={[0.042, 0.036, 0.44, 8]} />
                    <meshStandardMaterial color={shirt} />
                  </mesh>
                  {/* Head & Hair */}
                  <mesh position={[0, 1.3, 0]}>
                    <sphereGeometry args={[0.13, 10, 10]} />
                    <meshStandardMaterial color="#d99b6c" />
                  </mesh>
                  <mesh position={[0, 1.36, 0.02]}>
                    <sphereGeometry args={[0.135, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
                    <meshStandardMaterial color="#1e293b" />
                  </mesh>
                </group>
              );
            })}

            {/* COLOURFUL PARODY BILLBOARD */}
            <group position={[s * 10.6, 0, 14]}>
              <mesh position={[0, 2.8, 0]}>
                <cylinderGeometry args={[0.14, 0.16, 5.6, 8]} />
                <meshStandardMaterial color="#334155" />
              </mesh>
              <mesh
                position={[-s * 0.4, 5.2, 0]}
                rotation={[0, -s * (Math.PI / 4), 0]}
              >
                <boxGeometry args={[4.6, 2.3, 0.18]} />
                <meshBasicMaterial map={billboardTex} />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
}

export function Highway({ simRef, environment }: HighwayProps) {
  void environment;
  const segmentRefs = useRef<(THREE.Group | null)[]>([]);
  const qualityLevel = useGameStore((s) => s.saveData.qualityLevel);
  const { gl } = useThree();

  const texScale = qualityLevel === "low" ? 0.5 : 1;
  const maxAniso =
    typeof gl?.capabilities?.getMaxAnisotropy === "function"
      ? gl.capabilities.getMaxAnisotropy()
      : 4;
  const anisotropy = Math.min(
    maxAniso,
    qualityLevel === "low" ? 1 : qualityLevel === "medium" ? 4 : 8
  );

  const { asphaltTex, footpathTex, sceneryTextures } = useMemo(() => {
    if (typeof document === "undefined") {
      return {
        asphaltTex: null,
        footpathTex: null,
        sceneryTextures: {
          houseTex1: null,
          houseTex2: null,
          houseTex3: null,
          houseTex4: null,
          wallTex1: null,
          wallTex2: null,
          shutterTex1: null,
          shutterTex2: null,
          shopSign1: null,
          shopSign2: null,
          billboard1: null,
          billboard2: null,
        },
      };
    }
    return {
      asphaltTex: createAsphaltTexture(texScale, anisotropy),
      footpathTex: createFootpathTexture(texScale, anisotropy),
      sceneryTextures: {
        houseTex1: createLitBuildingTexture("#cbd5e1", 0),
        houseTex2: createLitBuildingTexture("#fde68a", 1),
        houseTex3: createLitBuildingTexture("#fed7aa", 2),
        houseTex4: createLitBuildingTexture("#d1fae5", 3),
        wallTex1: createWallTexture("#fef3c7", texScale),
        wallTex2: createWallTexture("#fed7aa", texScale),
        shutterTex1: createShutterTexture("#94a3b8", texScale),
        shutterTex2: createShutterTexture("#64748b", texScale),
        shopSign1: createSignTexture("CHAI PE CHARCHA", "KADAK MASALA CHAI", "#ea580c", "#fef08a"),
        shopSign2: createSignTexture("SHARMA SWEETS", "GARAM JALEBI & SAMOSA", "#7c3aed", "#fde047"),
        billboard1: createSignTexture("VOTE FOR LAAT!", "SUPERFAST HIGHWAY", "#dc2626", "#fde047"),
        billboard2: createSignTexture("NAKA EXPRESS", "NO CHALLAN ZONE!", "#0284c7", "#fde047"),
      },
    };
  }, [texScale, anisotropy]);

  useEffect(() => {
    return () => {
      asphaltTex?.dispose();
      footpathTex?.dispose();
      Object.values(sceneryTextures).forEach((t) => t?.dispose());
    };
  }, [asphaltTex, footpathTex, sceneryTextures]);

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
      <SunsetSkyDome simRef={simRef} />

      {Array.from({ length: SEGMENT_COUNT }).map((_, idx) => (
        <group
          key={idx}
          ref={(el) => {
            segmentRefs.current[idx] = el;
          }}
          position={[0, 0, -idx * SEGMENT_LENGTH]}
        >
          {/* Ground Base */}
          <mesh
            position={[0, -0.15, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            receiveShadow
          >
            <planeGeometry args={[120, SEGMENT_LENGTH]} />
            <meshStandardMaterial color="#334155" roughness={0.95} />
          </mesh>

          {/* Asphalt 4-Lane Road */}
          <mesh
            position={[0, 0, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            receiveShadow
          >
            <planeGeometry args={[12.8, SEGMENT_LENGTH]} />
            <meshStandardMaterial
              map={asphaltTex}
              roughness={0.88}
              metalness={0.05}
            />
          </mesh>

          {/* Solid White Outer Edge Lines */}
          <mesh position={[-6.15, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.16, SEGMENT_LENGTH]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[6.15, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.16, SEGMENT_LENGTH]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>

          {/* Crisp White Dashed Lane Lines */}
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

          {/* Raised Paved Footpaths */}
          <mesh position={[-7.85, 0.08, 0]} receiveShadow>
            <boxGeometry args={[2.3, 0.18, SEGMENT_LENGTH]} />
            <meshStandardMaterial map={footpathTex} roughness={0.9} />
          </mesh>
          <mesh position={[7.85, 0.08, 0]} receiveShadow>
            <boxGeometry args={[2.3, 0.18, SEGMENT_LENGTH]} />
            <meshStandardMaterial map={footpathTex} roughness={0.9} />
          </mesh>

          {/* Dividers */}
          {[-14, -10, -6, -2, 2, 6, 10, 14].map((divZ, cIdx) => {
            const stripeColor = cIdx % 2 === 0 ? "#facc15" : "#1e293b";
            return (
              <group key={divZ}>
                <mesh position={[-6.58, 0.2, divZ]} castShadow receiveShadow>
                  <boxGeometry args={[0.36, 0.36, 3.95]} />
                  <meshStandardMaterial color={stripeColor} roughness={0.7} />
                </mesh>
                <mesh position={[6.58, 0.2, divZ]} castShadow receiveShadow>
                  <boxGeometry args={[0.36, 0.36, 3.95]} />
                  <meshStandardMaterial color={stripeColor} roughness={0.7} />
                </mesh>
              </group>
            );
          })}

          {/* Dense Indian Shops, Houses, Trees, People, and Billboards */}
          <RoadsideScenery segIdx={idx} textures={sceneryTextures} />
        </group>
      ))}
    </group>
  );
}
