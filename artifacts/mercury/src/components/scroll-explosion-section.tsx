import React, { useRef, useEffect, useState, useMemo, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Text, Sparkles, MeshDistortMaterial, Line } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMercuryAudio } from "@/components/mercury-audio";
import { isLowEndDevice, getOptimalDpr } from "@/lib/performance";

gsap.registerPlugin(ScrollTrigger);

// ─── Individual Hardware Components & UI Morph Targets ────────────────────────

interface ComponentProps {
  progress: number;
  id: string;
}

// 1. Laptop Screen Lid / Browser Window UI
function ScreenComponent({ progress }: ComponentProps) {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (!groupRef.current) return;
    // Phase 1: Opening (0 to 0.18)
    const openAngle = THREE.MathUtils.lerp(0, -Math.PI * 0.65, Math.min(progress / 0.18, 1));
    // Phase 2: Exploding (0.18 to 0.65)
    const explodeY = THREE.MathUtils.lerp(0, 2.8, Math.max(0, Math.min((progress - 0.18) / 0.47, 1)));
    const explodeZ = THREE.MathUtils.lerp(0, -1.8, Math.max(0, Math.min((progress - 0.18) / 0.47, 1)));
    // Phase 3: Morph to Browser Window UI (0.65 to 1.0)
    const morphX = THREE.MathUtils.lerp(0, -3.2, Math.max(0, (progress - 0.65) / 0.35));
    const morphY = THREE.MathUtils.lerp(explodeY, 2.2, Math.max(0, (progress - 0.65) / 0.35));
    const morphRotY = THREE.MathUtils.lerp(0, 0.3, Math.max(0, (progress - 0.65) / 0.35));

    groupRef.current.rotation.x = progress < 0.65 ? openAngle : THREE.MathUtils.lerp(openAngle, 0, (progress - 0.65) / 0.35);
    groupRef.current.rotation.y = morphRotY;
    groupRef.current.position.set(morphX, morphY + Math.sin(state.clock.elapsedTime * 1.5) * 0.08, explodeZ);
  });

  return (
    <group ref={groupRef} position={[0, 0.1, -1.4]}>
      {/* Metallic Aluminum Shell */}
      <mesh position={[0, 1.2, 0]}>
        <boxGeometry args={[4.4, 2.8, 0.08]} />
        <meshStandardMaterial color="#b0b0b5" metalness={0.92} roughness={0.15} />
      </mesh>
      {/* Glowing OLED Display / Morphed Browser */}
      <mesh position={[0, 1.2, 0.045]}>
        <boxGeometry args={[4.2, 2.6, 0.01]} />
        <meshStandardMaterial
          color={progress > 0.65 ? "#00f0ff" : "#081024"}
          emissive={progress > 0.1 ? (progress > 0.65 ? "#00f0ff" : "#00aaff") : "#000000"}
          emissiveIntensity={progress > 0.65 ? 0.9 : progress > 0.1 ? 0.45 : 0}
          roughness={0.05}
        />
      </mesh>
      {/* UI Morph Overlay Header */}
      {progress > 0.55 && (
        <group position={[0, 2.35, 0.06]}>
          <mesh>
            <boxGeometry args={[4.2, 0.3, 0.005]} />
            <meshBasicMaterial color="#1a253f" />
          </mesh>
          {/* Browser Window dots */}
          <mesh position={[-1.9, 0, 0.01]}><circleGeometry args={[0.04, 16]} /><meshBasicMaterial color="#ff5f56" /></mesh>
          <mesh position={[-1.75, 0, 0.01]}><circleGeometry args={[0.04, 16]} /><meshBasicMaterial color="#ffbd2e" /></mesh>
          <mesh position={[-1.6, 0, 0.01]}><circleGeometry args={[0.04, 16]} /><meshBasicMaterial color="#27c93f" /></mesh>
        </group>
      )}
      {/* Wireframe Holographic Shell */}
      {progress > 0.25 && (
        <mesh position={[0, 1.2, 0]}>
          <boxGeometry args={[4.45, 2.85, 0.1]} />
          <meshStandardMaterial color="#00f0ff" wireframe transparent opacity={0.35} />
        </mesh>
      )}
    </group>
  );
}

