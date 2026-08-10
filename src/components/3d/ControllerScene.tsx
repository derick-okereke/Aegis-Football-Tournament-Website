'use client';

import { useRef, useEffect, useMemo, Suspense, MutableRefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF, Environment, Float } from '@react-three/drei';
import * as THREE from 'three';

interface ControllerModelProps {
  scrollRef?: MutableRefObject<number>;
}

function ControllerModel({ scrollRef }: ControllerModelProps) {
  const { scene } = useGLTF('/models/controller.glb');
  const groupRef = useRef<THREE.Group>(null!);
  const springScale = useRef(0);

  // Clone, auto-fit, and center the controller
  const clonedScene = useMemo(() => {
    if (!scene) return new THREE.Group();
    const clone = scene.clone();

    // Compute bounding box
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z);

    // Scale so max dimension is 2.2 units
    const scale = 2.2 / (maxDim || 1);
    clone.scale.setScalar(scale);

    // Center model at [0, 0, 0]
    const center = new THREE.Vector3();
    box.getCenter(center);
    clone.position.copy(center).multiplyScalar(-scale);

    // Optional: enhance materials slightly (increase metalness, adjust roughness)
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (mesh.material) {
          if (Array.isArray(mesh.material)) {
            mesh.material = mesh.material.map((m) => {
              const mat = m.clone() as THREE.MeshStandardMaterial;
              if (mat.roughness !== undefined) mat.roughness = Math.max(0.15, mat.roughness * 0.8);
              if (mat.metalness !== undefined) mat.metalness = Math.min(0.9, mat.metalness * 1.2);
              return mat;
            });
          } else {
            const mat = mesh.material.clone() as THREE.MeshStandardMaterial;
            if (mat.roughness !== undefined) mat.roughness = Math.max(0.15, mat.roughness * 0.8);
            if (mat.metalness !== undefined) mat.metalness = Math.min(0.9, mat.metalness * 1.2);
            mesh.material = mat;
          }
        }
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });

    return clone;
  }, [scene]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    if (scrollRef) {
      const scroll = scrollRef.current; // 0 → 1
      const fadeEnd = 0.35;
      const visibility = 1 - Math.min(scroll / fadeEnd, 1);
      const scale = visibility * 1.0;
      springScale.current += (scale - springScale.current) * 8 * delta;
      groupRef.current.scale.setScalar(Math.max(0, springScale.current));
      groupRef.current.rotation.y += delta * 0.4;
      groupRef.current.rotation.x = Math.sin(scroll * Math.PI) * 0.2; // tilt slightly during scroll
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={clonedScene} />
    </group>
  );
}

interface HomeControllerSceneProps {
  scrollRef: MutableRefObject<number>;
}

export function HomeControllerScene({ scrollRef }: HomeControllerSceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0.5, 4], fov: 45 }}
      style={{ width: '100%', height: '100%' }}
      gl={{ antialias: true, alpha: true }}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 10, 5]} intensity={1.8} color="#FFD060" />
        <pointLight position={[-3, 2, -3]} intensity={1.0} color="#C9A227" />
        <Environment preset="studio" />
        <Float speed={1.5} rotationIntensity={0.4} floatIntensity={0.6}>
          <ControllerModel scrollRef={scrollRef} />
        </Float>
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload('/models/controller.glb');
