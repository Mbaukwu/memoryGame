import { memo, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useGameStore } from "../../stores/gameStore";
import { useTrainerStore } from "../../stores/trainerStore";
import { type ICard } from "../../types/gameType";
import { soundManager } from "../../utils/soundUtils";
import { GameCard } from "../Game/GameCard";
import { PokeballIcon, SparklesIcon, TimerIcon, TrainerIcon } from "../UI/Icons";

interface DemoFrame {
  caption: string;
  flippedIndices: number[];
  matchedIndices: number[];
  mismatchedIndices: number[];
  sparkleIndices: number[];
  ringIndex: number | null;
  ringSeconds: number;
}

const DEMO_POKEMON_CARDS: ICard[] = [
  {
    id: "demo-16-a",
    pokemonId: 16,
    pokemon: { id: 16, name: "Pidgey", sprite: "/images/16.svg" },
    isFlipped: false,
    isMatched: false,
  },
  {
    id: "demo-14-a",
    pokemonId: 14,
    pokemon: { id: 14, name: "Kakuna", sprite: "/images/14.svg" },
    isFlipped: false,
    isMatched: false,
  },
  {
    id: "demo-14-b",
    pokemonId: 14,
    pokemon: { id: 14, name: "Kakuna", sprite: "/images/14.svg" },
    isFlipped: false,
    isMatched: false,
  },
  {
    id: "demo-16-b",
    pokemonId: 16,
    pokemon: { id: 16, name: "Pidgey", sprite: "/images/16.svg" },
    isFlipped: false,
    isMatched: false,
  },
];

const DEMO_FRAMES: DemoFrame[] = [
  {
    caption: "Flip any card to reveal a Pokémon",
    flippedIndices: [0],
    matchedIndices: [],
    mismatchedIndices: [],
    sparkleIndices: [],
    ringIndex: 0,
    ringSeconds: 5.2,
  },
  {
    caption: "Mismatches shake and flip back",
    flippedIndices: [0, 1],
    matchedIndices: [],
    mismatchedIndices: [0, 1],
    sparkleIndices: [],
    ringIndex: null,
    ringSeconds: 0,
  },
  {
    caption: "Beat the countdown ring on Card 2",
    flippedIndices: [0],
    matchedIndices: [],
    mismatchedIndices: [],
    sparkleIndices: [],
    ringIndex: 0,
    ringSeconds: 2.4,
  },
  {
    caption: "Match the pair before time runs out!",
    flippedIndices: [0, 3],
    matchedIndices: [0, 3],
    mismatchedIndices: [],
    sparkleIndices: [0, 3],
    ringIndex: null,
    ringSeconds: 0,
  },
];

const STATIC_REDUCED_MOTION_FRAME: DemoFrame = {
  caption: "Flip pairs, beat the flip ring, and catch Pokémon!",
  flippedIndices: [0, 3],
  matchedIndices: [0, 3],
  mismatchedIndices: [],
  sparkleIndices: [],
  ringIndex: null,
  ringSeconds: 0,
};

const noop = () => {};

interface OnboardingScreenProps {
  onContinueToSetup?: () => void;
}

