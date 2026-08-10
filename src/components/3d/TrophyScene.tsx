'use client';

import { useRef, useEffect, useMemo, Suspense, MutableRefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF, Environment, Float } from '@react-three/drei';
import * as THREE from 'three';

// ─── Trophy Model ───────────────────────────────────────────────────────────

interface TrophyModelProps {
  scrollRef?: MutableRefObject<number>;
  mode: 'home' | 'champion';
}

function TrophyModel({ scrollRef, mode }: TrophyModelProps) {
  const { scene } = useGLTF('/models/trophy.glb');
  const groupRef = useRef<THREE.Group>(null!);
  const springScale = useRef(0);
  const targetScale = useRef(mode === 'home' ? 1 : 0);

  // Clone, auto-fit, center, and enhance materials for a premium gold look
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

    // Apply materials
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        
        // Let's create a premium metallic gold material
        const goldMaterial = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#DFB840'),
          metalness: 0.95,
          roughness: 0.15,
          envMapIntensity: 2.0,
        });

        mesh.material = goldMaterial;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });

    return clone;
  }, [scene]);

  useEffect(() => {
    if (mode === 'champion') {
      // Spring animate in on champion page
      const start = Date.now();
      const animate = () => {
        const t = Math.min((Date.now() - start) / 1000, 1);
        const spring = 1 - Math.pow(1 - t, 3) * Math.cos(t * Math.PI * 3);
        targetScale.current = Math.max(0, spring * 1.2);
        if (t < 1) requestAnimationFrame(animate);
        else targetScale.current = 1;
      };
      animate();
    }
  }, [mode]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    if (mode === 'home' && scrollRef) {
      const scroll = scrollRef.current; // 0 → 1
      const fadeEnd = 0.35;
      const visibility = 1 - Math.min(scroll / fadeEnd, 1);
      const scale = visibility * 1.0;
      springScale.current += (scale - springScale.current) * 8 * delta;
      groupRef.current.scale.setScalar(Math.max(0, springScale.current));
      groupRef.current.rotation.y += delta * 0.3;
    }

    if (mode === 'champion') {
      springScale.current += (targetScale.current - springScale.current) * 6 * delta;
      groupRef.current.scale.setScalar(Math.max(0, springScale.current));
      groupRef.current.rotation.y += delta * 0.4;
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={clonedScene} />
    </group>
  );
}

// ─── Exported Scene Components ───────────────────────────────────────────────

interface HomeTrophySceneProps {
  scrollRef: MutableRefObject<number>;
}

export function HomeTrophyScene({ scrollRef }: HomeTrophySceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0.5, 4], fov: 45 }}
      style={{ width: '100%', height: '100%' }}
      gl={{ antialias: true, alpha: true }}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={0.3} />
        <directionalLight position={[5, 10, 5]} intensity={1.5} color="#FFD060" />
        <pointLight position={[-3, 2, -3]} intensity={0.8} color="#C9A227" />
        <Environment preset="studio" />
        <Float speed={1.2} rotationIntensity={0.3} floatIntensity={0.5}>
          <TrophyModel scrollRef={scrollRef} mode="home" />
        </Float>
      </Suspense>
    </Canvas>
  );
}

export function ChampionTrophyScene() {
  return (
    <Canvas
      camera={{ position: [0, 0.5, 4], fov: 45 }}
      style={{ width: '100%', height: '100%' }}
      gl={{ antialias: true, alpha: true }}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 10, 5]} intensity={2} color="#FFD060" />
        <pointLight position={[-3, 2, -3]} intensity={1} color="#C9A227" />
        <spotLight position={[0, 8, 0]} angle={0.3} penumbra={0.5} intensity={2} color="#FFD060" />
        <Environment preset="studio" />
        <TrophyModel mode="champion" />
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload('/models/trophy.glb');
