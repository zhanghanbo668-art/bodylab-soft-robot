import { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';

interface Props {
  rodColor?: THREE.Color;
  membraneColor?: THREE.Color;
  membraneOpacity?: number;
  heightScale?: number;
  widthScale?: number;
  airbagExpansions?: [number, number, number];
}

useGLTF.preload('/models/soft_robot.glb');

function RobotModel({
  rodColor, membraneColor, membraneOpacity = 0.75,
  heightScale = 1.0, widthScale = 1.0,
  airbagExpansions = [0.2, 0.2, 0.2],
}: Props) {
  const { scene } = useGLTF('/models/soft_robot.glb');
  const groupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    scene.traverse((child: THREE.Object3D) => {
      if (!(child instanceof THREE.Mesh)) return;
      const nodeName = (child.parent?.name || '').toLowerCase();
      if (nodeName.includes('rod') || nodeName.includes('fiber')) {
        if (rodColor && child.material instanceof THREE.MeshStandardMaterial) child.material.color.copy(rodColor);
      }
      if (nodeName.includes('membrane') || nodeName.includes('airbag') || nodeName.includes('bag')) {
        if (child.material instanceof THREE.MeshStandardMaterial) {
          if (membraneColor) child.material.color.copy(membraneColor);
          child.material.transparent = true;
          child.material.opacity = membraneOpacity;
          child.material.side = THREE.DoubleSide;
          child.material.emissive = new THREE.Color('#0b0b10');
        }
      }
      if (!nodeName.includes('rod') && !nodeName.includes('fiber') && !nodeName.includes('membrane') && !nodeName.includes('airbag') && !nodeName.includes('bag')) {
        if (child.material instanceof THREE.MeshStandardMaterial) child.material.color.set('#11111a');
      }
    });
  }, [scene, rodColor, membraneColor, membraneOpacity]);

  useFrame(() => {
    if (!groupRef.current) return;
    const t = performance.now() * 0.001;
    const breath = 1 + Math.sin(t * 0.8) * 0.015;
    const avgExpansion = (airbagExpansions[0] + airbagExpansions[1] + airbagExpansions[2]) / 3;
    if (avgExpansion < 0.3) groupRef.current.scale.setScalar(breath);
  });

  const effScaleX = widthScale * 0.8;
  const effScaleY = heightScale * 1.5;
  const effScaleZ = widthScale * 0.8;

  return (
    <group ref={groupRef}>
      <group rotation={[-Math.PI / 2, 0, 0]}>
        <group scale={[effScaleX, effScaleY, effScaleZ]}>
          <group position={[-0.1, 7.9, -2.0]}>
            <primitive object={scene} />
          </group>
        </group>
      </group>
    </group>
  );
}

export function ModelScene({ rodColor, membraneColor, membraneOpacity, heightScale = 1.0, widthScale = 1.0, airbagExpansions }: Props) {
  return (
    <div className="h-full min-h-[450px] w-full overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_top,rgba(74,222,128,0.10),transparent_35%),radial-gradient(circle_at_80%_20%,rgba(236,72,153,0.10),transparent_30%),linear-gradient(180deg,#0A0A0F_0%,#11111A_100%)]">
      <Suspense fallback={<div className="absolute inset-0 flex flex-col items-center justify-center"><div className="mb-3 h-10 w-10 animate-spin rounded-full border-2 border-neon-green/30 border-t-neon-green" /><p className="text-sm text-neon-green">Loading 3D model...</p></div>}>
        <Canvas camera={{ position: [7, 8, 10], fov: 45, near: 0.1, far: 200 }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
          <ambientLight intensity={0.5} color="#d8ffe6" />
          <directionalLight position={[10, 10, 10]} intensity={1.0} color="#ffffff" />
          <directionalLight position={[-5, 2, -5]} intensity={0.45} color="#4ADE80" />
          <pointLight position={[0, 6, 2]} intensity={0.6} color="#EC4899" />

          <RobotModel rodColor={rodColor} membraneColor={membraneColor} membraneOpacity={membraneOpacity} heightScale={heightScale} widthScale={widthScale} airbagExpansions={airbagExpansions} />
          <OrbitControls enablePan enableZoom enableRotate minDistance={3} maxDistance={30} target={[0, 0, 0]} />
          <gridHelper args={[10, 10, '#1E1E2A', '#161621']} position={[0, -3 * heightScale, 0]} />
        </Canvas>
      </Suspense>
    </div>
  );
}