// 2. Keyboard & Touchpad Tray -> Morphs into Code Block Widget
function KeyboardComponent({ progress }: ComponentProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const expY = THREE.MathUtils.lerp(0, 1.2, Math.max(0, Math.min((progress - 0.2) / 0.45, 1)));
    const expZ = THREE.MathUtils.lerp(0, 0.8, Math.max(0, Math.min((progress - 0.2) / 0.45, 1)));
    const expRotZ = THREE.MathUtils.lerp(0, 0.15, Math.max(0, Math.min((progress - 0.2) / 0.45, 1)));

    const morphX = THREE.MathUtils.lerp(0, 3.4, Math.max(0, (progress - 0.65) / 0.35));
    const morphY = THREE.MathUtils.lerp(expY, 1.8, Math.max(0, (progress - 0.65) / 0.35));

    groupRef.current.position.set(morphX, morphY + Math.cos(state.clock.elapsedTime * 1.8) * 0.06, expZ);
    groupRef.current.rotation.set(-0.1, Math.max(0, (progress - 0.65) * 0.8), expRotZ);
  });

  return (
    <group ref={groupRef} position={[0, 0.15, 0.2]}>
      {/* Aluminum Top Deck */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[4.4, 0.08, 3.0]} />
        <meshStandardMaterial color="#a0a0a5" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* Keyboard Well */}
      <mesh position={[0, 0.045, -0.3]}>
        <boxGeometry args={[3.8, 0.02, 1.6]} />
        <meshStandardMaterial color="#111115" roughness={0.5} />
      </mesh>
      {/* Individual Keycaps grid simulation */}
      {Array.from({ length: 48 }).map((_, i) => {
        const row = Math.floor(i / 12);
        const col = i % 12;
        return (
          <mesh key={i} position={[-1.65 + col * 0.3, 0.06, -0.9 + row * 0.38]}>
            <boxGeometry args={[0.26, 0.03, 0.32]} />
            <meshStandardMaterial
              color="#1a1a20"
              emissive={progress > 0.15 ? "#00f0ff" : "#000000"}
              emissiveIntensity={progress > 0.15 ? 0.6 : 0}
            />
          </mesh>
        );
      })}
      {/* Glass Touchpad */}
      <mesh position={[0, 0.046, 0.9]}>
        <boxGeometry args={[1.6, 0.015, 0.9]} />
        <meshStandardMaterial color="#303038" metalness={0.8} roughness={0.1} />
      </mesh>
      {/* Wireframe overlay */}
      {progress > 0.25 && (
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[4.45, 0.1, 3.05]} />
          <meshBasicMaterial color="#00ffaa" wireframe transparent opacity={0.3} />
        </mesh>
      )}
    </group>
  );
}

// 3. Motherboard PCB & Circuit Traces -> Morphs into Analytics Chart Card
function MotherboardComponent({ progress }: ComponentProps) {
  const meshRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    const expY = THREE.MathUtils.lerp(-0.05, -0.8, Math.max(0, Math.min((progress - 0.25) / 0.4, 1)));
    const expRotX = THREE.MathUtils.lerp(0, 0.4, Math.max(0, Math.min((progress - 0.25) / 0.4, 1)));

    const morphX = THREE.MathUtils.lerp(0, -3.5, Math.max(0, (progress - 0.65) / 0.35));
    const morphY = THREE.MathUtils.lerp(expY, -1.5, Math.max(0, (progress - 0.65) / 0.35));

    meshRef.current.position.set(morphX, morphY + Math.sin(state.clock.elapsedTime * 2) * 0.08, 0);
    meshRef.current.rotation.set(expRotX, (progress - 0.65) * 0.5, (progress - 0.25) * 0.2);
  });

  return (
    <group ref={meshRef} position={[0, -0.05, 0]}>
      <mesh>
        <boxGeometry args={[3.8, 0.05, 2.4]} />
        <meshStandardMaterial color="#0b3824" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Gold plated capacitor paths */}
      <mesh position={[0.5, 0.03, 0.2]}>
        <boxGeometry args={[1.2, 0.02, 0.8]} />
        <meshStandardMaterial color="#d4af37" metalness={1} roughness={0.1} />
      </mesh>
      <mesh position={[-0.8, 0.03, -0.4]}>
        <boxGeometry args={[0.9, 0.02, 0.6]} />
        <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={progress > 0.2 ? 0.9 : 0.1} />
      </mesh>
      {/* Wireframe bounding */}
      {progress > 0.3 && (
        <mesh>
          <boxGeometry args={[3.85, 0.08, 2.45]} />
          <meshBasicMaterial color="#00f0ff" wireframe transparent opacity={0.4} />
        </mesh>
      )}
    </group>
  );
}

