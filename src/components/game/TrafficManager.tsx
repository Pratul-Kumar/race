"use client";

import { useFrame } from "@react-three/fiber";
import { useState } from "react";
import * as THREE from "three";
import type { GameSimulation } from "@/game/engine/GameSimulation";
import { useGameStore } from "@/store/gameStore";
import type { TrafficEntity } from "@/types/game";

interface TrafficManagerProps {
  simRef: React.MutableRefObject<GameSimulation | null>;
}

const vehicleTexCache = new Map<string, THREE.CanvasTexture>();

function getVehicleTexture(
  kind: "container" | "truck_rear" | "auto",
  color: string,
  texScale: number
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = `${kind}_${color}_${texScale}`;
  const cached = vehicleTexCache.get(key);
  if (cached) return cached;

  const size = Math.round(256 * texScale);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.scale(texScale, texScale);
    if (kind === "container") {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 256, 256);
      for (let x = 0; x < 256; x += 24) {
        ctx.fillStyle = "rgba(0,0,0,0.14)";
        ctx.fillRect(x, 0, 6, 256);
        ctx.fillStyle = "rgba(255,255,255,0.1)";
        ctx.fillRect(x + 6, 0, 4, 256);
      }
      ctx.fillStyle = "#facc15";
      ctx.fillRect(0, 200, 256, 24);
      ctx.fillStyle = "#ef4444";
      for (let x = 0; x < 256; x += 32) {
        ctx.fillRect(x, 200, 14, 24);
      }
    } else if (kind === "truck_rear") {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 10;
      ctx.strokeRect(10, 10, 236, 236);
      ctx.fillStyle = "#fde047";
      ctx.font = "900 26px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("HORN OK", 128, 92);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 22px sans-serif";
      ctx.fillText("PLEASE", 128, 128);
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(36, 176, 184, 24);
    } else {
      ctx.fillStyle = "#16a34a";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(0, 165, 256, 36);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 201, 256, 12);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  vehicleTexCache.set(key, tex);
  return tex;
}

function Wheel({
  pos,
  radius = 0.28,
  width = 0.18,
}: {
  pos: [number, number, number];
  radius?: number;
  width?: number;
}) {
  return (
    <group position={pos}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[radius, radius, width, 16]} />
        <meshStandardMaterial color="#111827" roughness={0.85} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[radius * 0.55, radius * 0.55, width + 0.02, 12]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.65} roughness={0.3} />
      </mesh>
    </group>
  );
}

