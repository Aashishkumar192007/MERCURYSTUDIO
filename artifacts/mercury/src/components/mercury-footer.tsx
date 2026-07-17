import React, { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { useMercuryAudio } from "@/components/mercury-audio";
import { isLowEndDevice } from "@/lib/performance";

export function MercuryFooter() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { playHover, playClick } = useMercuryAudio();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isLowEnd = isLowEndDevice();

    let animId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 450);

    const handleResize = () => {
      if (!canvas) return;
      const newW = canvas.parentElement?.clientWidth || window.innerWidth;
      const newH = canvas.parentElement?.clientHeight || 450;
      if (Math.abs(newW - width) < 5 && Math.abs(newH - height) < 120) return;
      width = canvas.width = newW;
      height = canvas.height = newH;
    };
    window.addEventListener("resize", handleResize);

    interface Star {
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      alpha: number;
    }

    const stars: Star[] = [];
    const count = isLowEnd ? 22 : 60;
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * (isLowEnd ? 0.25 : 0.4),
        vy: (Math.random() - 0.5) * (isLowEnd ? 0.25 : 0.4),
        radius: Math.random() * (isLowEnd ? 1.2 : 1.5) + 0.5,
        alpha: Math.random() * 0.7 + 0.3,
      });
    }

    let lastFrameTime = 0;
    const targetInterval = isLowEnd ? 1000 / 30 : 0;

    const render = (timestamp: number) => {
      animId = requestAnimationFrame(render);

      if (targetInterval > 0 && timestamp - lastFrameTime < targetInterval) {
        return;
      }
      lastFrameTime = timestamp;

      ctx.clearRect(0, 0, width, height);

      stars.forEach((s) => {
        s.x += s.vx;
        s.y += s.vy;
        if (s.x < 0 || s.x > width) s.vx *= -1;
        if (s.y < 0 || s.y > height) s.vy *= -1;

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 240, 255, ${s.alpha})`;
        if (!isLowEnd) {
          ctx.shadowBlur = 4;
          ctx.shadowColor = "#00f0ff";
        }
        ctx.fill();
        if (!isLowEnd) ctx.shadowBlur = 0;
      });

      // Draw glowing constellation lines
      ctx.lineWidth = 0.5;
      const maxDistSq = isLowEnd ? 4900 : 8100; // 70px on low-end vs 90px on desktop
      const maxDist = isLowEnd ? 70 : 90;

      for (let i = 0; i < stars.length; i++) {
        for (let j = i + 1; j < stars.length; j++) {
          const dx = stars[i].x - stars[j].x;
          const dy = stars[i].y - stars[j].y;
          const distSq = dx * dx + dy * dy;
          if (distSq < maxDistSq) {
            const dist = Math.sqrt(distSq);
            ctx.beginPath();
            ctx.moveTo(stars[i].x, stars[i].y);
            ctx.lineTo(stars[j].x, stars[j].y);
            ctx.strokeStyle = `rgba(0, 240, 255, ${(1 - dist / maxDist) * 0.25})`;
            ctx.stroke();
          }
        }
      }
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <footer className="relative bg-[#030304] border-t border-white/10 overflow-hidden text-white pt-24 pb-16">
      {/* Constellation Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none opacity-60" />

      {/* Ambient Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-32 bg-gradient-to-b from-cyan-500/10 to-transparent blur-[80px] pointer-events-none" />

      <div className="container mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-20">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-6">
            <a href="#" onClick={playClick} className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-400 via-sky-300 to-blue-600 flex items-center justify-center text-black shadow-[0_0_25px_rgba(0,240,255,0.5)] group-hover:scale-110 transition-transform">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <span className="text-2xl font-display font-extrabold tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-white via-cyan-100 to-white">
                MERCURY
              </span>
            </a>

            <p className="text-sm text-white/60 font-sans max-w-sm leading-relaxed">
              From Idea to Website. We engineer award-winning digital ecosystems, AAA 3D web applications, and Apple-keynote style product launch experiences.
            </p>

            <div className="flex items-center gap-3 text-xs font-mono text-cyan-400/80 uppercase">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>All Systems 100% Operational • 120 FPS</span>
            </div>
          </div>

          {/* Navigation Col 1 */}
          <div>
            <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-widest mb-6 font-bold">
              Navigation
            </h4>
            <ul className="space-y-3.5 text-sm font-sans text-white/70">
              <li>
                <a href="#scroll-explosion" onMouseEnter={playHover} onClick={playClick} className="hover:text-cyan-300 transition-colors">
                  Hardware Disassembly
                </a>
              </li>
              <li>
                <a href="#services" onMouseEnter={playHover} onClick={playClick} className="hover:text-cyan-300 transition-colors">
                  15 Engineering Stacks
                </a>
              </li>
              <li>
                <a href="#why" onMouseEnter={playHover} onClick={playClick} className="hover:text-cyan-300 transition-colors">
                  Why Mercury
                </a>
              </li>
              <li>
                <a href="#work" onMouseEnter={playHover} onClick={playClick} className="hover:text-cyan-300 transition-colors">
                  Selected Portfolio
                </a>
              </li>
              <li>
                <a href="#process" onMouseEnter={playHover} onClick={playClick} className="hover:text-cyan-300 transition-colors">
                  7-Stage Process
                </a>
              </li>
            </ul>
          </div>

          {/* Navigation Col 2 */}
          <div>
            <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-widest mb-6 font-bold">
              Client Portal
            </h4>
            <ul className="space-y-3.5 text-sm font-sans text-white/70">
              <li>
                <a href="#booking" onMouseEnter={playHover} onClick={playClick} className="hover:text-cyan-300 transition-colors flex items-center gap-1.5">
                  <span>VIP Configurator</span> <ArrowUpRight className="w-3.5 h-3.5 text-cyan-400" />
                </a>
              </li>
              <li>
                <a href="/track" onMouseEnter={playHover} onClick={playClick} className="hover:text-cyan-300 transition-colors">
                  Track Order ID
                </a>
              </li>
              <li>
                <a href="/dashboard" onMouseEnter={playHover} onClick={playClick} className="hover:text-cyan-300 transition-colors">
                  Client Dashboard
                </a>
              </li>
              <li>
                <a href="/sign-in" onMouseEnter={playHover} onClick={playClick} className="hover:text-cyan-300 transition-colors">
                  Portal Login
                </a>
              </li>
            </ul>
          </div>

          {/* Socials Col */}
          <div>
            <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-widest mb-6 font-bold">
              Social Orbit
            </h4>
            <ul className="space-y-3.5 text-sm font-sans text-white/70">
              <li>
                <a href="https://twitter.com" target="_blank" rel="noreferrer" onMouseEnter={playHover} onClick={playClick} className="hover:text-cyan-300 transition-colors flex items-center gap-1.5">
                  <span>Twitter / X</span> <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <a href="https://instagram.com" target="_blank" rel="noreferrer" onMouseEnter={playHover} onClick={playClick} className="hover:text-cyan-300 transition-colors flex items-center gap-1.5">
                  <span>Instagram</span> <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <a href="https://awwwards.com" target="_blank" rel="noreferrer" onMouseEnter={playHover} onClick={playClick} className="hover:text-cyan-300 transition-colors flex items-center gap-1.5">
                  <span>Awwwards SOTD</span> <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <a href="https://github.com" target="_blank" rel="noreferrer" onMouseEnter={playHover} onClick={playClick} className="hover:text-cyan-300 transition-colors flex items-center gap-1.5">
                  <span>GitHub Open Source</span> <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-white/40 gap-4">
          <div>
            © {new Date().getFullYear()} MERCURY AGENCY INC. ALL RIGHTS RESERVED.
          </div>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-cyan-300 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-cyan-300 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-cyan-300 transition-colors">Security & SLA</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