// 4. GPU & CPU Dies with Heatpipes -> Morphs into 3D AI Core / Dashboard Widget
function GPUComponent({ progress }: ComponentProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const expY = THREE.MathUtils.lerp(0, -1.8, Math.max(0, Math.min((progress - 0.25) / 0.4, 1)));
    const expX = THREE.MathUtils.lerp(0, 1.8, Math.max(0, Math.min((progress - 0.25) / 0.4, 1)));
    const expZ = THREE.MathUtils.lerp(0, -1.2, Math.max(0, Math.min((progress - 0.25) / 0.4, 1)));

    const morphX = THREE.MathUtils.lerp(expX, 3.2, Math.max(0, (progress - 0.65) / 0.35));
    const morphY = THREE.MathUtils.lerp(expY, -1.8, Math.max(0, (progress - 0.65) / 0.35));

    groupRef.current.position.set(morphX, morphY + Math.cos(state.clock.elapsedTime * 2.2) * 0.08, expZ);
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.8;
  });

  return (
    <group ref={groupRef} position={[-0.6, 0.02, -0.2]}>
      <mesh>
        <boxGeometry args={[1.2, 0.12, 1.0]} />
        <meshStandardMaterial color="#222228" metalness={0.9} roughness={0.15} />
      </mesh>
      {/* Die Core */}
      <mesh position={[0, 0.07, 0]}>
        <boxGeometry args={[0.5, 0.04, 0.5]} />
        <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={1.2} />
      </mesh>
      {/* Copper Heat Pipes */}
      <mesh position={[0.4, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.04, 0.04, 1.4, 16]} />
        <meshStandardMaterial color="#b87333" metalness={1} roughness={0.2} />
      </mesh>
    </group>
  );
}

// 5. RAM Sticks & NVMe SSD -> Morphs into Responsive Layouts Widget
function RAMandSSDComponent({ progress }: ComponentProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const expY = THREE.MathUtils.lerp(0, 2.4, Math.max(0, Math.min((progress - 0.3) / 0.35, 1)));
    const expX = THREE.MathUtils.lerp(0, -2.4, Math.max(0, Math.min((progress - 0.3) / 0.35, 1)));

    const morphX = THREE.MathUtils.lerp(expX, 0, Math.max(0, (progress - 0.65) / 0.35));
    const morphY = THREE.MathUtils.lerp(expY, 2.8, Math.max(0, (progress - 0.65) / 0.35));

    groupRef.current.position.set(morphX, morphY + Math.sin(state.clock.elapsedTime * 1.6) * 0.08, 0.5);
    groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime) * 0.2;
  });

  return (
    <group ref={groupRef} position={[0.8, 0.05, 0.3]}>
      {/* RAM Stick 1 */}
      <mesh position={[-0.3, 0, 0]}>
        <boxGeometry args={[0.8, 0.06, 0.15]} />
        <meshStandardMaterial color="#1a1a24" metalness={0.8} />
      </mesh>
      {/* RAM Stick 2 */}
      <mesh position={[0.3, 0, 0]}>
        <boxGeometry args={[0.8, 0.06, 0.15]} />
        <meshStandardMaterial color="#1a1a24" metalness={0.8} />
      </mesh>
      {/* Glowing RGB Edge */}
      <mesh position={[0, 0.04, 0]}>
        <boxGeometry args={[1.5, 0.02, 0.06]} />
        <meshBasicMaterial color="#ff00a0" />
      </mesh>
    </group>
  );
}

