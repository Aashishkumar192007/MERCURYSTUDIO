import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from "react";
import { Volume2, VolumeX } from "lucide-react";

interface MercuryAudioContextType {
  isMuted: boolean;
  toggleMute: () => void;
  playClick: () => void;
  playHover: () => void;
  playExplode: () => void;
  playMorph: () => void;
  playSuccess: () => void;
}

const MercuryAudioContext = createContext<MercuryAudioContextType>({
  isMuted: false,
  toggleMute: () => {},
  playClick: () => {},
  playHover: () => {},
  playExplode: () => {},
  playMorph: () => {},
  playSuccess: () => {},
});

export const useMercuryAudio = () => useContext(MercuryAudioContext);

export function MercuryAudioProvider({ children }: { children: React.ReactNode }) {
  const [isMuted, setIsMuted] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const initAudio = useCallback(() => {
    if (!audioCtxRef.current && typeof window !== "undefined") {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }
  }, []);

  useEffect(() => {
    const handleFirstInteraction = () => {
      initAudio();
      window.removeEventListener("click", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
    };
    window.addEventListener("click", handleFirstInteraction);
    window.addEventListener("keydown", handleFirstInteraction);
    return () => {
      window.removeEventListener("click", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
    };
  }, [initAudio]);

  const playClick = useCallback(() => {
    if (isMuted || !audioCtxRef.current) return;
    try {
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(2400, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.035);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.035);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.04);
    } catch {
      // Ignore audio interruptions
    }
  }, [isMuted]);

  const playHover = useCallback(() => {
    if (isMuted || !audioCtxRef.current) return;
    try {
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(650, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1100, ctx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.02, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.055);
    } catch {
      // Ignore audio interruptions
    }
  }, [isMuted]);

  const playExplode = useCallback(() => {
    if (isMuted || !audioCtxRef.current) return;
    try {
      const ctx = audioCtxRef.current;
      // Sub boom
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(120, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(25, ctx.currentTime + 0.6);
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.65);

      // Spark shimmer
      const shimmer = ctx.createOscillator();
      const sGain = ctx.createGain();
      shimmer.type = "sine";
      shimmer.frequency.setValueAtTime(1800, ctx.currentTime);
      shimmer.frequency.exponentialRampToValueAtTime(3600, ctx.currentTime + 0.4);
      sGain.gain.setValueAtTime(0.05, ctx.currentTime);
      sGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      shimmer.connect(sGain);
      sGain.connect(ctx.destination);
      shimmer.start();
      shimmer.stop(ctx.currentTime + 0.45);
    } catch {
      // Ignore
    }
  }, [isMuted]);

  const playMorph = useCallback(() => {
    if (isMuted || !audioCtxRef.current) return;
    try {
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.25);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.26);
    } catch {
      // Ignore
    }
  }, [isMuted]);

  const playSuccess = useCallback(() => {
    if (isMuted || !audioCtxRef.current) return;
    try {
      const ctx = audioCtxRef.current;
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);
        gain.gain.setValueAtTime(0.08, ctx.currentTime + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.08 + 0.5);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.08);
        osc.stop(ctx.currentTime + idx * 0.08 + 0.55);
      });
    } catch {
      // Ignore
    }
  }, [isMuted]);

  const toggleMute = () => {
    initAudio();
    setIsMuted((prev) => !prev);
    if (isMuted) playClick();
  };

  return (
    <MercuryAudioContext.Provider
      value={{
        isMuted,
        toggleMute,
        playClick,
        playHover,
        playExplode,
        playMorph,
        playSuccess,
      }}
    >
      {children}
      {/* Floating Audio Toggle Pill */}
      <button
        onClick={toggleMute}
        onMouseEnter={playHover}
        className="fixed bottom-6 left-6 z-50 flex items-center gap-2 px-3.5 py-2 rounded-full bg-black/80 border border-white/15 hover:border-cyan-400/50 text-white/80 hover:text-cyan-300 backdrop-blur-xl shadow-2xl transition-all group scale-90 sm:scale-100"
        title={isMuted ? "Unmute Mercury Sound Engine" : "Mute Mercury Sound Engine"}
      >
        {isMuted ? (
          <VolumeX className="w-4 h-4 text-red-400 group-hover:scale-110 transition-transform" />
        ) : (
          <Volume2 className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform animate-pulse" />
        )}
        <span className="text-[10px] font-mono tracking-widest uppercase">
          {isMuted ? "SFX MUTED" : "120FPS SFX ON"}
        </span>
        {!isMuted && (
          <div className="flex items-center gap-0.5 h-3 ml-0.5">
            {[0.8, 0.4, 1.0, 0.6].map((scale, i) => (
              <span
                key={i}
                className="w-0.5 bg-cyan-400 rounded-full animate-pulse"
                style={{
                  height: `${scale * 100}%`,
                  animationDuration: `${0.4 + i * 0.15}s`,
                }}
              />
            ))}
          </div>
        )}
      </button>
    </MercuryAudioContext.Provider>
  );
}