export const OnboardingScreen = memo(({ onContinueToSetup }: OnboardingScreenProps) => {
  const navigate = useNavigate();
  const configureGame = useGameStore((state) => state.configureGame);
  const completeOnboarding = useTrainerStore((state) => state.completeOnboarding);
  const setActiveProfile = useTrainerStore((state) => state.setActiveProfile);

  const [trainerInput, setTrainerInput] = useState("Trainer");
  const [frameIndex, setFrameIndex] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return;

    let timerId: ReturnType<typeof setInterval> | null = null;

    const startLoop = () => {
      if (timerId !== null || document.hidden) return;
      timerId = setInterval(() => {
        setFrameIndex((prev) => (prev + 1) % DEMO_FRAMES.length);
      }, 1700);
    };

    const stopLoop = () => {
      if (timerId !== null) {
        clearInterval(timerId);
        timerId = null;
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    startLoop();
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      stopLoop();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [prefersReducedMotion]);

  const activeFrame = prefersReducedMotion
    ? STATIC_REDUCED_MOTION_FRAME
    : DEMO_FRAMES[frameIndex];

  const getSanitizedName = () => {
    const trimmed = trainerInput.trim();
    if (/^[a-zA-Z0-9\s-]{2,20}$/.test(trimmed)) {
      return trimmed;
    }
    return "Trainer";
  };

  const handleQuickPlay = () => {
    const finalName = getSanitizedName();
    void soundManager.unlockAudio();
    soundManager.playFlip();
    soundManager.playGameMusic();
    setActiveProfile(finalName);
    completeOnboarding();
    configureGame({
      difficulty: "easy",
      generation: "gen1",
      gameMode: "classic",
    });
    navigate("/game");
  };

  const finishToSetup = () => {
    if (onContinueToSetup) {
      onContinueToSetup();
    } else {
      completeOnboarding();
    }
  };

  const handleCustomize = () => {
    const finalName = getSanitizedName();
    setActiveProfile(finalName);
    finishToSetup();
  };

  const handleSkip = () => {
    finishToSetup();
  };

  return (
    <div className="min-h-[100dvh] lg:h-[100dvh] lg:overflow-hidden flex items-center justify-center p-3 sm:p-5 lg:p-8">
      <div className="w-full max-w-2xl lg:max-w-4xl backdrop-blur-md border border-purple-400/30 rounded-xl shadow-[0_18px_50px_rgba(0,0,0,0.55)] overflow-hidden">
        {/* Header */}
        <header className="px-5 py-4 sm:px-7 bg-[#120e1e]/85 border-b border-white/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/images/49.svg"
              alt="Memory Monsters"
              className="w-11 h-11 object-contain"
            />
            <div>
              <h1 className="font-sairaBold text-2xl sm:text-3xl font-bold bg-gradient-to-r from-[#e5893f] via-[#D4742a] to-purple-400 bg-clip-text text-transparent leading-tight">
                Memory Monsters
              </h1>
              <p className="text-xs text-slate-400">
                Match Pokémon pairs before time runs out
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSkip}
            className="px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/15 hover:border-white/25 text-slate-300 hover:text-white text-xs sm:text-sm font-medium active:scale-95 transition-all"
          >
            Skip
          </button>
        </header>

        {/* Body */}
        <div className="bg-[#181326]/75 p-5 sm:p-7 lg:p-8 grid lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Left: Auto-playing 2x2 Real GameCard Demo */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <div className="w-full max-w-[260px] sm:max-w-[280px] aspect-square grid grid-cols-2 grid-rows-2 gap-3 p-3 rounded-xl bg-[#110d1b]/90 border border-white/10">
              {DEMO_POKEMON_CARDS.map((baseCard, idx) => {
                const demoCard: ICard = {
                  ...baseCard,
                  isFlipped: activeFrame.flippedIndices.includes(idx),
                  isMatched: activeFrame.matchedIndices.includes(idx),
                  isMismatched: activeFrame.mismatchedIndices.includes(idx),
                  justMatched: activeFrame.sparkleIndices.includes(idx),
                };
                return (
                  <div key={baseCard.id} className="w-full h-full pointer-events-none">
                    <GameCard
                      card={demoCard}
                      onClick={noop}
                      isDisabled
                      flipTimerRemaining={
                        activeFrame.ringIndex === idx ? activeFrame.ringSeconds : 0
                      }
                      flipTimerTotal={activeFrame.ringIndex === idx ? 6.0 : 0}
                    />
                  </div>
                );
              })}
            </div>
            <p className="mt-3 text-xs sm:text-sm font-medium text-amber-200 text-center min-h-[1.25rem]">
              {activeFrame.caption}
            </p>
          </div>

          {/* Right: 3 Key Callouts + Trainer Name + Quick Play */}
          <div className="lg:col-span-6 space-y-5">
            <ul className="space-y-3 text-xs sm:text-sm text-slate-200">
              <li className="flex items-center gap-3 bg-[#110d1b]/85 border border-white/10 rounded-lg px-3.5 py-2.5">
                <PokeballIcon size={17} className="text-[#e5893f] flex-shrink-0" />
                <span>Pick any board size and Pokémon era</span>
              </li>
              <li className="flex items-center gap-3 bg-[#110d1b]/85 border border-white/10 rounded-lg px-3.5 py-2.5">
                <TimerIcon size={17} className="text-[#e5893f] flex-shrink-0" />
                <span>Beat the flip clock &amp; mid-game shuffles</span>
              </li>
              <li className="flex items-center gap-3 bg-[#110d1b]/85 border border-white/10 rounded-lg px-3.5 py-2.5">
                <SparklesIcon size={17} className="text-amber-300 flex-shrink-0" />
                <span>Catch new Pokémon with every win, and beat Daily challenges for Shinies</span>
              </li>
            </ul>

            <div className="space-y-1.5">
              <label
                htmlFor="onboarding-trainer"
                className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5"
              >
                <TrainerIcon size={14} className="text-[#e5893f]" />
                <span>Trainer Name</span>
              </label>
              <input
                id="onboarding-trainer"
                type="text"
                value={trainerInput}
                maxLength={20}
                onChange={(e) => setTrainerInput(e.target.value)}
                placeholder="Trainer"
                className="w-full px-4 py-2.5 bg-[#110d1b]/90 border border-white/15 rounded-lg focus:outline-none focus:border-[#D4742a] transition-colors text-white text-sm placeholder:text-slate-400"
              />
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleQuickPlay}
                className="w-full py-3 px-5 rounded-lg font-display font-bold text-base text-white bg-[#D4742a] hover:bg-[#e5893f] hover:-translate-y-0.5 active:translate-y-0.5 active:brightness-95 border-b-4 border-[#8f4710] shadow-lg shadow-black/30 hover:shadow-[0_10px_24px_-6px_rgba(212,116,42,0.55)] transition-all flex items-center justify-center gap-2.5"
              >
                <span>Quick Play (Easy · Kanto)</span>
                <img src="/images/pokemon-p2-14.svg" alt="" className="w-6 h-6" />
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={handleCustomize}
                  className="px-3 py-1.5 rounded-lg text-xs sm:text-sm text-slate-300 hover:text-white hover:bg-white/5 font-medium hover:underline underline-offset-4 active:scale-95 transition-all"
                >
                  Customize Difficulty &amp; Era →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

OnboardingScreen.displayName = "OnboardingScreen";