// 6. Dual Cooling Fans -> Morphs into 3D Icons
function CoolingFansComponent({ progress }: ComponentProps) {
  const leftFanRef = useRef<THREE.Group>(null);
  const rightFanRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (leftFanRef.current && rightFanRef.current) {
      leftFanRef.current.rotation.y = state.clock.elapsedTime * 18;
      rightFanRef.current.rotation.y = -state.clock.elapsedTime * 18;

      const expY = THREE.MathUtils.lerp(0, -2.6, Math.max(0, Math.min((progress - 0.28) / 0.37, 1)));
      leftFanRef.current.position.y = expY;
      rightFanRef.current.position.y = expY;
    }
  });

  return (
    <group position={[0, -0.08, -0.6]}>
      <group ref={leftFanRef} position={[-1.2, 0, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.45, 0.45, 0.06, 24]} />
          <meshStandardMaterial color="#15151c" metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.45, 0.02, 12, 36]} />
          <meshBasicMaterial color="#00f0ff" />
        </mesh>
      </group>

      <group ref={rightFanRef} position={[1.2, 0, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.45, 0.45, 0.06, 24]} />
          <meshStandardMaterial color="#15151c" metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.45, 0.02, 12, 36]} />
          <meshBasicMaterial color="#00f0ff" />
        </mesh>
      </group>
    </group>
  );
}

// 7. Screws & Internal Cables & Ports -> Morphs into Buttons & Typography
function ScrewsAndCablesComponent({ progress }: ComponentProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const expZ = THREE.MathUtils.lerp(0, 2.5, Math.max(0, Math.min((progress - 0.35) / 0.3, 1)));
    groupRef.current.position.z = expZ;
  });

  const screwPositions: [number, number, number][] = [
    [-1.8, -0.1, -1.2], [1.8, -0.1, -1.2],
    [-1.8, -0.1, 1.2], [1.8, -0.1, 1.2],
    [-0.9, -0.1, -1.2], [0.9, -0.1, -1.2],
    [-0.9, -0.1, 1.2], [0.9, -0.1, 1.2],
  ];

  return (
    <group ref={groupRef}>
      {screwPositions.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <cylinderGeometry args={[0.04, 0.04, 0.05, 12]} />
          <meshStandardMaterial color="#e0e0e0" metalness={1} roughness={0.1} />
        </mesh>
      ))}
    </group>
  );
}

// 8. Bottom Metallic Chassis
function ChassisComponent({ progress }: ComponentProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    if (!meshRef.current) return;
    const expY = THREE.MathUtils.lerp(0, -3.2, Math.max(0, Math.min((progress - 0.2) / 0.45, 1)));
    const morphY = THREE.MathUtils.lerp(expY, -3.8, Math.max(0, (progress - 0.65) / 0.35));
    meshRef.current.position.y = morphY;
  });

  return (
    <mesh ref={meshRef} position={[0, -0.15, 0]}>
      <boxGeometry args={[4.4, 0.08, 3.0]} />
      <meshStandardMaterial color="#909095" metalness={0.95} roughness={0.18} />
    </mesh>
  );
}

// ─── Main Exploding Laptop & Ecosystem Assembler Scene ────────────────────────
function ExplosionScene({ progress }: { progress: number }) {
  const { playExplode, playMorph } = useMercuryAudio();
  const prevPhase = useRef<string>("idle");

  useEffect(() => {
    if (progress > 0.2 && progress < 0.25 && prevPhase.current !== "exploding") {
      prevPhase.current = "exploding";
      playExplode();
    } else if (progress > 0.65 && progress < 0.7 && prevPhase.current !== "morphing") {
      prevPhase.current = "morphing";
      playMorph();
    }
  }, [progress, playExplode, playMorph]);

  return (
    <>
      <ambientLight intensity={0.2} />
      <pointLight position={[6, 8, 6]} intensity={2.4} color="#00f0ff" />
      <pointLight position={[-6, -6, 4]} intensity={1.8} color="#0a84ff" />
      <pointLight position={[0, 10, -5]} intensity={1.5} color="#ffffff" />

      {/* Floating Volumetric Particles */}
      <Sparkles count={280} scale={[25, 20, 15]} size={2.5} speed={0.4} opacity={0.7} color="#00f0ff" />
      <Sparkles count={140} scale={[18, 14, 12]} size={1.6} speed={0.25} opacity={0.5} color="#8888ff" />

      {/* Rotational Container that reacts to scroll */}
      <group rotation={[0.3 - progress * 0.2, progress * Math.PI * 1.5, 0]}>
        <ScreenComponent progress={progress} id="screen" />
        <KeyboardComponent progress={progress} id="keyboard" />
        <MotherboardComponent progress={progress} id="motherboard" />
        <GPUComponent progress={progress} id="gpu" />
        <RAMandSSDComponent progress={progress} id="ram" />
        <CoolingFansComponent progress={progress} id="fans" />
        <ScrewsAndCablesComponent progress={progress} id="screws" />
        <ChassisComponent progress={progress} id="chassis" />

        {/* Laser Neon Connecting Lines during explosion */}
        {progress > 0.25 && progress < 0.7 && (
          <group>
            <Line points={[[0, 1.2, -1.4], [0, -0.05, 0]]} color="#00f0ff" lineWidth={1.5} />
            <Line points={[[-0.6, 0.02, -0.2], [0, -0.05, 0]]} color="#0a84ff" lineWidth={1.5} />
            <Line points={[[0.8, 0.05, 0.3], [0, -0.05, 0]]} color="#00ffcc" lineWidth={1.5} />
          </group>
        )}
      </group>

      {/* Phase 3: Floating Holographic Typography "We Build More Than Websites." */}
      {progress > 0.65 && (
        <Float speed={1.8} floatIntensity={1.2}>
          <group position={[0, 0, 2]}>
            <Text
              position={[0, 0.6, 0]}
              fontSize={0.65}
              color="#ffffff"
              anchorX="center"
              anchorY="middle"
              outlineWidth={0.02}
              outlineColor="#00f0ff"
            >
              We Build More Than Websites.
            </Text>
            <Text
              position={[0, -0.3, 0]}
              fontSize={0.28}
              color="#00f0ff"
              anchorX="center"
              anchorY="middle"
            >
              We Engineer Digital Ecosystems.
            </Text>
          </group>
        </Float>
      )}
    </>
  );
}

