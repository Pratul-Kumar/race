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
    // 1. Recognisable Striped Police Barricade (A-Frame legs + striped beam + beacons)
    if (item.obstacleType === "police_naka" || item.obstacleType === "barricade") {
      return (
        <group position={[item.x, 0, item.z]}>
          {/* Left & Right A-Frame Support Legs */}
          <mesh position={[-0.95, 0.45, 0]} rotation={[0.18, 0, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.06, 0.95, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.5} />
          </mesh>
          <mesh position={[0.95, 0.45, 0]} rotation={[0.18, 0, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.06, 0.95, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.5} />
          </mesh>
          {/* Main Yellow Cross-Beam */}
          <mesh position={[0, 0.65, 0]} castShadow>
            <boxGeometry args={[item.width, 0.42, 0.16]} />
            <meshStandardMaterial color="#facc15" roughness={0.45} />
          </mesh>
          {/* Black Hazard Stripes */}
          {[-0.75, -0.25, 0.25, 0.75].map((sx, i) => (
            <mesh key={i} position={[sx, 0.65, 0.01]}>
              <boxGeometry args={[0.2, 0.44, 0.18]} />
              <meshStandardMaterial color="#18181b" />
            </mesh>
          ))}
          {/* Red & Blue Warning Beacons */}
          <mesh position={[-0.85, 0.95, 0]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1} />
          </mesh>
          <mesh position={[0.85, 0.95, 0]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshStandardMaterial color="#3b82f6" emissive="#3b82f6" emissiveIntensity={1} />
          </mesh>
        </group>
      );
    }

    // 2. Recognisable Traffic Cone with White Reflective Bands & Heavy Black Base
    if (item.obstacleType === "cone") {
      return (
        <group position={[item.x, 0, item.z]}>
          <mesh position={[0, 0.48, 0]} castShadow>
            <coneGeometry args={[0.34, 0.92, 14]} />
            <meshStandardMaterial color="#f97316" roughness={0.45} />
          </mesh>
          {/* White Reflective Bands */}
          <mesh position={[0, 0.56, 0]}>
            <cylinderGeometry args={[0.13, 0.18, 0.14, 14]} />
            <meshStandardMaterial color="#f8fafc" emissive="#ffffff" emissiveIntensity={0.25} />
          </mesh>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.23, 0.27, 0.13, 14]} />
            <meshStandardMaterial color="#f8fafc" emissive="#ffffff" emissiveIntensity={0.25} />
          </mesh>
          <mesh position={[0, 0.05, 0]} castShadow>
            <boxGeometry args={[0.72, 0.1, 0.72]} />
            <meshStandardMaterial color="#18181b" roughness={0.8} />
          </mesh>
        </group>
      );
    }

    // 3. Recognisable Indian Thela / Handcart (Wooden bed, spoked wheels, canopy)
    if (item.obstacleType === "stall" || item.obstacleType === "construction") {
      return (
        <group position={[item.x, 0, item.z]}>
          {/* Cart Wooden Bed */}
          <mesh position={[0, 0.72, 0]} castShadow>
            <boxGeometry args={[1.95, 0.24, 1.5]} />
            <meshStandardMaterial color="#92400e" roughness={0.8} />
          </mesh>
          {/* Cart Canopy Poles */}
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
          {/* Colorful Canopy Roof */}
          <mesh position={[0, 1.9, 0]} castShadow>
            <boxGeometry args={[2.1, 0.14, 1.7]} />
            <meshStandardMaterial color="#e11d48" roughness={0.6} />
          </mesh>
          {/* Cart Goods / Baskets */}
          <mesh position={[-0.45, 0.96, 0]}>
            <sphereGeometry args={[0.26, 10, 8]} />
            <meshStandardMaterial color="#facc15" />
          </mesh>
          <mesh position={[0.45, 0.96, 0]}>
            <sphereGeometry args={[0.26, 10, 8]} />
            <meshStandardMaterial color="#16a34a" />
          </mesh>
          {/* 2 Large Cart Wheels */}
          <mesh position={[-0.95, 0.38, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.38, 0.38, 0.12, 14]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh position={[0.95, 0.38, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.38, 0.38, 0.12, 14]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
        </group>
      );
    }

    if (item.obstacleType === "pothole") {
      return (
        <mesh position={[item.x, 0.03, item.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.9, 16]} />
          <meshStandardMaterial color="#09090b" />
        </mesh>
      );
    }

    return (
      <group position={[item.x, 0, item.z]}>
        <mesh position={[0, item.height / 2, 0]} castShadow>
          <boxGeometry args={[item.width, item.height, item.length]} />
          <meshStandardMaterial color={item.color} roughness={0.6} />
        </mesh>
      </group>
    );
  }

  // DJ Truck with Neon & Giant Speakers
  if (item.vehicleType === "dj_truck") {
    return (
      <group position={[item.x, 0, item.z]}>
        <mesh position={[0, 1.3, 0]} castShadow>
          <boxGeometry args={[item.width, 2.0, item.length]} />
          <meshStandardMaterial color="#6d28d9" roughness={0.35} />
        </mesh>
        <mesh position={[-0.52, 1.35, item.length / 2 + 0.04]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.45, 0.45, 0.1, 16]} />
          <meshStandardMaterial color="#111827" emissive="#ec4899" emissiveIntensity={0.45} />
        </mesh>
        <mesh position={[0.52, 1.35, item.length / 2 + 0.04]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.45, 0.45, 0.1, 16]} />
          <meshStandardMaterial color="#111827" emissive="#ec4899" emissiveIntensity={0.45} />
        </mesh>
        <mesh position={[0, 2.38, 0]}>
          <boxGeometry args={[item.width * 0.9, 0.18, item.length * 0.85]} />
          <meshStandardMaterial color="#f472b6" emissive="#ec4899" emissiveIntensity={0.9} />
        </mesh>
      </group>
    );
  }

  // Pure Three.js Rounded Cartoon Vehicle
  return (
    <group position={[item.x, 0, item.z]}>
      <mesh
        position={[0, item.height * 0.42, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow
      >
        <capsuleGeometry
          args={[
            item.width * 0.46,
            Math.max(0.4, item.length - item.width * 0.9),
            8,
            14,
          ]}
        />
        <meshStandardMaterial color={item.color} roughness={0.35} metalness={0.25} />
      </mesh>
      <mesh position={[0, item.height * 0.8, 0]} castShadow>
        <sphereGeometry args={[item.width * 0.44, 12, 10]} />
        <meshStandardMaterial
          color={
            item.vehicleType === "auto"
              ? "#111827"
              : item.vehicleType === "car"
                ? "#18181b"
                : item.color
          }
          roughness={0.45}
        />
      </mesh>
      {(item.vehicleType === "police" || item.vehicleType === "vip") && (
        <mesh position={[0, item.height + 0.1, 0]}>
          <sphereGeometry args={[0.18, 10, 10]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1} />
        </mesh>
      )}
      <mesh position={[-item.width * 0.3, item.height * 0.4, item.length / 2 - 0.1]}>
        <sphereGeometry args={[0.13, 8, 8]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.85} />
      </mesh>
      <mesh position={[item.width * 0.3, item.height * 0.4, item.length / 2 - 0.1]}>
        <sphereGeometry args={[0.13, 8, 8]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.85} />
      </mesh>
    </group>
  );
}

export function TrafficManager({ simRef }: TrafficManagerProps) {
  const [items, setItems] = useState<TrafficEntity[]>([]);

  useFrame(() => {
    const sim = simRef.current;
    if (!sim) return;
    setItems(sim.traffic.filter((t) => t.z < sim.player.z + 0.8));
  });

  return (
    <group>
      {items.map((item) => (
        <TrafficVehicleMesh key={item.id} item={item} />
      ))}
    </group>
  );
}