function AutoRickshawMesh({ texScale }: { texScale: number }) {
  const bodyTex = getVehicleTexture("auto", "#16a34a", texScale);
  return (
    <group>
      {/* Green lower body with stripe texture */}
      <mesh position={[0, 0.52, 0.15]} castShadow>
        <boxGeometry args={[1.28, 0.58, 2.0]} />
        <meshStandardMaterial map={bodyTex} roughness={0.45} />
      </mesh>
      {/* Front tapered nose cowl */}
      <mesh position={[0, 0.5, -0.95]} rotation={[0.18, 0, 0]} castShadow>
        <boxGeometry args={[0.78, 0.56, 0.55]} />
        <meshStandardMaterial color="#16a34a" roughness={0.45} />
      </mesh>
      {/* Yellow/Black Canopy Top */}
      <mesh position={[0, 1.25, 0.12]} castShadow>
        <boxGeometry args={[1.26, 0.62, 1.95]} />
        <meshStandardMaterial color="#facc15" roughness={0.5} />
      </mesh>
      {/* Dark interior cutout / side openings */}
      <mesh position={[0, 1.05, 0.12]}>
        <boxGeometry args={[1.29, 0.42, 1.15]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>
      {/* Front Windshield */}
      <mesh position={[0, 1.02, -0.82]} rotation={[0.25, 0, 0]}>
        <boxGeometry args={[0.92, 0.48, 0.06]} />
        <meshStandardMaterial color="#bae6fd" roughness={0.15} metalness={0.2} />
      </mesh>
      {/* Headlight */}
      <mesh position={[0, 0.56, -1.24]}>
        <sphereGeometry args={[0.11, 10, 10]} />
        <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={1} />
      </mesh>
      {/* Tail Lights facing player */}
      <mesh position={[-0.45, 0.45, 1.16]}>
        <boxGeometry args={[0.2, 0.14, 0.04]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.9} />
      </mesh>
      <mesh position={[0.45, 0.45, 1.16]}>
        <boxGeometry args={[0.2, 0.14, 0.04]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.9} />
      </mesh>
      {/* 3 Wheels (1 front, 2 rear) */}
      <Wheel pos={[0, 0.24, -0.95]} radius={0.24} width={0.16} />
      <Wheel pos={[-0.64, 0.24, 0.72]} radius={0.24} width={0.16} />
      <Wheel pos={[0.64, 0.24, 0.72]} radius={0.24} width={0.16} />
    </group>
  );
}

function CarMesh({
  color,
  isPolice,
  isVip,
}: {
  color: string;
  isPolice?: boolean;
  isVip?: boolean;
}) {
  const bodyColor = isPolice ? "#1e3a8a" : isVip ? "#0f172a" : color;
  const len = isVip ? 4.1 : 3.5;

  return (
    <group>
      {/* Lower Chassis & Hood */}
      <mesh position={[0, 0.52, 0]} castShadow>
        <boxGeometry args={[1.66, 0.54, len]} />
        <meshStandardMaterial color={bodyColor} roughness={0.35} metalness={0.25} />
      </mesh>
      {/* Police White Door Stripe */}
      {isPolice && (
        <mesh position={[0, 0.52, 0]}>
          <boxGeometry args={[1.68, 0.24, 1.7]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.4} />
        </mesh>
      )}
      {/* Upper Cabin */}
      <mesh position={[0, 1.0, 0.18]} castShadow>
        <boxGeometry args={[1.42, 0.48, len * 0.52]} />
        <meshStandardMaterial color={bodyColor} roughness={0.35} metalness={0.25} />
      </mesh>
      {/* Front & Rear Windshields */}
      <mesh position={[0, 0.99, -len * 0.26]} rotation={[0.42, 0, 0]}>
        <boxGeometry args={[1.32, 0.46, 0.06]} />
        <meshStandardMaterial color="#bae6fd" roughness={0.15} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.99, len * 0.44]} rotation={[-0.35, 0, 0]}>
        <boxGeometry args={[1.3, 0.44, 0.06]} />
        <meshStandardMaterial color="#7dd3fc" roughness={0.15} metalness={0.3} />
      </mesh>
      {/* Side Windows */}
      <mesh position={[0, 1.0, 0.18]}>
        <boxGeometry args={[1.44, 0.34, len * 0.42]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.4} />
      </mesh>
      {/* Bumpers */}
      <mesh position={[0, 0.3, -len / 2 - 0.04]}>
        <boxGeometry args={[1.68, 0.16, 0.1]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[0, 0.3, len / 2 + 0.04]}>
        <boxGeometry args={[1.68, 0.16, 0.1]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      {/* Headlights */}
      <mesh position={[-0.56, 0.54, -len / 2 - 0.02]}>
        <boxGeometry args={[0.28, 0.16, 0.04]} />
        <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={0.9} />
      </mesh>
      <mesh position={[0.56, 0.54, -len / 2 - 0.02]}>
        <boxGeometry args={[0.28, 0.16, 0.04]} />
        <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={0.9} />
      </mesh>
      {/* Tail Lights */}
      <mesh position={[-0.56, 0.56, len / 2 + 0.02]}>
        <boxGeometry args={[0.32, 0.16, 0.04]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.95} />
      </mesh>
      <mesh position={[0.56, 0.56, len / 2 + 0.02]}>
        <boxGeometry args={[0.32, 0.16, 0.04]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.95} />
      </mesh>
      {/* Police / VIP Lightbar */}
      {(isPolice || isVip) && (
        <group position={[0, 1.3, 0.1]}>
          <mesh position={[-0.22, 0, 0]}>
            <boxGeometry args={[0.34, 0.14, 0.2]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1} />
          </mesh>
          <mesh position={[0.22, 0, 0]}>
            <boxGeometry args={[0.34, 0.14, 0.2]} />
            <meshStandardMaterial
              color={isPolice ? "#3b82f6" : "#ef4444"}
              emissive={isPolice ? "#3b82f6" : "#ef4444"}
              emissiveIntensity={1}
            />
          </mesh>
        </group>
      )}
      {/* 4 Wheels */}
      <Wheel pos={[-0.84, 0.28, -len * 0.31]} radius={0.28} />
      <Wheel pos={[0.84, 0.28, -len * 0.31]} radius={0.28} />
      <Wheel pos={[-0.84, 0.28, len * 0.31]} radius={0.28} />
      <Wheel pos={[0.84, 0.28, len * 0.31]} radius={0.28} />
    </group>
  );
}

