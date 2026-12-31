"use client";

import { useAnimations, useFBX, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import React, { Component, Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { clone as skeletonClone } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { AnimationState } from "@/types/game";

interface ErrorBoundaryProps {
  fallback: React.ReactNode;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ModelErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function AnimatedCharacterInner({
  sourceScene,
  animations,
  targetHeight,
  animState,
  rotationY = Math.PI,
}: {
  sourceScene: THREE.Object3D;
  animations: THREE.AnimationClip[];
  targetHeight: number;
  animState?: AnimationState;
  rotationY?: number;
}) {
  const groupRef = useRef<THREE.Group>(null);

  const { clonedScene, normScale, xOffset, yOffset, zOffset } = useMemo(() => {
    const clone = skeletonClone(sourceScene);
    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.frustumCulled = false;
      }
    });
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const h = Math.max(0.01, size.y);
    const scale = targetHeight / h;
    const minY = box.min.y * scale;
    return {
      clonedScene: clone,
      normScale: scale,
      xOffset: -center.x * scale,
      yOffset: -minY,
      zOffset: -center.z * scale,
    };
  }, [sourceScene, targetHeight]);

  const { actions } = useAnimations(animations, groupRef);

  useEffect(() => {
    if (!actions) return;
    const names = Object.keys(actions);
    if (names.length === 0) return;

    const preferred =
      names.find((n) =>
        n
          .toLowerCase()
          .includes(animState === "kick" ? "kick" : animState ?? "run")
      ) ?? names[0];

    const action = actions[preferred];
    if (action) {
      action.reset().fadeIn(0.15).play();
      action.setEffectiveTimeScale(animState === "idle" ? 0.25 : 1.15);
      return () => {
        action.fadeOut(0.15);
      };
    }
  }, [actions, animState]);

  useFrame((_, dt) => {
    const g = groupRef.current;
    if (!g) return;
    let targetRotZ = 0;
    let targetRotX = 0;
    let targetY = yOffset;

    if (animState === "kick") {
      targetRotZ = 0.35;
      targetRotX = -0.25;
      targetY = yOffset + 0.18;
    } else if (animState === "fall" || animState === "hit") {
      targetRotX = -0.5;
    }

    const r = Math.min(1, dt * 18);
    g.position.y = THREE.MathUtils.lerp(g.position.y, targetY, r);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetRotX, r);
    g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, targetRotZ, r);
  });

  return (
    <group
      ref={groupRef}
      position={[0, yOffset, 0]}
      rotation={[0, rotationY, 0]}
    >
      <primitive
        object={clonedScene}
        scale={normScale}
        position={[xOffset, 0, zOffset]}
      />
    </group>
  );
}

function GLBInner(props: {
  url: string;
  targetHeight: number;
  animState?: AnimationState;
  rotationY?: number;
}) {
  const { scene, animations } = useGLTF(props.url);
  return (
    <AnimatedCharacterInner
      sourceScene={scene}
      animations={animations}
      targetHeight={props.targetHeight}
      animState={props.animState}
      rotationY={props.rotationY}
    />
  );
}

function FBXInner(props: {
  url: string;
  targetHeight: number;
  animState?: AnimationState;
  rotationY?: number;
}) {
  const fbx = useFBX(props.url);
  return (
    <AnimatedCharacterInner
      sourceScene={fbx}
      animations={fbx.animations ?? []}
      targetHeight={props.targetHeight}
      animState={props.animState}
      rotationY={props.rotationY}
    />
  );
}

interface SafeGLBModelProps {
  url: string;
  targetHeight: number;
  animState?: AnimationState;
  rotationY?: number;
  fallback: React.ReactNode;
}

const availableModelCache = new Map<string, boolean>([
  ["/models/modi_run.fbx", true],
  ["/models/modi.glb", true],
  ["/models/rahul.glb", true],
  ["/models/auto.glb", true],
  ["/models/scorpio.glb", true],
  ["/models/truck.glb", true],
  ["/models/bike.glb", false],
  ["/models/jeep.glb", false],
  ["/models/fiat.glb", false],
  ["/models/scorpio_n.glb", false],
  ["/models/indian_market.glb", false],
  ["/models/highway_attack.glb", false],
]);

if (typeof window !== "undefined") {
  useFBX.preload("/models/modi_run.fbx");
  useGLTF.preload("/models/modi.glb");
  useGLTF.preload("/models/rahul.glb");
}

export function SafeGLBModel({
  url,
  targetHeight,
  animState,
  rotationY = Math.PI,
  fallback,
}: SafeGLBModelProps) {
  const [exists, setExists] = React.useState<boolean | null>(() =>
    availableModelCache.has(url) ? availableModelCache.get(url)! : null
  );

  useEffect(() => {
    if (availableModelCache.has(url)) {
      return;
    }
    let cancelled = false;
    fetch(url, { method: "HEAD" })
      .then((res) => {
        const ok = res.ok;
        availableModelCache.set(url, ok);
        if (!cancelled) setExists(ok);
      })
      .catch(() => {
        availableModelCache.set(url, false);
        if (!cancelled) setExists(false);
      });
    return () => {
      cancelled = true;
    };
  }, [url]);

  if (!exists) {
    return <>{fallback}</>;
  }

  const isFbx = url.toLowerCase().endsWith(".fbx");

  return (
    <ModelErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        {isFbx ? (
          <FBXInner
            url={url}
            targetHeight={targetHeight}
            animState={animState}
            rotationY={rotationY}
          />
        ) : (
          <GLBInner
            url={url}
            targetHeight={targetHeight}
            animState={animState}
            rotationY={rotationY}
          />
        )}
      </Suspense>
    </ModelErrorBoundary>
  );
}
