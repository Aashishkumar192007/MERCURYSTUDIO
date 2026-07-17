import React, { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, ExternalLink, ArrowRight, ShieldCheck, Zap, Globe, Clock, CheckCircle2 } from "lucide-react";
import { useMercuryAudio } from "@/components/mercury-audio";
import { useLocation } from "wouter";

export function BookingWizardSection({ preselectedService }: { preselectedService?: string }) {
  const [googleFormUrl, setGoogleFormUrl] = useState<string>(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("mercury_google_form_url") : null;
    if (saved && saved !== "https://forms.gle/placeholder" && saved.includes("http")) return saved;
    return "https://docs.google.com/forms/d/e/1FAIpQLSdQuWpoS0-7IfK3IbZvbAF0ZG9I0hVT6sVawVrGOzBgmLdQfw/viewform?usp=publish-editor";
  });
  const [customUrlInput, setCustomUrlInput] = useState("");
  const [showConfigUrl, setShowConfigUrl] = useState(false);
  const [, setLocation] = useLocation();

  const [trackCode, setTrackCode] = useState("");
  const [trackName, setTrackName] = useState("");

  const { playClick, playHover, playSuccess, playExplode } = useMercuryAudio();

  const handleOpenGoogleForm = () => {
    playExplode();
    const targetUrl = googleFormUrl && googleFormUrl !== "https://forms.gle/placeholder" ? googleFormUrl : "https://docs.google.com/forms/d/e/1FAIpQLSdQuWpoS0-7IfK3IbZvbAF0ZG9I0hVT6sVawVrGOzBgmLdQfw/viewform?usp=publish-editor";
    window.open(targetUrl, "_blank", "noopener,noreferrer");
  };

  const handleSaveUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customUrlInput.trim()) return;
    playSuccess();
    setGoogleFormUrl(customUrlInput.trim());
    try {
      localStorage.setItem("mercury_google_form_url", customUrlInput.trim());
    } catch (err) {}
    setCustomUrlInput("");
    setShowConfigUrl(false);
  };

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playClick();
    if (!trackCode.trim() || !trackName.trim()) return;
    const code = trackCode.trim().startsWith("#") ? trackCode.trim() : `#${trackCode.trim()}`;
    setLocation(`/track?code=${encodeURIComponent(code)}&name=${encodeURIComponent(trackName.trim())}`);
  };

  return (
    <section id="booking" className="relative py-32 bg-[#050505] overflow-hidden select-none border-t border-white/10">
      {/* Background Volumetric Glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-tr from-cyan-500/15 via-blue-500/10 to-purple-500/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-0 right-10 w-[400px] h-[400px] bg-cyan-400/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-6xl mx-auto px-6 sm:px-12 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-mono uppercase tracking-widest mb-6 shadow-[0_0_20px_rgba(0,240,255,0.3)]"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
            <span>[ INSTANT PROJECT ONBOARDING ]</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-6xl font-display font-extrabold text-white tracking-tight leading-[1.1]"
          >
            Start Your Mission <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500">Directly.</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-base sm:text-lg text-white/60 font-sans mt-4 leading-relaxed"
          >
            We respect your time. No tedious multi-step registration wizards required on our website. Click below to open our official engineering intake Google Form right away.
          </motion.p>
        </div>

        {/* Main Google Form Launchpad Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="bg-gradient-to-b from-[#0e0e16] to-[#0a0a0f] border-2 border-cyan-400/40 rounded-3xl p-8 sm:p-14 shadow-[0_0_100px_rgba(0,240,255,0.2)] relative overflow-hidden text-center max-w-4xl mx-auto mb-16"
        >
          {/* Subtle Grid Pattern Overlay */}
          <div
            className="absolute inset-0 opacity-10 pointer-events-none"
            style={{
              backgroundImage: `radial-gradient(circle at 2px 2px, rgba(0, 240, 255, 0.4) 1px, transparent 0)`,
              backgroundSize: "28px 28px",
            }}
          />

          <div className="relative z-10 flex flex-col items-center justify-center">
            <div className="w-20 h-20 rounded-3xl bg-cyan-500/10 border border-cyan-400/40 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(0,240,255,0.3)]">
              <ExternalLink className="w-10 h-10 text-cyan-400" />
            </div>

            <h3 className="text-2xl sm:text-3xl font-display font-extrabold text-white mb-3">
              Official Mercury Intake Form
            </h3>
            <p className="text-sm sm:text-base text-white/60 font-sans max-w-xl mb-8">
              Open our secure Google Form to share your brief, technical requirements, target budget, and timeline directly with our Lead R3F Engineering Squad.
            </p>

            {/* Huge Action Button */}
            <motion.button
              onClick={handleOpenGoogleForm}
              onMouseEnter={playHover}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.98 }}
              className="w-full sm:w-auto min-w-[340px] h-16 sm:h-20 px-10 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500 text-black font-display font-extrabold text-lg sm:text-xl uppercase tracking-wider shadow-[0_0_50px_rgba(0,240,255,0.6)] hover:shadow-[0_0_80px_rgba(0,240,255,0.9)] transition-all flex items-center justify-center gap-3.5 cursor-pointer group mb-6"
            >
              <span>🚀 Start a Project (Open Google Form)</span>
              <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
            </motion.button>

            <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-mono text-white/50 pt-4 border-t border-white/10 w-full">
              <span className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> End-to-End Encrypted Telemetry
              </span>
              <span className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-cyan-400" /> Instant Director Review
              </span>
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-400" /> &lt; 24 Hour Turnaround
              </span>
            </div>
          </div>

          {/* Admin URL configuration footer button */}
          <div className="mt-8 pt-4 border-t border-white/5 text-right relative z-10">
            <button
              onClick={() => setShowConfigUrl(!showConfigUrl)}
              className="text-[11px] font-mono text-white/30 hover:text-cyan-400 underline transition-colors"
            >
              [ Configure Google Form Destination Link ]
            </button>

            {showConfigUrl && (
              <form onSubmit={handleSaveUrl} className="mt-4 flex flex-col sm:flex-row items-center gap-3 max-w-md ml-auto bg-black/80 p-4 rounded-2xl border border-white/15">
                <input
                  type="url"
                  placeholder="Paste forms.gle or Google Form URL..."
                  value={customUrlInput}
                  onChange={(e) => setCustomUrlInput(e.target.value)}
                  className="flex-1 h-10 px-3 rounded-xl bg-white/5 border border-white/20 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-10 px-4 rounded-xl bg-cyan-400 text-black font-mono text-xs uppercase font-bold hover:bg-cyan-300 transition-colors"
                >
                  Save URL
                </button>
              </form>
            )}
          </div>
        </motion.div>

        {/* Orbit Tracking Portal Jump Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto bg-[#0a0a0f] border border-white/15 rounded-3xl p-8 sm:p-10 shadow-2xl"
        >
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mb-6 pb-6 border-b border-white/10">
            <div className="text-left">
              <div className="inline-flex items-center gap-2 text-cyan-400 text-xs font-mono uppercase tracking-wider mb-1">
                <Globe className="w-3.5 h-3.5" /> Client Orbit Tracking Portal
              </div>
              <h4 className="text-xl sm:text-2xl font-display font-extrabold text-white">
                Already have an Order Code?
              </h4>
              <p className="text-sm text-white/50 font-sans mt-1">
                Enter your assigned `#MRC-XXXX-X` code and name to monitor real-time engineering updates and milestones.
              </p>
            </div>
            <div className="hidden sm:flex w-14 h-14 rounded-2xl bg-white/5 border border-white/10 items-center justify-center text-cyan-400">
              <CheckCircle2 className="w-7 h-7" />
            </div>
          </div>

          <form onSubmit={handleTrackSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <input
                type="text"
                required
                placeholder="Order Code (#MRC-...)"
                value={trackCode}
                onChange={(e) => setTrackCode(e.target.value)}
                className="w-full h-12 px-4 rounded-xl bg-black/70 border border-white/20 text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none font-mono text-sm font-bold"
              />
            </div>
            <div>
              <input
                type="text"
                required
                placeholder="Your Name (e.g. Alexander)"
                value={trackName}
                onChange={(e) => setTrackName(e.target.value)}
                className="w-full h-12 px-4 rounded-xl bg-black/70 border border-white/20 text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none font-sans text-sm font-medium"
              />
            </div>
            <div>
              <button
                type="submit"
                onMouseEnter={playHover}
                className="w-full h-12 rounded-xl bg-white/10 hover:bg-cyan-400 hover:text-black border border-white/20 text-white font-mono text-xs uppercase tracking-wider transition-all font-bold shadow-lg"
              >
                Launch Tracking Orbit →
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
