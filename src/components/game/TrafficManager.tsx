"use client";

import { useFrame } from "@react-three/fiber";
import { useState } from "react";
import { SafeGLBModel } from "@/components/game/GLBModel";
import { getVehicleModelEntry } from "@/game/assets/modelRegistry";
import type { GameSimulation } from "@/game/engine/GameSimulation";
import type { TrafficEntity } from "@/types/game";

interface TrafficManagerProps {
  simRef: React.MutableRefObject<GameSimulation | null>;
}

function TrafficVehicleMesh({ item }: { item: TrafficEntity }) {
  if (item.kind === "obstacle") {
    if (item.obstacleType === "police_naka") {
      return (
        <group position={[item.x, 0, item.z]}>
          {/* Striped POLICE NAKA Barricade */}
          <mesh position={[0, 0.52, 0]} castShadow>
            <boxGeometry args={[item.width, 0.85, 0.3]} />
            <meshStandardMaterial color="#facc15" roughness={0.5} />
          </mesh>
          <mesh position={[-0.65, 0.52, 0.02]}>
            <boxGeometry args={[0.35, 0.87, 0.32]} />
            <meshStandardMaterial color="#18181b" />
          </mesh>
          <mesh position={[0.65, 0.52, 0.02]}>
            <boxGeometry args={[0.35, 0.87, 0.32]} />
            <meshStandardMaterial color="#18181b" />
          </mesh>
          <mesh position={[0, 0.52, 0.02]}>
            <boxGeometry args={[0.35, 0.87, 0.32]} />
            <meshStandardMaterial color="#18181b" />
          </mesh>
          {/* Red/Blue Police Beacon */}
          <mesh position={[-0.45, 1.05, 0]}>
            <sphereGeometry args={[0.12, 8, 8]} />
            <meshStandardMaterial
              color="#ef4444"
              emissive="#ef4444"
              emissiveIntensity={1}
            />
          </mesh>
          <mesh position={[0.45, 1.05, 0]}>
            <sphereGeometry args={[0.12, 8, 8]} />
            <meshStandardMaterial
              color="#3b82f6"
              emissive="#3b82f6"
              emissiveIntensity={1}
            />
          </mesh>
        </group>
      );
    }

    if (item.obstacleType === "cone") {
      return (
        <group position={[item.x, 0, item.z]}>
          <mesh position={[0, 0.45, 0]} castShadow>
            <coneGeometry args={[0.35, 0.9, 12]} />
            <meshStandardMaterial color="#f97316" />
          </mesh>
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.42, 0.42, 0.12, 12]} />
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
          <circleGeometry args={[0.9, 16]} />
          <meshStandardMaterial color="#09090b" />
        </mesh>
      );
    }

    if (item.obstacleType === "animal") {
      return (
        <group position={[item.x, 0, item.z]}>
          <mesh position={[0, 0.75, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <capsuleGeometry args={[0.42, 0.85, 8, 12]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0, 1.05, 0.75]}>
            <sphereGeometry args={[0.32, 12, 12]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[-0.22, 1.35, 0.82]}>
            <coneGeometry args={[0.07, 0.25, 8]} />
            <meshStandardMaterial color="#d97706" />
          </mesh>
          <mesh position={[0.22, 1.35, 0.82]}>
            <coneGeometry args={[0.07, 0.25, 8]} />
            <meshStandardMaterial color="#d97706" />
          </mesh>
        </group>
      );
    }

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

  // DJ Truck with Neon & Giant Speakers
  if (item.vehicleType === "dj_truck") {
    return (
      <group position={[item.x, 0, item.z]}>
        <mesh position={[0, 1.3, 0]} castShadow>
          <boxGeometry args={[item.width, 2.0, item.length]} />
          <meshStandardMaterial color="#6d28d9" roughness={0.35} />
        </mesh>
        {/* Giant Rear Speakers facing player */}
        <mesh
          position={[-0.52, 1.35, item.length / 2 + 0.04]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.45, 0.45, 0.1, 16]} />
          <meshStandardMaterial
            color="#111827"
            emissive="#ec4899"
            emissiveIntensity={0.45}
          />
        </mesh>
        <mesh
          position={[0.52, 1.35, item.length / 2 + 0.04]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.45, 0.45, 0.1, 16]} />
          <meshStandardMaterial
            color="#111827"
            emissive="#ec4899"
            emissiveIntensity={0.45}
          />
        </mesh>
        {/* Neon Roof Strip */}
        <mesh position={[0, 2.38, 0]}>
          <boxGeometry args={[item.width * 0.9, 0.18, item.length * 0.85]} />
          <meshStandardMaterial
            color="#f472b6"
            emissive="#ec4899"
            emissiveIntensity={0.9}
          />
        </mesh>
      </group>
    );
  }

  const modelEntry = getVehicleModelEntry(item.vehicleType);
  const proceduralVehicle = (
    <>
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
      <mesh position={[0, item.height * 0.8, 0]}>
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
          <meshStandardMaterial
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={1}
          />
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
    </>
  );

  // Smooth Rounded Cartoon Vehicle Mesh (with Sketchfab GLB override if present in public/models/)
  return (
    <group position={[item.x, 0, item.z]}>
      {modelEntry ? (
        <SafeGLBModel
          url={modelEntry.localPath}
          targetHeight={modelEntry.targetHeight}
          fallback={proceduralVehicle}
        />
      ) : (
        proceduralVehicle
      )}
    </group>
  );
}

export function TrafficManager({ simRef }: TrafficManagerProps) {
  const [items, setItems] = useState<TrafficEntity[]>([]);

  useFrame(() => {
    const sim = simRef.current;
    if (!sim) return;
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
