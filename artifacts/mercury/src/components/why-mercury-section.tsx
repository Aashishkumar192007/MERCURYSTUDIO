import React, { useRef, useState, useEffect, Suspense } from "react";
import { motion, useInView } from "framer-motion";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";
import { useMercuryAudio } from "@/components/mercury-audio";
import { isLowEndDevice, getOptimalDpr } from "@/lib/performance";

// ─── Live 3D Metallic Nothing/Linear Orb for Split Layout ─────────────────────
function SplitOrb() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.x = state.clock.elapsedTime * 0.4;
    meshRef.current.rotation.y = state.clock.elapsedTime * 0.6;
  });

  return (
    <Float speed={2.5} rotationIntensity={0.6} floatIntensity={1.2}>
      <mesh ref={meshRef} scale={1.8}>
        <icosahedronGeometry args={[1.2, 16]} />
        <MeshDistortMaterial
          color="#152038"
          emissive="#00f0ff"
          emissiveIntensity={0.6}
          metalness={0.98}
          roughness={0.12}
          distort={0.4}
          speed={2.2}
        />
      </mesh>
    </Float>
  );
}

// ─── Animated Stat Item with Upward Counting ────────────────────────────────
interface StatItemProps {
  numericValue: number;
  suffix: string;
  prefix?: string;
  label: string;
  desc: string;
  delay: number;
}

