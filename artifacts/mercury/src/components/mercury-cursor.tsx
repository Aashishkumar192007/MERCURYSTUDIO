import React, { useEffect, useState } from "react";
import { motion, useSpring } from "framer-motion";

export function MercuryCursor() {
  const [mousePos, setMousePos] = useState({ x: -100, y: -100 });
  const [cursorState, setCursorState] = useState<"default" | "hover" | "explode" | "drag" | "config">("default");
  const [label, setLabel] = useState("");
  const [isTouch, setIsTouch] = useState(false);

  const springConfig = { damping: 24, stiffness: 320, mass: 0.5 };
  const smoothX = useSpring(-100, springConfig);
  const smoothY = useSpring(-100, springConfig);

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches) {
      setIsTouch(true);
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
      smoothX.set(e.clientX);
      smoothY.set(e.clientY);

      const target = e.target as HTMLElement;
      if (!target) return;

      const closestInteract = target.closest("button, a, input, select, textarea, [data-cursor]");
      if (closestInteract) {
        const customType = closestInteract.getAttribute("data-cursor");
        const customLabel = closestInteract.getAttribute("data-cursor-label");

        if (customType === "explode") {
          setCursorState("explode");
          setLabel(customLabel || "EXPLODE");
        } else if (customType === "drag") {
          setCursorState("drag");
          setLabel(customLabel || "DRAG 3D");
        } else if (customType === "config") {
          setCursorState("config");
          setLabel(customLabel || "CONFIGURE");
        } else {
          setCursorState("hover");
          setLabel(customLabel || "");
        }
      } else {
        setCursorState("default");
        setLabel("");
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [smoothX, smoothY]);

  if (isTouch) return null;

  return (
    <>
      {/* Tiny immediate dot */}
      <div
        className="fixed top-0 left-0 w-2.5 h-2.5 rounded-full bg-cyan-400 pointer-events-none z-[9999] shadow-[0_0_12px_#00f0ff] transition-transform duration-75 -translate-x-1/2 -translate-y-1/2"
        style={{
          transform: `translate3d(${mousePos.x}px, ${mousePos.y}px, 0) scale(${cursorState !== "default" ? 0.3 : 1})`,
        }}
      />

      {/* Smooth magnetic ring and glow trail */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[9998] flex items-center justify-center -translate-x-1/2 -translate-y-1/2"
        style={{
          x: smoothX,
          y: smoothY,
        }}
      >
        <div
          className={`rounded-full border transition-all duration-300 flex items-center justify-center ${
            cursorState === "default"
              ? "w-9 h-9 border-cyan-400/35 bg-cyan-500/5 shadow-[0_0_20px_rgba(0,240,255,0.15)]"
              : cursorState === "hover"
              ? "w-14 h-14 border-cyan-300 bg-cyan-500/15 backdrop-blur-sm shadow-[0_0_35px_rgba(0,240,255,0.4)] scale-110"
              : cursorState === "explode"
              ? "w-20 h-20 border-red-400/80 bg-red-500/20 backdrop-blur-md shadow-[0_0_45px_rgba(255,60,80,0.6)] scale-110"
              : cursorState === "drag"
              ? "w-16 h-16 border-indigo-400 bg-indigo-500/20 backdrop-blur-md shadow-[0_0_40px_rgba(120,80,255,0.5)] scale-110"
              : "w-16 h-16 border-emerald-400 bg-emerald-500/20 backdrop-blur-md shadow-[0_0_40px_rgba(16,185,129,0.5)] scale-110"
          }`}
        >
          {label && (
            <span className="text-[9px] font-mono font-bold tracking-widest text-white uppercase drop-shadow">
              {label}
            </span>
          )}
        </div>
      </motion.div>
    </>
  );
}