function TruckMesh({
  color,
  isDj,
  texScale,
}: {
  color: string;
  isDj?: boolean;
  texScale: number;
}) {
  const cabColor = isDj ? "#db2777" : "#f59e0b";
  const boxColor = isDj ? "#5b21b6" : color;
  const containerTex = getVehicleTexture("container", boxColor, texScale);
  const rearDoorTex = getVehicleTexture("truck_rear", boxColor, texScale);

  return (
    <group>
      {/* Chassis Frame & Bumpers */}
      <mesh position={[0, 0.42, 0.1]} castShadow>
        <boxGeometry args={[1.88, 0.22, 5.75]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.36, -2.82]}>
        <boxGeometry args={[1.96, 0.22, 0.14]} />
        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* Front Cab */}
      <mesh position={[0, 1.12, -2.02]} castShadow>
        <boxGeometry args={[1.9, 1.4, 1.52]} />
        <meshStandardMaterial color={cabColor} roughness={0.4} />
      </mesh>
      {/* Cab Roof Cap */}
      <mesh position={[0, 1.88, -1.98]} castShadow>
        <boxGeometry args={[1.82, 0.14, 1.42]} />
        <meshStandardMaterial color={cabColor} roughness={0.45} />
      </mesh>
      {/* Cab Windshield & Side Windows */}
      <mesh position={[0, 1.38, -2.79]}>
        <boxGeometry args={[1.64, 0.56, 0.05]} />
        <meshStandardMaterial color="#bae6fd" roughness={0.15} metalness={0.3} />
      </mesh>
      <mesh position={[0, 1.38, -1.92]}>
        <boxGeometry args={[1.93, 0.48, 0.85]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.35} />
      </mesh>
      {/* Front Grille */}
      <mesh position={[0, 0.78, -2.79]}>
        <boxGeometry args={[1.25, 0.36, 0.05]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* Front Headlights & Amber Roof Marker Lights */}
      <mesh position={[-0.72, 0.68, -2.79]}>
        <boxGeometry args={[0.28, 0.16, 0.05]} />
        <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={1.0} />
      </mesh>
      <mesh position={[0.72, 0.68, -2.79]}>
        <boxGeometry args={[0.28, 0.16, 0.05]} />
        <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={1.0} />
      </mesh>
      {[-0.55, 0, 0.55].map((mx, i) => (
        <mesh key={i} position={[mx, 1.98, -2.65]}>
          <boxGeometry args={[0.14, 0.08, 0.08]} />
          <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={1.2} />
        </mesh>
      ))}

      {/* Main Container Body */}
      <mesh position={[0, 1.52, 0.84]} castShadow>
        <boxGeometry args={[2.06, 2.02, 4.16]} />
        <meshStandardMaterial map={containerTex} roughness={0.55} metalness={0.15} />
      </mesh>
      {/* Corrugated Container Side Ribs */}
      {[-0.95, -0.35, 0.25, 0.85, 1.45, 2.05, 2.65].map((rz, i) => (
        <mesh key={i} position={[0, 1.52, rz]}>
          <boxGeometry args={[2.11, 1.84, 0.12]} />
          <meshStandardMaterial color={boxColor} roughness={0.6} metalness={0.2} />
        </mesh>
      ))}
      {/* Container Corner Frame & Decorative Side Trim */}
      <mesh position={[0, 2.55, 0.84]}>
        <boxGeometry args={[2.12, 0.1, 4.2]} />
        <meshStandardMaterial color="#334155" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.72, 0.84]}>
        <boxGeometry args={[2.12, 0.18, 4.2]} />
        <meshStandardMaterial color="#facc15" roughness={0.45} />
      </mesh>
      {/* Side Amber Clearance Lights */}
      {[-0.8, 0.85, 2.5].map((lz, i) => (
        <group key={i}>
          <mesh position={[-1.06, 0.72, lz]}>
            <boxGeometry args={[0.04, 0.1, 0.18]} />
            <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={1.0} />
          </mesh>
          <mesh position={[1.06, 0.72, lz]}>
            <boxGeometry args={[0.04, 0.1, 0.18]} />
            <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={1.0} />
          </mesh>
        </group>
      ))}

      {/* DJ Speakers or Detailed Dual Rear Container Doors */}
      {isDj ? (
        <>
          <mesh position={[-0.52, 1.5, 2.94]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.42, 0.42, 0.1, 16]} />
            <meshStandardMaterial color="#111827" emissive="#ec4899" emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[0.52, 1.5, 2.94]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.42, 0.42, 0.1, 16]} />
            <meshStandardMaterial color="#111827" emissive="#ec4899" emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[0, 2.62, 0.84]}>
            <boxGeometry args={[1.9, 0.16, 3.8]} />
            <meshStandardMaterial color="#f472b6" emissive="#ec4899" emissiveIntensity={0.9} />
          </mesh>
        </>
      ) : (
        <group>
          {/* Left & Right Rear Doors */}
          <mesh position={[-0.48, 1.52, 2.94]}>
            <boxGeometry args={[0.9, 1.82, 0.06]} />
            <meshStandardMaterial map={rearDoorTex} roughness={0.5} metalness={0.2} />
          </mesh>
          <mesh position={[0.48, 1.52, 2.94]}>
            <boxGeometry args={[0.9, 1.82, 0.06]} />
            <meshStandardMaterial map={rearDoorTex} roughness={0.5} metalness={0.2} />
          </mesh>
          {/* Center Door Seam */}
          <mesh position={[0, 1.52, 2.96]}>
            <boxGeometry args={[0.04, 1.84, 0.06]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          {/* Vertical Locking Bars & Handles */}
          <mesh position={[-0.18, 1.52, 2.98]}>
            <cylinderGeometry args={[0.025, 0.025, 1.76, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.25} />
          </mesh>
          <mesh position={[0.18, 1.52, 2.98]}>
            <cylinderGeometry args={[0.025, 0.025, 1.76, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.25} />
          </mesh>
          {/* Door Hinges */}
          {[-0.93, 0.93].map((hx, hi) =>
            [0.9, 1.52, 2.15].map((hy, vi) => (
              <mesh key={`${hi}_${vi}`} position={[hx, hy, 2.97]}>
                <boxGeometry args={[0.12, 0.1, 0.06]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.3} />
              </mesh>
            ))
          )}
        </group>
      )}

      {/* Rear Bumper & Tail Lights */}
      <mesh position={[0, 0.42, 2.95]}>
        <boxGeometry args={[1.98, 0.16, 0.1]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh position={[-0.75, 0.56, 2.96]}>
        <boxGeometry args={[0.32, 0.18, 0.05]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.0} />
      </mesh>
      <mesh position={[0.75, 0.56, 2.96]}>
        <boxGeometry args={[0.32, 0.18, 0.05]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.0} />
      </mesh>

      {/* 6 Wheels (2 front, 4 rear) */}
      <Wheel pos={[-0.98, 0.36, -2.0]} radius={0.36} width={0.22} />
      <Wheel pos={[0.98, 0.36, -2.0]} radius={0.36} width={0.22} />
      <Wheel pos={[-0.98, 0.36, 0.45]} radius={0.36} width={0.22} />
      <Wheel pos={[0.98, 0.36, 0.45]} radius={0.36} width={0.22} />
      <Wheel pos={[-0.98, 0.36, 1.9]} radius={0.36} width={0.22} />
      <Wheel pos={[0.98, 0.36, 1.9]} radius={0.36} width={0.22} />
    </group>
  );
}

function BikeMesh({ color }: { color: string }) {
  return (
    <group>
      {/* Frame & Engine */}
      <mesh position={[0, 0.55, 0]} castShadow>
        <boxGeometry args={[0.3, 0.38, 1.25]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} />
      </mesh>
      {/* Fuel Tank */}
      <mesh position={[0, 0.8, -0.18]} castShadow>
        <boxGeometry args={[0.36, 0.24, 0.52]} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.4} />
      </mesh>
      {/* Seat */}
      <mesh position={[0, 0.78, 0.34]}>
        <boxGeometry args={[0.3, 0.14, 0.62]} />
        <meshStandardMaterial color="#111827" roughness={0.8} />
      </mesh>
      {/* Handlebars */}
      <mesh position={[0, 1.0, -0.58]}>
        <boxGeometry args={[0.78, 0.06, 0.06]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.7} />
      </mesh>
      {/* Headlight */}
      <mesh position={[0, 0.84, -0.76]}>
        <sphereGeometry args={[0.11, 10, 10]} />
        <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={1} />
      </mesh>
      {/* Tail Light */}
      <mesh position={[0, 0.72, 0.74]}>
        <boxGeometry args={[0.16, 0.1, 0.04]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.95} />
      </mesh>
      {/* 2 Wheels */}
      <Wheel pos={[0, 0.32, -0.68]} radius={0.32} width={0.14} />
      <Wheel pos={[0, 0.32, 0.68]} radius={0.32} width={0.16} />
    </group>
  );
}