function AnimatedStat({ numericValue, suffix, prefix = "", label, desc, delay }: StatItemProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [count, setCount] = useState(0);
  const { playHover } = useMercuryAudio();

  useEffect(() => {
    if (!isInView) return;

    let start = 0;
    const duration = 2000;
    const steps = 60;
    const increment = numericValue / steps;
    const stepTime = duration / steps;

    const timer = setInterval(() => {
      start += increment;
      if (start >= numericValue) {
        setCount(numericValue);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [isInView, numericValue]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 35 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay }}
      onMouseEnter={playHover}
      className="p-8 rounded-3xl bg-[#0b0b0f] border border-white/10 hover:border-cyan-400/50 transition-all group relative overflow-hidden shadow-2xl"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-cyan-500/10 to-transparent rounded-bl-full pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      <div className="text-5xl md:text-6xl lg:text-7xl font-display font-extrabold mb-3 tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-200 to-cyan-400">
        {prefix}
        {count}
        {suffix}
      </div>

      <div className="text-lg font-display font-bold text-white mb-2 group-hover:text-cyan-300 transition-colors">
        {label}
      </div>

      <p className="text-sm text-white/55 font-sans leading-relaxed">
        {desc}
      </p>
    </motion.div>
  );
}

export function WhyMercurySection() {
  return (
    <section id="why" className="py-36 relative z-20 bg-[#050505] border-t border-white/10 overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/3 left-1/4 w-[700px] h-[700px] rounded-full bg-cyan-500/10 blur-[160px] pointer-events-none" />

      <div className="container mx-auto px-6 relative z-10">
        {/* Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center mb-28">
          {/* Left Column: Huge Apple/Linear Typography + Philosophy */}
          <div className="lg:col-span-7 space-y-8">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/15 text-cyan-300 text-xs font-mono uppercase tracking-[0.25em]"
            >
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
              [ WHY MERCURY ARCHITECTURE ]
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-6xl sm:text-7xl lg:text-8xl font-display font-extrabold tracking-tighter text-white leading-[0.92] drop-shadow-2xl"
            >
              We don’t follow standards.
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-200 to-blue-500">
                We set them.
              </span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-xl md:text-2xl text-white/70 max-w-2xl font-sans leading-relaxed"
            >
              Most web agencies outsource code, rely on clunky templates, and deliver sluggish pages. Mercury builds bespoke digital ecosystems powered by raw Three.js shaders and GPU physics—indistinguishable from an Apple keynote.
            </motion.p>
          </div>

          {/* Right Column: 3D Levitating Metallic Nothing Orb */}
          <div className="lg:col-span-5 h-[420px] relative rounded-3xl bg-gradient-to-b from-white/[0.03] to-transparent border border-white/10 overflow-hidden flex items-center justify-center shadow-2xl">
            <div className="absolute inset-0 z-0">
              <Suspense fallback={null}>
                <Canvas
                  camera={{ position: [0, 0, 5.5], fov: 50 }}
                  dpr={getOptimalDpr()}
                  gl={{ antialias: !isLowEndDevice(), alpha: true, powerPreference: "high-performance" }}
                >
                  <ambientLight intensity={isLowEndDevice() ? 0.6 : 0.4} />
                  <pointLight position={[4, 5, 4]} intensity={isLowEndDevice() ? 1.5 : 2.5} color="#00f0ff" />
                  {!isLowEndDevice() && <pointLight position={[-4, -4, 2]} intensity={1.5} color="#4466ff" />}
                  <SplitOrb />
                </Canvas>
              </Suspense>
            </div>
            <div className="absolute bottom-6 left-6 z-10 text-[10px] font-mono text-cyan-300 uppercase tracking-widest bg-black/60 px-3 py-1.5 rounded-full border border-cyan-400/30 backdrop-blur-md">
              [ REAL-TIME VOLUMETRIC METALLIC SHADER ]
            </div>
          </div>
        </div>

        {/* Animated Statistics Grid (Upward Counting) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatedStat
            numericValue={100}
            suffix="+"
            label="Projects Delivered"
            desc="Exclusively built for high-growth tech startups, luxury houses, and ambitious visionaries across the globe."
            delay={0.1}
          />
          <AnimatedStat
            numericValue={99}
            suffix="%"
            label="Client Satisfaction"
            desc="Uncompromising execution with absolute fidelity to your brand vision and sub-second performance guarantees."
            delay={0.2}
          />
          <AnimatedStat
            numericValue={14}
            suffix=" Days"
            label="Fast Delivery Average"
            desc="Our dedicated squad model guarantees rapid turnaround without skipping rigorous testing or visual polish."
            delay={0.3}
          />
          <AnimatedStat
            numericValue={100}
            suffix="%"
            label="Premium Design (AAA Grade)"
            desc="Zero generic templates or clunky UI frameworks. Every pixel is customized to achieve Awwwards-level distinction."
            delay={0.4}
          />
          <AnimatedStat
            numericValue={24}
            suffix="/7"
            label="Lifetime Dedicated Support"
            desc="We don’t just launch and vanish. Our engineering team stands beside your product with continuous SLA monitoring."
            delay={0.5}
          />
          <div className="p-8 rounded-3xl bg-gradient-to-br from-cyan-950/40 via-blue-950/30 to-[#0b0b0f] border border-cyan-400/40 flex flex-col justify-between shadow-[0_0_50px_rgba(0,240,255,0.15)] relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-6 text-cyan-400/20 text-8xl font-display font-black leading-none select-none pointer-events-none">
              ★
            </div>
            <div>
              <div className="text-xs font-mono text-cyan-300 uppercase tracking-widest mb-3">
                [ UNMATCHED STANDARD ]
              </div>
              <h3 className="text-3xl font-display font-extrabold text-white mb-3 group-hover:text-cyan-300 transition-colors">
                Ready to transcend your competitors?
              </h3>
              <p className="text-sm text-white/65 font-sans leading-relaxed mb-6">
                Step into our multi-step configurator to design your custom website package right now.
              </p>
            </div>
            <a
              href="#booking"
              className="inline-flex items-center justify-center py-3.5 px-6 rounded-2xl bg-cyan-400 hover:bg-cyan-300 text-black font-display font-bold text-sm tracking-wider uppercase shadow-[0_0_25px_rgba(0,240,255,0.6)] transition-all hover:scale-105"
            >
              Launch Configurator →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
