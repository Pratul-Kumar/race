"use client";

import { useFrame } from "@react-three/fiber";
import { useState } from "react";
import type { GameSimulation } from "@/game/engine/GameSimulation";
import type { TrafficEntity } from "@/types/game";

interface TrafficManagerProps {
  simRef: React.MutableRefObject<GameSimulation | null>;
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

function AutoRickshawMesh() {
  return (
    <group>
      {/* Green lower body */}
      <mesh position={[0, 0.52, 0.15]} castShadow>
        <boxGeometry args={[1.28, 0.58, 2.0]} />
        <meshStandardMaterial color="#16a34a" roughness={0.45} />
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
}: {
  color: string;
  isDj?: boolean;
}) {
  const cabColor = isDj ? "#db2777" : "#f59e0b";
  const boxColor = isDj ? "#5b21b6" : color;

  return (
    <group>
      {/* Front Cab */}
      <mesh position={[0, 1.05, -2.0]} castShadow>
        <boxGeometry args={[1.9, 1.45, 1.5]} />
        <meshStandardMaterial color={cabColor} roughness={0.4} />
      </mesh>
      {/* Cab Windshield */}
      <mesh position={[0, 1.32, -2.76]}>
        <boxGeometry args={[1.64, 0.56, 0.05]} />
        <meshStandardMaterial color="#bae6fd" roughness={0.15} metalness={0.3} />
      </mesh>
      {/* Cargo Box */}
      <mesh position={[0, 1.45, 0.8]} castShadow>
        <boxGeometry args={[2.05, 2.0, 4.1]} />
        <meshStandardMaterial color={boxColor} roughness={0.5} />
      </mesh>
      {/* Decorative Indian Truck Side Trim */}
      <mesh position={[0, 0.9, 0.8]}>
        <boxGeometry args={[2.08, 0.22, 4.05]} />
        <meshStandardMaterial color="#facc15" />
      </mesh>
      {/* DJ Speakers or Rear Cargo Doors */}
      {isDj ? (
        <>
          <mesh position={[-0.52, 1.5, 2.88]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.42, 0.42, 0.1, 16]} />
            <meshStandardMaterial color="#111827" emissive="#ec4899" emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[0.52, 1.5, 2.88]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.42, 0.42, 0.1, 16]} />
            <meshStandardMaterial color="#111827" emissive="#ec4899" emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[0, 2.52, 0.8]}>
            <boxGeometry args={[1.9, 0.16, 3.8]} />
            <meshStandardMaterial color="#f472b6" emissive="#ec4899" emissiveIntensity={0.9} />
          </mesh>
        </>
      ) : (
        <mesh position={[0, 1.45, 2.86]}>
          <boxGeometry args={[1.85, 1.75, 0.05]} />
          <meshStandardMaterial color="#92400e" />
        </mesh>
      )}
      {/* Tail Lights */}
      <mesh position={[-0.75, 0.56, 2.88]}>
        <boxGeometry args={[0.32, 0.18, 0.04]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.95} />
      </mesh>
      <mesh position={[0.75, 0.56, 2.88]}>
        <boxGeometry args={[0.32, 0.18, 0.04]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.95} />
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

function TrafficVehicleMesh({ item }: { item: TrafficEntity }) {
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

    return (
      <group position={[item.x, 0, item.z]}>
        <mesh position={[0, item.height / 2, 0]} castShadow>
          <boxGeometry args={[item.width, item.height, item.length]} />
          <meshStandardMaterial color={item.color} roughness={0.6} />
        </mesh>
      </group>
    );
  }

  return (
    <group position={[item.x, 0, item.z]}>
      {item.vehicleType === "auto" && <AutoRickshawMesh />}
      {item.vehicleType === "motorcycle" && <BikeMesh color={item.color} />}
      {(item.vehicleType === "truck" ||
        item.vehicleType === "dj_truck" ||
        item.vehicleType === "bus") && (
        <TruckMesh color={item.color} isDj={item.vehicleType === "dj_truck"} />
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