function TrafficVehicleMesh({
  item,
  texScale,
}: {
  item: TrafficEntity;
  texScale: number;
}) {
  if (item.kind === "obstacle") {
    if (item.obstacleType === "police_naka" || item.obstacleType === "barricade") {
      return (
        <group position={[item.x, 0, item.z]}>
          <mesh position={[-0.95, 0.45, 0]} rotation={[0.18, 0, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.06, 0.95, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.5} />
          </mesh>
          <mesh position={[0.95, 0.45, 0]} rotation={[0.18, 0, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.06, 0.95, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.5} />
          </mesh>
          <mesh position={[0, 0.65, 0]} castShadow>
            <boxGeometry args={[item.width, 0.42, 0.16]} />
            <meshStandardMaterial color="#facc15" roughness={0.45} />
          </mesh>
          {[-0.75, -0.25, 0.25, 0.75].map((sx, i) => (
            <mesh key={i} position={[sx, 0.65, 0.01]}>
              <boxGeometry args={[0.2, 0.44, 0.18]} />
              <meshStandardMaterial color="#18181b" />
            </mesh>
          ))}
          <mesh position={[-0.85, 0.98, 0]}>
            <sphereGeometry args={[0.14, 10, 10]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.6} />
          </mesh>
          <mesh position={[0.85, 0.98, 0]}>
            <sphereGeometry args={[0.14, 10, 10]} />
            <meshStandardMaterial color="#3b82f6" emissive="#3b82f6" emissiveIntensity={1.6} />
          </mesh>
          {/* Red Danger Ground Outline */}
          <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[item.width + 0.25, 0.55]} />
            <meshBasicMaterial color="#ef4444" transparent opacity={0.55} />
          </mesh>
        </group>
      );
    }

    if (item.obstacleType === "cone") {
      return (
        <group position={[item.x, 0, item.z]}>
          <mesh position={[0, 0.48, 0]} castShadow>
            <coneGeometry args={[0.34, 0.92, 14]} />
            <meshStandardMaterial
              color="#f97316"
              emissive="#ea580c"
              emissiveIntensity={0.35}
              roughness={0.4}
            />
          </mesh>
          <mesh position={[0, 0.56, 0]}>
            <cylinderGeometry args={[0.13, 0.18, 0.14, 14]} />
            <meshStandardMaterial color="#f8fafc" emissive="#ffffff" emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.23, 0.27, 0.13, 14]} />
            <meshStandardMaterial color="#f8fafc" emissive="#ffffff" emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[0, 0.05, 0]} castShadow>
            <boxGeometry args={[0.76, 0.1, 0.76]} />
            <meshStandardMaterial color="#ef4444" roughness={0.6} />
          </mesh>
        </group>
      );
    }

    if (item.obstacleType === "stall" || item.obstacleType === "construction") {
      return (
        <group position={[item.x, 0, item.z]}>
          <mesh position={[0, 0.72, 0]} castShadow>
            <boxGeometry args={[1.95, 0.24, 1.5]} />
            <meshStandardMaterial color="#92400e" roughness={0.8} />
          </mesh>
          <mesh position={[-0.85, 1.3, -0.65]}>
            <cylinderGeometry args={[0.04, 0.04, 1.2, 6]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          <mesh position={[0.85, 1.3, -0.65]}>
            <cylinderGeometry args={[0.04, 0.04, 1.2, 6]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          <mesh position={[-0.85, 1.3, 0.65]}>
            <cylinderGeometry args={[0.04, 0.04, 1.2, 6]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          <mesh position={[0.85, 1.3, 0.65]}>
            <cylinderGeometry args={[0.04, 0.04, 1.2, 6]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          <mesh position={[0, 1.9, 0]} castShadow>
            <boxGeometry args={[2.1, 0.14, 1.7]} />
            <meshStandardMaterial color="#e11d48" roughness={0.6} />
          </mesh>
          <mesh position={[0, 2.08, 0]}>
            <sphereGeometry args={[0.14, 8, 8]} />
            <meshStandardMaterial color="#facc15" emissive="#f59e0b" emissiveIntensity={1.5} />
          </mesh>
          <mesh position={[-0.45, 0.96, 0]}>
            <sphereGeometry args={[0.26, 10, 8]} />
            <meshStandardMaterial color="#facc15" />
          </mesh>
          <mesh position={[0.45, 0.96, 0]}>
            <sphereGeometry args={[0.26, 10, 8]} />
            <meshStandardMaterial color="#16a34a" />
          </mesh>
          <Wheel pos={[-0.95, 0.38, 0]} radius={0.38} width={0.12} />
          <Wheel pos={[0.95, 0.38, 0]} radius={0.38} width={0.12} />
        </group>
      );
    }

    if (item.obstacleType === "pothole") {
      return (
        <group position={[item.x, 0.02, item.z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.82, 1.05, 18]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
          <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.84, 16]} />
            <meshStandardMaterial color="#09090b" />
          </mesh>
        </group>
      );
    }

    if (item.obstacleType === "divider") {
      return (
        <group position={[item.x, 0, item.z]}>
          <mesh position={[0, 0.25, 0]} castShadow>
            <boxGeometry args={[1.35, 0.5, 2.1]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.68, 0]} castShadow>
            <boxGeometry args={[0.75, 0.44, 2.05]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.94, 0]}>
            <boxGeometry args={[0.78, 0.12, 2.08]} />
            <meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={0.4} />
          </mesh>
        </group>
      );
    }

    if (item.obstacleType === "animal") {
      return (
        <group position={[item.x, 0, item.z]} rotation={[0, 0.3, 0]}>
          <mesh position={[0, 0.72, 0]} castShadow>
            <capsuleGeometry args={[0.36, 0.85, 8, 12]} />
            <meshStandardMaterial color="#f5f5f4" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.96, 0.58]} castShadow>
            <sphereGeometry args={[0.25, 10, 10]} />
            <meshStandardMaterial color="#e7e5e4" roughness={0.85} />
          </mesh>
          {[-0.22, 0.22].map((lx, i) =>
            [-0.4, 0.4].map((lz, j) => (
              <mesh key={`${i}_${j}`} position={[lx, 0.28, lz]}>
                <cylinderGeometry args={[0.07, 0.06, 0.56, 8]} />
                <meshStandardMaterial color="#d6d3d1" />
              </mesh>
            ))
          )}
        </group>
      );
    }

    // Detailed fallen cargo crate / container obstacle
    return (
      <group position={[item.x, 0, item.z]}>
        <mesh position={[0, item.height / 2, 0]} castShadow>
          <boxGeometry args={[item.width, item.height, item.length]} />
          <meshStandardMaterial color="#b45309" roughness={0.75} />
        </mesh>
        <mesh position={[0, item.height / 2, 0]}>
          <boxGeometry args={[item.width + 0.05, 0.14, item.length + 0.05]} />
          <meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={0.35} />
        </mesh>
        <mesh position={[0, item.height + 0.04, 0]}>
          <boxGeometry args={[item.width * 0.9, 0.08, item.length * 0.9]} />
          <meshStandardMaterial color="#78350f" />
        </mesh>
      </group>
    );
  }

  return (
    <group position={[item.x, 0, item.z]}>
      {item.vehicleType === "auto" && <AutoRickshawMesh texScale={texScale} />}
      {item.vehicleType === "motorcycle" && <BikeMesh color={item.color} />}
      {(item.vehicleType === "truck" ||
        item.vehicleType === "dj_truck" ||
        item.vehicleType === "bus") && (
        <TruckMesh
          color={item.color}
          isDj={item.vehicleType === "dj_truck"}
          texScale={texScale}
        />
      )}
      {(item.vehicleType === "car" ||
        item.vehicleType === "police" ||
        item.vehicleType === "vip" ||
        item.vehicleType === "tractor" ||
        !item.vehicleType) && (
        <CarMesh
          color={item.color}
          isPolice={item.vehicleType === "police"}
          isVip={item.vehicleType === "vip"}
        />
      )}
    </group>
  );
}

export function TrafficManager({ simRef }: TrafficManagerProps) {
  const [items, setItems] = useState<TrafficEntity[]>([]);
  const texScale = useGameStore((s) =>
    s.saveData.qualityLevel === "low" ? 0.5 : 1
  );

  useFrame(() => {
    const sim = simRef.current;
    if (!sim) return;
    setItems(sim.traffic.filter((t) => t.z < sim.player.z + 0.8));
  });

  return (
    <group>
      {items.map((item) => (
        <TrafficVehicleMesh key={item.id} item={item} texScale={texScale} />
      ))}
    </group>
  );
}
