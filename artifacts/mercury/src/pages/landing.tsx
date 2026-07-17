import React, { useState, Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles, MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Sparkles as SparkleIcon, ChevronDown } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { MercuryFooter } from "@/components/mercury-footer";
import { ScrollExplosionSection } from "@/components/scroll-explosion-section";
import { ServicesSection } from "@/components/services-section";
import { WhyMercurySection } from "@/components/why-mercury-section";
import { PortfolioSection } from "@/components/portfolio-section";
import { ProcessTimelineSection } from "@/components/process-timeline-section";
import { BookingWizardSection } from "@/components/booking-wizard-section";
import { ContactSection } from "@/components/contact-section";
import { PremiumLoader } from "@/components/premium-loader";
import { useMercuryAudio } from "@/components/mercury-audio";
import { isLowEndDevice, getOptimalDpr, getParticleScale } from "@/lib/performance";

// ─── 3D Hero Laptop Model with Volumetric Lighting & Reflections ──────────────
function HeroLaptop() {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (!groupRef.current) return;
    // Slow cinematic rotation and volumetric floating
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.25;
    groupRef.current.rotation.x = 0.15 + Math.sin(state.clock.elapsedTime * 0.8) * 0.05;
    groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.2) * 0.18;
  });

  return (
    <Float speed={1.4} rotationIntensity={0.2} floatIntensity={0.6}>
      <group ref={groupRef} position={[0, -0.3, 0]}>
        {/* Aluminum Lid Shell */}
        <mesh position={[0, 1.2, -1.0]} rotation={[-0.45, 0, 0]}>
          <boxGeometry args={[3.8, 2.4, 0.06]} />
          <meshStandardMaterial color="#c0c0c5" metalness={0.92} roughness={0.14} />
        </mesh>

        {/* OLED Screen Display with Electric Cyan Shimmer */}
        <mesh position={[0, 1.2, -0.965]} rotation={[-0.45, 0, 0]}>
          <boxGeometry args={[3.6, 2.2, 0.01]} />
          <meshStandardMaterial
            color="#040b18"
            emissive="#00f0ff"
            emissiveIntensity={0.55}
            roughness={0.05}
          />
        </mesh>

        {/* Base Keyboard Chassis */}
        <mesh position={[0, 0, 0.2]}>
          <boxGeometry args={[3.8, 0.08, 2.6]} />
          <meshStandardMaterial color="#a8a8ae" metalness={0.9} roughness={0.18} />
        </mesh>

        {/* Keyboard Backlit Deck */}
        <mesh position={[0, 0.045, -0.25]}>
          <boxGeometry args={[3.2, 0.015, 1.4]} />
          <meshStandardMaterial color="#111116" roughness={0.4} />
        </mesh>

        {/* Glass Touchpad */}
        <mesh position={[0, 0.046, 0.8]}>
          <boxGeometry args={[1.4, 0.015, 0.8]} />
          <meshStandardMaterial color="#303038" metalness={0.8} roughness={0.1} />
        </mesh>

        {/* Realistic Shadow Plane */}
        <mesh position={[0, -1.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[7, 7]} />
          <meshBasicMaterial color="#00f0ff" transparent opacity={0.06} />
        </mesh>
      </group>
    </Float>
  );
}

