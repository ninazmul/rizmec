"use client";

import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

export const systemLayers = [
  { name: "Interface", detail: "Clear screens for the people who do the work.", color: "#d9b978" },
  { name: "Logic", detail: "Rules and workflows that move work forward.", color: "#afc3e0" },
  { name: "Data", detail: "Reliable records that keep every team in sync.", color: "#82aeb5" },
];

function Layer({ index, selected, onSelect, assembled }: { index: number; selected: boolean; onSelect: () => void; assembled: boolean }) {
  const group = useRef<THREE.Group>(null);
  const hovered = useRef(false);
  const finalY = (1 - index) * .58;
  const finalZ = (1 - index) * .22;
  const initial = [index === 1 ? .72 : -.68, index === 0 ? 1.02 : index === 1 ? -.5 : -1.05, -.8] as const;
  const item = systemLayers[index];

  useFrame((state, delta) => {
    if (!group.current) return;
    const assembly = THREE.MathUtils.smoothstep(state.clock.elapsedTime, index * .16, 1.65);
    const scrollOffset = assembled ? (index - 1) * .05 : 0;
    group.current.position.x = THREE.MathUtils.damp(group.current.position.x, THREE.MathUtils.lerp(initial[0], 0, assembly), 4.2, delta);
    group.current.position.y = THREE.MathUtils.damp(group.current.position.y, THREE.MathUtils.lerp(initial[1], finalY + scrollOffset + (selected ? .1 : 0), assembly), 4.5, delta);
    group.current.position.z = THREE.MathUtils.damp(group.current.position.z, THREE.MathUtils.lerp(initial[2], finalZ, assembly), 4.2, delta);
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, THREE.MathUtils.lerp(index % 2 ? -.28 : .28, -.22, assembly), 3, delta);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, THREE.MathUtils.lerp(index % 2 ? .15 : -.1, -.06, assembly), 3, delta);
    group.current.scale.setScalar(THREE.MathUtils.damp(group.current.scale.x, hovered.current || selected ? 1.04 : 1, 5, delta));
  });

  return <group ref={group} onPointerOver={(event) => { event.stopPropagation(); hovered.current = true; onSelect(); }} onPointerOut={() => { hovered.current = false; }} onClick={(event) => { event.stopPropagation(); onSelect(); }}>
    <mesh castShadow receiveShadow><boxGeometry args={[3.65, .72, .11]} /><meshPhysicalMaterial color="#232830" metalness={.36} roughness={.4} clearcoat={.7} /></mesh>
    <mesh position={[0, 0, .061]}><planeGeometry args={[3.56, .63]} /><meshBasicMaterial color="#171b22" /></mesh>
    <mesh position={[0, .32, .064]}><boxGeometry args={[3.56, .012, .008]} /><meshBasicMaterial color={item.color} transparent opacity={selected ? .98 : .7} /></mesh>
    <mesh position={[-1.18, -.12, .068]}><boxGeometry args={[.62, .035, .008]} /><meshBasicMaterial color={item.color} transparent opacity={selected ? .9 : .55} /></mesh>
    <mesh position={[-.56, -.12, .068]}><boxGeometry args={[.62, .035, .008]} /><meshBasicMaterial color="#8793a2" transparent opacity={.72} /></mesh>
    <mesh position={[.18, -.12, .068]}><boxGeometry args={[.84, .035, .008]} /><meshBasicMaterial color="#56616f" transparent opacity={.62} /></mesh>
    <mesh position={[1.3, -.02, .068]}><boxGeometry args={[.46, .34, .008]} /><meshBasicMaterial color={item.color} transparent opacity={selected ? .2 : .12} /></mesh>
  </group>;
}

function Scene({ assembled, activeLayer, setActiveLayer }: { assembled: boolean; activeLayer: number; setActiveLayer: (index: number) => void }) {
  const rig = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    if (!rig.current) return;
    rig.current.rotation.y = THREE.MathUtils.damp(rig.current.rotation.y, -.16 + state.pointer.x * .06, 3, delta);
    rig.current.rotation.x = THREE.MathUtils.damp(rig.current.rotation.x, -.12 - state.pointer.y * .035, 3, delta);
  });
  return <>
    <ambientLight intensity={1.8} /><directionalLight position={[2, 4, 5]} intensity={2.8} color="#f4f2ee" />
    <pointLight position={[-3, 1, 3]} intensity={24} color="#73b8ce" distance={9} /><pointLight position={[3, -2, 0]} intensity={20} color="#d9b978" distance={8} />
    <group ref={rig} position={[0, -.02, 0]}>{systemLayers.map((item, index) => <Layer key={item.name} index={index} selected={activeLayer === index} onSelect={() => setActiveLayer(index)} assembled={assembled} />)}</group>
  </>;
}

export default function HeroSystemCanvas({ activeLayer, setActiveLayer, assembled, visible }: { activeLayer: number; setActiveLayer: (index: number) => void; assembled: boolean; visible: boolean }) {
  return <div className="relative aspect-[1.12/1] w-full overflow-hidden rounded-[2rem]" aria-hidden="true">
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 7.4], fov: 34 }} frameloop={visible ? "always" : "never"} gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}>
      <Suspense fallback={null}><Scene assembled={assembled} activeLayer={activeLayer} setActiveLayer={setActiveLayer} /></Suspense>
    </Canvas>
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {systemLayers.map((layer, index) => <div key={layer.name} className="absolute left-[27%] flex -translate-y-1/2 items-center gap-2" style={{ top: `${34 + index * 16}%` }}>
        <span className="font-mono text-[9px] uppercase tracking-[.2em] text-white/55">0{index + 1}</span>
        <span className="text-sm font-semibold tracking-tight text-[#F4F2EE]">{layer.name}</span>
      </div>)}
      <div className="absolute right-[27%] top-1/2 flex -translate-y-1/2 gap-1 opacity-80">{Array.from({ length: 5 }).map((_, cell) => <span key={cell} className="h-2.5 w-2.5 border border-white/25" style={{ background: cell === activeLayer + 1 ? `${systemLayers[activeLayer].color}40` : "transparent" }} />)}</div>
    </div>
  </div>;
}
