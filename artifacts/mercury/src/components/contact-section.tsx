import React, { useRef, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sphere, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { motion, useSpring } from "framer-motion";
import { Mail, Instagram, MessageCircle, PhoneCall, ArrowUpRight } from "lucide-react";
import { useMercuryAudio } from "@/components/mercury-audio";
import { isLowEndDevice, getOptimalDpr } from "@/lib/performance";

// ─── 3D Interactive Floating Earth / Wireframe Globe ──────────────────────────
function FloatingEarth() {
  const globeRef = useRef<THREE.Group>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (globeRef.current && cloudsRef.current) {
      globeRef.current.rotation.y = state.clock.elapsedTime * 0.15;
      cloudsRef.current.rotation.y = state.clock.elapsedTime * 0.22;
      cloudsRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.08;
    }
  });

  const cityCoordinates: [number, number, number][] = [
    [1.4, 0.6, 1.2],   // New York
    [0.2, 1.3, 1.4],   // London
    [-1.5, 0.8, -0.9], // Tokyo
    [0.9, 0.4, 1.6],   // Dubai
    [-1.2, -0.3, 1.4], // Singapore
  ];

  return (
    <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.8}>
      <group ref={globeRef} scale={1.8}>
        {/* Core Dark Ocean Sphere */}
        <Sphere args={[1, 64, 64]}>
          <meshStandardMaterial
            color="#080c14"
            metalness={0.9}
            roughness={0.2}
            emissive="#001a33"
            emissiveIntensity={0.4}
          />
        </Sphere>

        {/* Wireframe Holographic Grid Shell */}
        <Sphere args={[1.015, 32, 32]}>
          <meshBasicMaterial color="#00f0ff" wireframe transparent opacity={0.22} />
        </Sphere>

        {/* Outer Atmospheric Glow */}
        <Sphere ref={cloudsRef} args={[1.08, 32, 32]}>
          <meshBasicMaterial color="#0a84ff" transparent opacity={0.08} side={THREE.BackSide} />
        </Sphere>

        {/* City Beacons */}
        {cityCoordinates.map((coords, i) => (
          <group key={i} position={coords}>
            <mesh>
              <sphereGeometry args={[0.04, 16, 16]} />
              <meshBasicMaterial color="#00f0ff" />
            </mesh>
            <mesh>
              <ringGeometry args={[0.05, 0.09, 16]} />
              <meshBasicMaterial color="#00f0ff" transparent opacity={0.6} side={THREE.DoubleSide} />
            </mesh>
          </group>
        ))}
      </group>
    </Float>
  );
}

// ─── Magnetic Contact Icon Card ──────────────────────────────────────────────
interface ContactCardProps {
  label: string;
  value: string;
  href: string;
  icon: React.ReactNode;
}

