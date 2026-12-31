"use client";

import { useAnimations, useGLTF } from "@react-three/drei";
import React, { Component, Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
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

function GLBInner({
  url,
  targetHeight,
  animState,
  rotationY = Math.PI,
}: {
  url: string;
  targetHeight: number;
  animState?: AnimationState;
  rotationY?: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF(url);

  const { clonedScene, normScale, yOffset } = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    box.getSize(size);
    const h = Math.max(0.01, size.y);
    const scale = targetHeight / h;
    const minY = box.min.y * scale;
    return {
      clonedScene: clone,
      normScale: scale,
      yOffset: -minY,
    };
  }, [scene, targetHeight]);

  const { actions } = useAnimations(animations, groupRef);

  useEffect(() => {
    if (!actions) return;
    const names = Object.keys(actions);
    if (names.length === 0) return;

    const preferred =
      names.find((n) =>
        n.toLowerCase().includes(animState === "kick" ? "kick" : animState ?? "run")
      ) ?? names[0];

    const action = actions[preferred];
    if (action) {
      action.reset().fadeIn(0.15).play();
      return () => {
        action.fadeOut(0.15);
      };
    }
  }, [actions, animState]);

  return (
    <group ref={groupRef} position={[0, yOffset, 0]} rotation={[0, rotationY, 0]}>
      <primitive object={clonedScene} scale={normScale} />
    </group>
  );
}

interface SafeGLBModelProps {
  url: string;
  targetHeight: number;
  animState?: AnimationState;
  rotationY?: number;
  fallback: React.ReactNode;
}

const availableModelCache = new Map<string, boolean>();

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

  return (
    <ModelErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <GLBInner
          url={url}
          targetHeight={targetHeight}
          animState={animState}
          rotationY={rotationY}
        />
      </Suspense>
    </ModelErrorBoundary>
  );
}
