import { memo, useCallback, useEffect, useState } from "react";
import { useTrainerStore } from "../../stores/trainerStore";
import { soundManager } from "../../utils/soundUtils";
import {
  MusicIcon,
  PlayIcon,
  PokeballIcon,
  VolumeOffIcon,
  VolumeOnIcon,
} from "../UI/Icons";

const PRELOAD_IMAGES = [
  "/images/49.svg",
  "/images/14.svg",
  "/images/16.svg",
  "/images/pokemon-p2-14.svg",
  "/images/pokemon-p2-87.svg",
];

function preloadImages(): Promise<void> {
  return Promise.all(
    PRELOAD_IMAGES.map(
      (src) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.onload = () => resolve();
          img.onerror = () => resolve();
          img.src = src;
        })
    )
  ).then(() => undefined);
}

interface BootScreenProps {
  onComplete: () => void;
  skipBootDelay?: boolean;
}

export const BootScreen = memo(({ onComplete, skipBootDelay = false }: BootScreenProps) => {
  const hasHydrated = useTrainerStore((state) => state.hasHydrated);
  const soundEnabled = useTrainerStore((state) => state.soundEnabled);
  const musicEnabled = useTrainerStore((state) => state.musicEnabled);
  const setSoundEnabled = useTrainerStore((state) => state.setSoundEnabled);
  const setMusicEnabled = useTrainerStore((state) => state.setMusicEnabled);

  const [assetsReady, setAssetsReady] = useState(skipBootDelay);
  const [logoIndex, setLogoIndex] = useState(0);

  // Cycle starter monster sprites on the Tap to Enter card
  useEffect(() => {
    if (!assetsReady) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const interval = setInterval(() => {
      setLogoIndex((prev) => (prev + 1) % PRELOAD_IMAGES.length);
    }, 2500);
    return () => clearInterval(interval);
  }, [assetsReady]);

  // Preload starter SVG sprites + audio while the initial HTML splash stays on screen
  useEffect(() => {
    if (skipBootDelay) return;
    let cancelled = false;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const minDelayMs = reducedMotion ? 0 : 480;

    const minDelayPromise = new Promise<void>((resolve) =>
      setTimeout(resolve, minDelayMs)
    );
    const timeoutCap = new Promise<void>((resolve) => setTimeout(resolve, 2500));

    void Promise.race([
      Promise.all([preloadImages(), soundManager.preloadSounds(), minDelayPromise]),
      timeoutCap,
    ]).then(() => {
      if (!cancelled) {
        setAssetsReady(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [skipBootDelay]);

  const isReady = hasHydrated && assetsReady;

  // Dismiss the single initial HTML loading splash once hydration & asset preloading are complete
  useEffect(() => {
    if (!isReady) return;
    const htmlSplash = document.getElementById("mm-boot-splash");
    if (!htmlSplash) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      htmlSplash.parentNode?.removeChild(htmlSplash);
      return;
    }

    htmlSplash.style.pointerEvents = "none";
    htmlSplash.style.opacity = "0";
    const removeTimer = setTimeout(() => {
      htmlSplash.parentNode?.removeChild(htmlSplash);
    }, 240);

    return () => clearTimeout(removeTimer);
  }, [isReady]);

  const handleEnter = useCallback(async () => {
    if (!isReady) return;
    await soundManager.unlockAudio();
    soundManager.startWelcomeAudio();
    onComplete();
  }, [isReady, onComplete]);

  useEffect(() => {
    if (!isReady) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        void handleEnter();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isReady, handleEnter]);

  // Keep only the single HTML splash visible until everything is ready to enter
  if (!isReady) {
    return null;
  }

  return (
    <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center p-4 sm:p-6 text-center select-none">
      <div className="relative w-full max-w-md bg-[#181326]/90 backdrop-blur-md border-2 border-purple-400/35 rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.68)] overflow-hidden">
        {/* Top Accent Ribbon */}
        <div className="h-1 w-full bg-gradient-to-r from-purple-500 via-[#e5893f] to-amber-400" />

        {/* Subtle Arcade Status Bar */}
        <div className="px-5 py-2.5 bg-[#120e1e]/90 border-b border-white/10 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          <span className="flex items-center gap-1.5 text-slate-300">
            <PokeballIcon size={13} className="text-[#e5893f]" />
            <span>Arcade Arena</span>
          </span>
          <span className="flex items-center gap-1.5 text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
            <span>Ready</span>
          </span>
        </div>

        {/* Main Hero Body */}
        <div className="relative p-6 sm:p-8 flex flex-col items-center gap-6">
          {/* Ambient Glow Backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 w-56 h-36 rounded-full bg-gradient-to-tr from-purple-600/20 via-[#D4742a]/20 to-amber-400/15 blur-2xl"
          />

          {/* Framed Monster Pedestal (no dots — silent smooth monster loop) */}
          <div className="relative flex flex-col items-center">
            <div className="relative w-32 h-32 rounded-2xl bg-[#100c18]/95 border border-purple-400/25 ring-1 ring-inset ring-white/10 p-4 flex items-center justify-center shadow-[0_14px_32px_rgba(0,0,0,0.6)]">
              {/* Corner Arcade Brackets */}
              <span className="pointer-events-none absolute top-2 left-2 w-2.5 h-2.5 border-t-2 border-l-2 border-[#e5893f]/65 rounded-tl-sm" />
              <span className="pointer-events-none absolute top-2 right-2 w-2.5 h-2.5 border-t-2 border-r-2 border-[#e5893f]/65 rounded-tr-sm" />
              <span className="pointer-events-none absolute bottom-2 left-2 w-2.5 h-2.5 border-b-2 border-l-2 border-purple-400/60 rounded-bl-sm" />
              <span className="pointer-events-none absolute bottom-2 right-2 w-2.5 h-2.5 border-b-2 border-r-2 border-purple-400/60 rounded-br-sm" />

              {/* Soft Pedestal Aura */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 rounded-full bg-[radial-gradient(circle_at_center,rgba(229,137,63,0.18),rgba(147,51,234,0.1),transparent_72%)]"
              />

              <img
                key={PRELOAD_IMAGES[logoIndex]}
                src={PRELOAD_IMAGES[logoIndex]}
                alt="Memory Monsters"
                className="relative w-full h-full object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.75)] transition-transform duration-300 scale-105"
              />
            </div>
          </div>

          {/* Title & Tagline */}
          <div className="relative space-y-1.5">
            <h1 className="font-sairaBold text-3xl sm:text-4xl font-bold bg-gradient-to-r from-[#f0a56b] via-[#e5893f] to-purple-300 bg-clip-text text-transparent leading-tight drop-shadow">
              Memory Monsters
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Test your memory. Catch monsters. Beat the clock.
            </p>
          </div>

          {/* Tactile Game-Console CTA & Audio Controls */}
          <div className="relative w-full space-y-3.5 pt-1">
            <div className="p-1 rounded-2xl bg-black/45 border border-amber-400/25 shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)]">
              <button
                type="button"
                onClick={() => void handleEnter()}
                className="group relative w-full overflow-hidden py-3.5 px-5 rounded-xl font-display font-bold text-sm sm:text-base tracking-[0.14em] uppercase text-white bg-gradient-to-r from-[#c9641b] via-[#e5893f] to-[#c9641b] hover:from-[#d97024] hover:via-[#f59c56] hover:to-[#d97024] border-b-[5px] border-[#7c3709] ring-1 ring-inset ring-amber-200/40 shadow-[0_0_24px_-4px_rgba(229,137,63,0.6)] hover:shadow-[0_0_32px_0_rgba(245,158,11,0.8)] hover:-translate-y-0.5 active:translate-y-[3px] active:border-b-[2px] active:brightness-95 transition-all duration-150 flex items-center justify-between"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent group-hover:animate-[buttonSheen_0.75s_ease-in-out]"
                />
                <span className="relative w-7 h-7 rounded-lg bg-black/25 border border-white/25 flex items-center justify-center group-hover:rotate-45 transition-transform duration-300">
                  <PokeballIcon size={16} />
                </span>
                <span className="relative flex items-center gap-2">
                  <PlayIcon size={15} className="fill-current" />
                  <span>Tap to Enter</span>
                </span>
                <span className="relative w-7" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setMusicEnabled(!musicEnabled)}
                className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all active:scale-95 ${
                  musicEnabled
                    ? "bg-[#D4742a]/15 border-[#e5893f]/50 text-white hover:bg-[#D4742a]/25 hover:border-[#e5893f]"
                    : "bg-[#100c18]/80 border-white/10 text-slate-400 hover:text-white hover:bg-white/10 hover:border-white/25"
                }`}
              >
                <MusicIcon size={14} className={musicEnabled ? "text-[#e5893f]" : ""} />
                <span>Music: {musicEnabled ? "On" : "Off"}</span>
              </button>

              <button
                type="button"
                onClick={() => setSoundEnabled(!soundEnabled)}
                className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all active:scale-95 ${
                  soundEnabled
                    ? "bg-[#D4742a]/15 border-[#e5893f]/50 text-white hover:bg-[#D4742a]/25 hover:border-[#e5893f]"
                    : "bg-[#100c18]/80 border-white/10 text-slate-400 hover:text-white hover:bg-white/10 hover:border-white/25"
                }`}
              >
                {soundEnabled ? (
                  <VolumeOnIcon size={14} className="text-[#e5893f]" />
                ) : (
                  <VolumeOffIcon size={14} />
                )}
                <span>SFX: {soundEnabled ? "On" : "Off"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

BootScreen.displayName = "BootScreen";