function MagneticContactCard({ label, value, href, icon }: ContactCardProps) {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const springConfig = { damping: 15, stiffness: 180, mass: 0.1 };
  const magneticX = useSpring(0, springConfig);
  const magneticY = useSpring(0, springConfig);
  const { playHover, playClick } = useMercuryAudio();

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const distanceX = (e.clientX - centerX) * 0.35;
    const distanceY = (e.clientY - centerY) * 0.35;
    magneticX.set(distanceX);
    magneticY.set(distanceY);
  };

  const handleMouseLeave = () => {
    magneticX.set(0);
    magneticY.set(0);
  };

  return (
    <motion.a
      ref={cardRef}
      href={href}
      target={href.startsWith("http") ? "_blank" : "_self"}
      rel="noreferrer"
      style={{ x: magneticX, y: magneticY }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={playHover}
      onClick={playClick}
      className="group p-6 sm:p-8 rounded-3xl bg-[#0a0a0f] border border-white/10 hover:border-cyan-400/60 backdrop-blur-2xl flex items-center justify-between shadow-[0_15px_40px_rgba(0,0,0,0.8)] transition-colors cursor-pointer relative overflow-hidden"
    >
      <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-0 group-hover:opacity-100 transition-opacity shadow-[0_0_15px_#00f0ff]" />

      <div className="flex items-center gap-5">
        <div className="w-14 h-14 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-center group-hover:scale-110 group-hover:border-cyan-400/50 transition-all text-cyan-400 relative">
          <div className="absolute inset-0 rounded-2xl bg-cyan-400/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
          {icon}
        </div>
        <div>
          <span className="text-xs font-mono text-white/50 uppercase tracking-widest block mb-1">
            {label}
          </span>
          <span className="text-lg sm:text-2xl font-display font-bold text-white group-hover:text-cyan-300 transition-colors">
            {value}
          </span>
        </div>
      </div>

      <div className="w-11 h-11 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/50 group-hover:bg-cyan-400 group-hover:text-black group-hover:border-cyan-400 transition-all shrink-0">
        <ArrowUpRight className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
      </div>
    </motion.a>
  );
}

export function ContactSection() {
  return (
    <section id="contact" className="py-36 relative z-20 bg-[#050505] border-t border-white/10 overflow-hidden">
      {/* Background Lighting */}
      <div className="absolute top-1/3 right-10 w-[600px] h-[600px] rounded-full bg-cyan-500/10 blur-[150px] pointer-events-none" />

      <div className="container mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          {/* Left: Minimal Typography & 4 Magnetic Contact Cards */}
          <div className="lg:col-span-7 space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-mono uppercase tracking-[0.25em]">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              [ GLOBAL COMMAND CENTER ]
            </div>

            <h2 className="text-5xl sm:text-7xl font-display font-extrabold text-white tracking-tight leading-[0.95]">
              Initiate Your{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-200 to-blue-500">
                Next Quantum Leap.
              </span>
            </h2>

            <p className="text-lg text-white/65 font-sans max-w-xl">
              Connect with our lead directors instantly. Whether you require an Apple-keynote microsite, a complex AI volumetric dashboard, or confidential enterprise discovery—we are online worldwide.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
              <MagneticContactCard
                label="Email Inquiries"
                value="mercuryepbuisness@gmail.com"
                href="mailto:mercuryepbuisness@gmail.com"
                icon={<Mail className="w-6 h-6" />}
              />
              <MagneticContactCard
                label="Instagram Showcase"
                value="@mercuryepb"
                href="https://instagram.com/mercuryepb"
                icon={<Instagram className="w-6 h-6" />}
              />
              <MagneticContactCard
                label="WhatsApp Direct"
                value="+91 6264898584"
                href="https://wa.me/916264898584"
                icon={<MessageCircle className="w-6 h-6" />}
              />
              <MagneticContactCard
                label="VIP Executive Line"
                value="Book VIP Call"
                href="#booking"
                icon={<PhoneCall className="w-6 h-6" />}
              />
            </div>
          </div>

          {/* Right: Floating 3D Interactive Globe */}
          <div className="lg:col-span-5 h-[480px] sm:h-[550px] relative rounded-3xl bg-[#08080c]/80 border border-white/10 flex items-center justify-center overflow-hidden shadow-2xl">
            <div className="absolute inset-0 z-0 cursor-grab active:cursor-grabbing">
              <Suspense fallback={null}>
                <Canvas
                  camera={{ position: [0, 0, 4.2], fov: 50 }}
                  dpr={getOptimalDpr()}
                  gl={{ antialias: !isLowEndDevice(), alpha: true, powerPreference: "high-performance" }}
                >
                  <ambientLight intensity={isLowEndDevice() ? 0.7 : 0.5} />
                  <pointLight position={[5, 6, 5]} intensity={isLowEndDevice() ? 1.5 : 2.5} color="#00f0ff" />
                  {!isLowEndDevice() && <pointLight position={[-5, -4, 2]} intensity={1.8} color="#0a84ff" />}
                  <FloatingEarth />
                  <OrbitControls enableZoom={false} enablePan={false} autoRotate={false} />
                </Canvas>
              </Suspense>
            </div>

            <div className="absolute bottom-6 inset-x-6 z-10 flex justify-between items-center text-[10px] font-mono text-white/50 bg-black/70 px-4 py-2.5 rounded-2xl border border-white/15 backdrop-blur-md pointer-events-none">
              <span className="text-cyan-300">ACTIVE NODES: NYC • LON • TYO • DXB • SIN</span>
              <span>DRAG TO ROTATE EARTH</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