// ─── Main Landing Page Component ──────────────────────────────────────────────
export default function LandingPage() {
  const [isLoadingComplete, setIsLoadingComplete] = useState(false);
  const [preselectedService, setPreselectedService] = useState<string | undefined>(undefined);
  const { playClick, playHover } = useMercuryAudio();

  const handleSelectService = (serviceTitle: string) => {
    setPreselectedService(serviceTitle);
    const bookingEl = document.getElementById("booking");
    if (bookingEl) {
      bookingEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleScrollTo = (id: string) => {
    playClick();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <>
      {/* Premium Particle Forge Loading Screen */}
      {!isLoadingComplete && (
        <PremiumLoader onComplete={() => setIsLoadingComplete(true)} />
      )}

      <div className="min-h-screen bg-[#050505] text-white overflow-x-hidden relative selection:bg-cyan-400 selection:text-black">
        <Navbar />

        {/* ═══ 1. HERO SECTION: Floating Laptop + Volumetric Stars & Fog ═══ */}
        <section
          id="hero"
          className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden pt-24 pb-16"
          data-cursor="view"
          data-cursor-label="SCROLL DOWN"
        >
          {/* Animated Background Stars, Fog & Light Rays */}
          <div className="absolute inset-0 z-0 pointer-events-none">
            <Suspense fallback={null}>
              <Canvas
                camera={{ position: [0, 0, 7.5], fov: 55 }}
                dpr={getOptimalDpr()}
                gl={{ antialias: !isLowEndDevice(), alpha: true, powerPreference: "high-performance" }}
              >
                <ambientLight intensity={isLowEndDevice() ? 0.4 : 0.25} />
                <pointLight position={[5, 8, 5]} intensity={isLowEndDevice() ? 1.5 : 2.8} color="#00f0ff" />
                {!isLowEndDevice() && <pointLight position={[-5, -5, 3]} intensity={2.0} color="#0a84ff" />}
                {!isLowEndDevice() && <pointLight position={[0, 12, -4]} intensity={1.5} color="#ffffff" />}

                {/* Animated Starfield & Particles */}
                <Sparkles count={getParticleScale(220)} scale={[22, 16, 12]} size={2.2} speed={isLowEndDevice() ? 0.2 : 0.4} opacity={0.75} color="#00f0ff" />
                {!isLowEndDevice() && <Sparkles count={getParticleScale(120)} scale={[16, 12, 10]} size={1.4} speed={0.2} opacity={0.45} color="#ffffff" />}

                {/* Floating 3D Laptop */}
                <HeroLaptop />
              </Canvas>
            </Suspense>
          </div>

          {/* Volumetric Gradient Lighting Rigs */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[850px] h-[850px] rounded-full bg-cyan-500/18 blur-[160px] pointer-events-none animate-pulse" />
          <div className="absolute bottom-1/4 left-1/4 w-[600px] h-[600px] rounded-full bg-blue-600/15 blur-[140px] pointer-events-none" />

          {/* Foreground Hero Typography & CTAs */}
          <div className="relative z-10 max-w-5xl mx-auto text-center px-4 sm:px-6 flex flex-col items-center mt-auto mb-12 pointer-events-auto">
            {/* Floating Badge */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/15 text-cyan-300 text-xs font-mono uppercase tracking-[0.25em] mb-8 backdrop-blur-xl shadow-[0_0_25px_rgba(0,240,255,0.25)]"
            >
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              [ MERCURY AAA ENGINE • 120 FPS ]
            </motion.div>

            {/* Main Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 35 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.3 }}
              className="text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-display font-extrabold tracking-tighter text-white mb-6 drop-shadow-2xl leading-[0.92] [text-shadow:0_15px_40px_rgba(0,240,255,0.35)]"
            >
              Websites That Feel Like{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-200 to-blue-500 block sm:inline">
                The Future.
              </span>
            </motion.h1>

            {/* Subheadline */}
            <motion.p
              initial={{ opacity: 0, y: 35 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.4 }}
              className="text-lg sm:text-xl md:text-2xl text-white/75 max-w-3xl mx-auto mb-10 font-sans leading-relaxed drop-shadow"
            >
              We don&apos;t just build websites. We engineer digital experiences with Apple-level precision, volumetric shaders, and zero-gravity choreography.
            </motion.p>

            {/* Primary & Secondary Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 35 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.5 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-5 w-full sm:w-auto"
            >
              <button
                type="button"
                onClick={() => handleScrollTo("booking")}
                onMouseEnter={playHover}
                className="w-full sm:w-auto h-14 px-10 rounded-full bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-600 hover:from-cyan-300 hover:to-blue-500 text-black font-display font-extrabold text-sm uppercase tracking-widest flex items-center justify-center gap-2.5 shadow-[0_0_35px_rgba(0,240,255,0.65)] transition-all hover:scale-105 group"
              >
                <span>Start Your Project</span>
                <ArrowUpRight className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => handleScrollTo("work")}
                onMouseEnter={playHover}
                className="w-full sm:w-auto h-14 px-9 rounded-full bg-white/10 hover:bg-white/20 text-white font-mono text-xs uppercase tracking-widest border border-white/20 backdrop-blur-xl transition-all hover:scale-103"
              >
                View Our Work
              </button>
            </motion.div>
          </div>

          {/* Scroll Down Indicator */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/40 pointer-events-none animate-bounce">
            <span className="text-[10px] font-mono tracking-widest uppercase">SCROLL TO EXPLODE</span>
            <ChevronDown className="w-4 h-4 text-cyan-400" />
          </div>
        </section>

        {/* ═══ 2. SCROLL EXPLOSION SECTION: The Main Attraction & Transformation ═══ */}
        <ScrollExplosionSection />

        {/* ═══ 3. SERVICES SECTION: 15 Bespoke Engineering Stacks ═══ */}
        <ServicesSection onSelectService={handleSelectService} />

        {/* ═══ 4. WHY MERCURY SECTION: Apple Typography + Animated Statistics ═══ */}
        <WhyMercurySection />

        {/* ═══ 5. PORTFOLIO SECTION: Horizontal Scroll + Fullscreen Case Studies ═══ */}
        <PortfolioSection />

        {/* ═══ 6. PROCESS TIMELINE SECTION: 7-Stage Orbital Pipeline ═══ */}
        <ProcessTimelineSection />

        {/* ═══ 7. BOOKING EXPERIENCE: Multi-Step Luxury Configurator Wizard ═══ */}
        <BookingWizardSection preselectedService={preselectedService} />

        {/* ═══ 8. CONTACT SECTION: Interactive 3D Globe + Magnetic Contact Cards ═══ */}
        <ContactSection />

        {/* ═══ 9. FOOTER: Animated Constellations & Orbital Links ═══ */}
        <MercuryFooter />
      </div>
    </>
  );
}
