import { memo, useCallback, useEffect, useState } from "react";
import { useTrainerStore } from "../../stores/trainerStore";
import { soundManager } from "../../utils/soundUtils";
import { MusicIcon, PlayIcon, VolumeOffIcon, VolumeOnIcon } from "../UI/Icons";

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
    <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center p-6 text-center select-none">
      <div className="w-full max-w-md bg-[#181326]/78 backdrop-blur-md border border-purple-400/30 rounded-xl p-8 shadow-[0_18px_50px_rgba(0,0,0,0.55)] flex flex-col items-center gap-5">
        <div className="w-24 h-24 rounded-xl bg-white/[0.04] border border-white/10 p-3 flex items-center justify-center">
          <img
            key={PRELOAD_IMAGES[logoIndex]}
            src={PRELOAD_IMAGES[logoIndex]}
            alt="Memory Monsters"
            className="w-full h-full object-contain drop-shadow-lg transition-transform duration-300"
          />
        </div>

        <div>
          <h1 className="font-sairaBold text-3xl sm:text-4xl font-bold bg-gradient-to-r from-[#e5893f] via-[#D4742a] to-purple-400 bg-clip-text text-transparent">
            Memory Monsters
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Test your memory. Catch monsters. Beat the clock.
          </p>
        </div>

        <div className="w-full space-y-3.5 pt-1">
          <button
            type="button"
            onClick={() => void handleEnter()}
            className="group relative w-full overflow-hidden py-3.5 px-6 rounded-xl font-display font-bold text-base tracking-wide text-white bg-gradient-to-r from-[#D4742a] via-[#e5893f] to-[#D4742a] hover:from-[#e07d32] hover:via-[#f09750] hover:to-[#e07d32] border-b-4 border-[#8f4710] ring-1 ring-inset ring-white/25 shadow-[0_10px_28px_-6px_rgba(212,116,42,0.65)] hover:shadow-[0_14px_34px_-4px_rgba(229,137,63,0.85)] hover:-translate-y-0.5 active:translate-y-0.5 active:brightness-95 transition-all duration-200 flex items-center justify-center gap-2.5"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent group-hover:animate-[buttonSheen_0.75s_ease-in-out]"
            />
            <span className="relative flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-black/20 border border-white/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                <PlayIcon size={15} />
              </span>
              <span>Tap to Enter</span>
            </span>
          </button>

          <div className="flex items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setMusicEnabled(!musicEnabled)}
              className={`px-3.5 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-all active:scale-95 ${
                musicEnabled
                  ? "bg-[#D4742a]/15 border-[#e5893f]/50 text-white hover:bg-[#D4742a]/25 hover:border-[#e5893f]"
                  : "bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10 hover:border-white/25"
              }`}
            >
              <MusicIcon size={13} />
              <span>Music: {musicEnabled ? "On" : "Off"}</span>
            </button>

            <button
              type="button"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`px-3.5 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-all active:scale-95 ${
                soundEnabled
                  ? "bg-[#D4742a]/15 border-[#e5893f]/50 text-white hover:bg-[#D4742a]/25 hover:border-[#e5893f]"
                  : "bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10 hover:border-white/25"
              }`}
            >
              {soundEnabled ? <VolumeOnIcon size={13} /> : <VolumeOffIcon size={13} />}
              <span>SFX: {soundEnabled ? "On" : "Off"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

BootScreen.displayName = "BootScreen";