// ─── Section Container wrapper with GSAP ScrollTrigger ────────────────────────
export function ScrollExplosionSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const st = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "+=380%", // Lasts ~3.8 screen heights
      pin: true,
      scrub: 1,
      onUpdate: (self) => {
        setScrollProgress(self.progress);
      },
    });

    return () => {
      st.kill();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="scroll-explosion"
      className="relative h-screen w-full bg-[#050505] overflow-hidden select-none"
      data-cursor="explode"
      data-cursor-label="EXPLODE 3D"
    >
      {/* Top Header HUD overlay */}
      <div className="absolute top-10 inset-x-0 z-20 flex justify-between items-center px-8 sm:px-16 pointer-events-none">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-cyan-400 animate-ping" />
          <span className="text-xs font-mono tracking-[0.25em] text-cyan-300 font-bold uppercase">
            [ APPLE-KEYNOTE 3D CHOREOGRAPHY ]
          </span>
        </div>
        <div className="text-xs font-mono text-white/50 tracking-widest">
          PHASE:{" "}
          <span className="text-white font-bold">
            {scrollProgress < 0.18
              ? "01 • OPENING LID"
              : scrollProgress < 0.65
              ? "02 • HARDWARE DISASSEMBLY"
              : "03 • DIGITAL ECOSYSTEM MORPH"}
          </span>
        </div>
      </div>

      {/* Live Three.js Canvas */}
      <div className="absolute inset-0 z-10">
        <Suspense fallback={null}>
          <Canvas
            camera={{ position: [0, 0, 9.5], fov: 55 }}
            dpr={getOptimalDpr()}
            gl={{ antialias: !isLowEndDevice(), alpha: true, powerPreference: "high-performance" }}
          >
            <ExplosionScene progress={scrollProgress} />
          </Canvas>
        </Suspense>
      </div>

      {/* Bottom Progress Bar HUD */}
      <div className="absolute bottom-10 inset-x-8 sm:inset-x-16 z-20 flex items-center justify-between pointer-events-none">
        <div className="text-[11px] font-mono text-white/40 uppercase tracking-widest">
          Scroll down to separate 17 internal modules in zero gravity
        </div>
        <div className="flex items-center gap-3">
          <div className="w-40 h-1.5 rounded-full bg-white/10 overflow-hidden border border-white/15">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500 shadow-[0_0_12px_#00f0ff]"
              style={{ width: `${Math.round(scrollProgress * 100)}%` }}
            />
          </div>
          <span className="text-xs font-mono font-bold text-cyan-400 w-10 text-right">
            {Math.round(scrollProgress * 100)}%
          </span>
        </div>
      </div>
    </section>
  );
}
