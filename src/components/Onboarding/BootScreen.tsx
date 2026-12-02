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
}

export const BootScreen = memo(({ onComplete }: BootScreenProps) => {
  const hasHydrated = useTrainerStore((state) => state.hasHydrated);
  const soundEnabled = useTrainerStore((state) => state.soundEnabled);
  const musicEnabled = useTrainerStore((state) => state.musicEnabled);
  const setSoundEnabled = useTrainerStore((state) => state.setSoundEnabled);
  const setMusicEnabled = useTrainerStore((state) => state.setMusicEnabled);

  const [assetsReady, setAssetsReady] = useState(false);
  const [progress, setProgress] = useState(25);

  // Remove the initial HTML splash immediately once React mounts BootScreen
  useEffect(() => {
    const htmlSplash = document.getElementById("mm-boot-splash");
    if (htmlSplash && htmlSplash.parentNode) {
      htmlSplash.parentNode.removeChild(htmlSplash);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const minDelayMs = reducedMotion ? 0 : 480;

    const minDelayPromise = new Promise<void>((resolve) =>
      setTimeout(resolve, minDelayMs)
    );
    const timeoutCap = new Promise<void>((resolve) => setTimeout(resolve, 2500));

    const timerStep = setTimeout(() => {
      if (!cancelled) setProgress(65);
    }, 150);

    void Promise.race([
      Promise.all([preloadImages(), soundManager.preloadSounds(), minDelayPromise]),
      timeoutCap,
    ]).then(() => {
      if (!cancelled) {
        setProgress(100);
        setAssetsReady(true);
      }
    });

    return () => {
      cancelled = true;
      clearTimeout(timerStep);
    };
  }, []);

  const isReady = hasHydrated && assetsReady;

  const handleEnter = useCallback(async () => {
    if (!isReady) return;
    await soundManager.unlockAudio();
    soundManager.startWelcomeAudio();
    try {
      sessionStorage.setItem("mm_booted", "1");
    } catch {
      // Ignore storage errors
    }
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

  return (
    <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center p-6 text-center select-none">
      <div className="w-full max-w-md bg-[#181326]/78 backdrop-blur-md border border-purple-400/30 rounded-xl p-8 shadow-[0_18px_50px_rgba(0,0,0,0.55)] flex flex-col items-center gap-5">
        <div className="w-24 h-24 rounded-xl bg-white/[0.04] border border-white/10 p-3 flex items-center justify-center">
          <img
            src="/images/49.svg"
            alt="Memory Monsters"
            className="w-full h-full object-contain drop-shadow-lg"
          />
        </div>

        <div>
          <h1 className="font-sairaBold text-3xl sm:text-4xl font-bold bg-gradient-to-r from-[#e5893f] via-[#D4742a] to-purple-400 bg-clip-text text-transparent">
            Memory Monsters
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 min-h-[1.25rem]">
            {isReady ? "Ready — tap to enable sound & enter" : "Loading monsters & audio..."}
          </p>
        </div>

        {/* Real preload progress bar */}
        <div className="w-full max-w-[240px] h-1.5 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#D4742a] to-[#e5893f] transition-all duration-300"
            style={{ width: `${isReady ? 100 : progress}%` }}
          />
        </div>

        {/* Keep action area mounted with fixed dimensions so the card never grows or jumps */}
        <div className="w-full space-y-3 pt-1">
          <button
            type="button"
            disabled={!isReady}
            onClick={() => void handleEnter()}
            className={`w-full py-3 px-6 rounded-lg font-display font-bold text-base text-white border-b-4 shadow-lg shadow-black/30 transition-all flex items-center justify-center gap-2 ${
              isReady
                ? "bg-[#D4742a] hover:bg-[#df8036] active:translate-y-[1px] border-[#8f4710] cursor-pointer"
                : "bg-white/10 border-white/10 text-slate-300 opacity-60 cursor-wait"
            }`}
          >
            <PlayIcon size={17} />
            <span>{isReady ? "Tap to Enter" : "Loading..."}</span>
          </button>

          <div className="flex items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setMusicEnabled(!musicEnabled)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors ${
                musicEnabled
                  ? "bg-[#D4742a]/15 border-[#e5893f]/50 text-white"
                  : "bg-white/5 border-white/10 text-slate-400 hover:text-slate-200"
              }`}
            >
              <MusicIcon size={13} />
              <span>Music: {musicEnabled ? "On" : "Off"}</span>
            </button>

            <button
              type="button"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors ${
                soundEnabled
                  ? "bg-[#D4742a]/15 border-[#e5893f]/50 text-white"
                  : "bg-white/5 border-white/10 text-slate-400 hover:text-slate-200"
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
