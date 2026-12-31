"use client";

import { useFrame } from "@react-three/fiber";
import { useState } from "react";
import type { GameSimulation } from "@/game/engine/GameSimulation";
import type { TrafficEntity } from "@/types/game";

interface TrafficManagerProps {
  simRef: React.MutableRefObject<GameSimulation | null>;
}

function TrafficVehicleMesh({ item }: { item: TrafficEntity }) {
  if (item.kind === "obstacle") {
    if (item.obstacleType === "cone") {
      return (
        <group position={[item.x, 0, item.z]}>
          <mesh position={[0, 0.45, 0]} castShadow>
            <coneGeometry args={[0.35, 0.9, 10]} />
            <meshStandardMaterial color="#f97316" />
          </mesh>
          <mesh position={[0, 0.06, 0]}>
            <boxGeometry args={[0.7, 0.12, 0.7]} />
            <meshStandardMaterial color="#18181b" />
          </mesh>
        </group>
      );
    }

    if (item.obstacleType === "pothole") {
      return (
        <mesh
          position={[item.x, 0.03, item.z]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <circleGeometry args={[0.9, 14]} />
          <meshStandardMaterial color="#09090b" />
        </mesh>
      );
    }

    if (item.obstacleType === "animal") {
      // Stylized cartoon cow obstacle for Gaon Express
      return (
        <group position={[item.x, 0, item.z]}>
          <mesh position={[0, 0.75, 0]} castShadow>
            <boxGeometry args={[0.85, 0.75, 1.5]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0, 1.05, 0.8]}>
            <boxGeometry args={[0.55, 0.5, 0.5]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[-0.25, 1.35, 0.85]}>
            <coneGeometry args={[0.07, 0.25, 6]} />
            <meshStandardMaterial color="#d97706" />
          </mesh>
          <mesh position={[0.25, 1.35, 0.85]}>
            <coneGeometry args={[0.07, 0.25, 6]} />
            <meshStandardMaterial color="#d97706" />
          </mesh>
        </group>
      );
    }

    // Default barricade / stall / construction / divider
    return (
      <group position={[item.x, 0, item.z]}>
        <mesh position={[0, item.height / 2, 0]} castShadow>
          <boxGeometry args={[item.width, item.height, item.length]} />
          <meshStandardMaterial color={item.color} roughness={0.6} />
        </mesh>
        <mesh position={[0, item.height * 0.75, 0]}>
          <boxGeometry args={[item.width + 0.04, 0.18, item.length + 0.04]} />
          <meshStandardMaterial color="#18181b" />
        </mesh>
      </group>
    );
  }

  // Vehicle mesh
  return (
    <group position={[item.x, 0, item.z]}>
      {/* Main body */}
      <mesh position={[0, item.height * 0.45, 0]} castShadow>
        <boxGeometry args={[item.width, item.height * 0.65, item.length]} />
        <meshStandardMaterial color={item.color} roughness={0.4} metalness={0.25} />
      </mesh>
      {/* Cabin / Roof */}
      <mesh position={[0, item.height * 0.85, 0]}>
        <boxGeometry
          args={[item.width * 0.84, item.height * 0.35, item.length * 0.55]}
        />
        <meshStandardMaterial
          color={
            item.vehicleType === "auto"
              ? "#111827"
              : item.vehicleType === "car"
                ? "#18181b"
                : item.color
          }
          roughness={0.5}
        />
      </mesh>
      {/* Police / VIP Siren */}
      {(item.vehicleType === "police" || item.vehicleType === "vip") && (
        <mesh position={[0, item.height + 0.12, 0]}>
          <boxGeometry args={[0.45, 0.18, 0.25]} />
          <meshStandardMaterial
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={1}
          />
        </mesh>
      )}
      {/* Tail lights (facing player at +Z) */}
      <mesh position={[-item.width * 0.32, item.height * 0.4, item.length / 2 + 0.02]}>
        <boxGeometry args={[0.26, 0.16, 0.04]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[item.width * 0.32, item.height * 0.4, item.length / 2 + 0.02]}>
        <boxGeometry args={[0.26, 0.16, 0.04]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.8} />
      </mesh>
    </group>
  );
}

export function TrafficManager({ simRef }: TrafficManagerProps) {
  const [items, setItems] = useState<TrafficEntity[]>([]);

  useFrame(() => {
    const sim = simRef.current;
    if (!sim) return;
    // Clone shallow list of active traffic for R3F rendering
    setItems([...sim.traffic]);
  });

  return (
    <group>
      {items.map((item) => (
        <TrafficVehicleMesh key={item.id} item={item} />
      ))}
    </group>
  );
}
