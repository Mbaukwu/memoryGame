import { memo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { GameBoard } from "../components/Game/GameBoard";
import { GameCard } from "../components/Game/GameCard";
import { GameResultModal } from "../components/Game/GameResultModal";
import { GameStats } from "../components/Game/GameStats";
import Background from "../components/UI/Background";
import {
  AlertIcon,
  ArrowLeftIcon,
  PlayIcon,
  ShuffleIcon,
  TimerIcon,
} from "../components/UI/Icons";
import { useGameStore } from "../stores/gameStore";
import { useTrainerStore } from "../stores/trainerStore";
import { soundManager } from "../utils/soundUtils";

export const GamePage = memo(() => {
  const navigate = useNavigate();

  const hasHydrated = useTrainerStore((state) => state.hasHydrated);
  const activePlayerKey = useTrainerStore((state) => state.activePlayerKey);
  const profiles = useTrainerStore((state) => state.profiles);
  const seenHints = useTrainerStore((state) => state.seenHints);
  const markHintSeen = useTrainerStore((state) => state.markHintSeen);
  const playerName = activePlayerKey ? profiles[activePlayerKey]?.displayName || "" : "";

  const startGame = useGameStore((state) => state.startGame);
  const resetGame = useGameStore((state) => state.resetGame);
  const cards = useGameStore((state) => state.cards);
  const flipCard = useGameStore((state) => state.flipCard);
  const flippedCards = useGameStore((state) => state.flippedCards);
  const isLoading = useGameStore((state) => state.isLoading);
  const error = useGameStore((state) => state.error);
  const gameStatus = useGameStore((state) => state.gameStatus);
  const flipTimerRemaining = useGameStore((state) => state.flipTimerRemaining);
  const flipTimerTotal = useGameStore((state) => state.flipTimerTotal);
  const shuffleCountdown = useGameStore((state) => state.shuffleCountdown);
  const isShuffling = useGameStore((state) => state.isShuffling);

  // Route guard: wait for trainer store hydration before redirecting home
  useEffect(() => {
    if (hasHydrated && !playerName.trim()) {
      navigate("/", { replace: true });
    }
  }, [hasHydrated, playerName, navigate]);

  // Single clean launch when entering /game in setup state
  useEffect(() => {
    if (
      hasHydrated &&
      playerName.trim() &&
      gameStatus === "setup" &&
      cards.length === 0 &&
      !isLoading &&
      !error
    ) {
      void startGame();
    }
  }, [hasHydrated, playerName, gameStatus, cards.length, isLoading, error, startGame]);

  // Mark one-time shuffle hint seen after the shuffle completes
  useEffect(() => {
    if (isShuffling && !seenHints.shuffle) {
      markHintSeen("shuffle");
    }
  }, [isShuffling, seenHints.shuffle, markHintSeen]);

  // Switch to game music while actively playing, and duck cleanly on pause/results
  useEffect(() => {
    if (gameStatus === "playing") {
      soundManager.setMusicDucked(false);
      soundManager.playGameMusic();
    } else if (gameStatus === "paused" || gameStatus === "won" || gameStatus === "lost") {
      soundManager.setMusicDucked(true);
    }
  }, [gameStatus]);

  if (!hasHydrated || !playerName.trim()) {
    return null;
  }

  if (error) {
    return (
      <Background>
        <div className="min-h-[100dvh] flex items-center justify-center p-4 sm:p-6">
          <div className="max-w-md w-full bg-[#181326]/90 backdrop-blur-md border-2 border-rose-400/35 rounded-2xl overflow-hidden text-white shadow-[0_18px_50px_rgba(0,0,0,0.65)]">
            {/* Top Status Header */}
            <div className="px-6 py-4 bg-[#120e1e]/90 border-b border-white/10 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-400/35 flex items-center justify-center text-rose-400 flex-shrink-0">
                <AlertIcon size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-300">
                  Connection Issue
                </p>
                <h2 className="font-display text-lg sm:text-xl font-bold text-white leading-tight">
                  Could Not Catch Pokémon
                </h2>
              </div>
            </div>

            {/* Card Body */}
            <div className="p-6 sm:p-7 space-y-5 text-center">
              <div className="relative w-20 h-20 mx-auto rounded-2xl bg-[#100c18] border border-white/10 p-3 flex items-center justify-center shadow-inner">
                <img
                  src="/images/49.svg"
                  alt=""
                  className="w-full h-full object-contain opacity-75 grayscale-[25%]"
                />
                <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-rose-500 border-2 border-[#181326] flex items-center justify-center text-white text-xs font-bold shadow">
                  !
                </span>
              </div>

              <div className="bg-[#100c18] border border-rose-400/20 rounded-xl p-4 space-y-1.5">
                <p className="text-rose-200 text-sm font-medium leading-relaxed">
                  {error}
                </p>
                <p className="text-slate-400 text-xs leading-relaxed">
                  Check your internet connection so PokéAPI can deal a fresh board of wild Pokémon.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => void startGame()}
                  className="group relative overflow-hidden flex-1 py-3 px-5 rounded-xl font-display font-bold text-sm sm:text-base text-white bg-gradient-to-r from-[#D4742a] via-[#e5893f] to-[#D4742a] hover:from-[#e07d32] hover:via-[#f09750] hover:to-[#e07d32] border-b-4 border-[#8f4710] ring-1 ring-inset ring-white/20 shadow-[0_8px_22px_-6px_rgba(212,116,42,0.65)] hover:-translate-y-0.5 active:translate-y-0.5 active:brightness-95 transition-all flex items-center justify-center gap-2"
                >
                  <PlayIcon size={16} />
                  <span>Try Again</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetGame();
                    soundManager.playMenuMusic();
                    navigate("/", { replace: true, state: { returnedToSetup: true } });
                  }}
                  className="flex-1 py-3 px-5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 hover:border-white/30 text-slate-200 hover:text-white active:scale-[0.98] font-semibold text-sm transition-all flex items-center justify-center gap-2"
                >
                  <ArrowLeftIcon size={16} />
                  <span>Main Menu</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </Background>
    );
  }

  // LOADING STATE
  if (isLoading || gameStatus === "setup") {
    return (
      <Background>
        <div className="min-h-screen flex flex-col items-center justify-center text-white gap-3">
          <div className="w-10 h-10 border-4 border-[#D4742a] border-t-transparent rounded-full animate-spin" />
          <div className="text-xl font-bold animate-pulse">Catching Monsters...</div>
        </div>
      </Background>
    );
  }

  const showFlipRingHint =
    gameStatus === "playing" &&
    flippedCards.length === 1 &&
    flipTimerTotal > 0 &&
    !seenHints.flipRing;

  const showShuffleHint =
    gameStatus === "playing" &&
    shuffleCountdown !== null &&
    !seenHints.shuffle;

  // MAIN GAME UI
  return (
    <Background>
      <div className="h-[100dvh] w-full overflow-hidden flex items-center justify-center p-2 sm:p-4">
        <div className="w-full h-full max-w-7xl flex flex-col items-center justify-center gap-2 sm:gap-3">
          {/* Game Stats */}
          <GameStats />

          {/* One-time Contextual Hints */}
          {showFlipRingHint && (
            <div className="px-3.5 py-1.5 rounded-lg bg-[#120e1e]/90 border border-amber-400/40 text-amber-200 text-xs font-medium flex items-center gap-2.5 shadow-lg">
              <TimerIcon size={14} className="text-amber-300 flex-shrink-0" />
              <span>Pick your 2nd card before the countdown ring runs out!</span>
              <button
                type="button"
                onClick={() => markHintSeen("flipRing")}
                className="text-white/80 hover:text-white underline font-semibold ml-1"
              >
                Got it
              </button>
            </div>
          )}

          {showShuffleHint && (
            <div className="px-3.5 py-1.5 rounded-lg bg-[#120e1e]/90 border border-purple-400/40 text-purple-100 text-xs font-medium flex items-center gap-2 shadow-lg">
              <ShuffleIcon size={14} className="text-amber-300 flex-shrink-0" />
              <span>Matched pairs stay locked — only hidden cards shuffle!</span>
            </div>
          )}

          {/* Game Board */}
          <GameBoard>
            {cards.map((card) => {
              const isActiveFirstCard =
                flippedCards.length === 1 && flippedCards[0] === card.id;
              return (
                <div key={card.id} className="w-full h-full min-h-0">
                  <GameCard
                    card={card}
                    onClick={(id) => {
                      if (flippedCards.length === 1 && flipTimerTotal > 0 && !seenHints.flipRing) {
                        markHintSeen("flipRing");
                      }
                      flipCard(id);
                    }}
                    isDisabled={
                      flippedCards.length >= 2 ||
                      gameStatus !== "playing" ||
                      isShuffling
                    }
                    flipTimerRemaining={isActiveFirstCard ? flipTimerRemaining : 0}
                    flipTimerTotal={isActiveFirstCard ? flipTimerTotal : 0}
                    isShuffling={isShuffling}
                  />
                </div>
              );
            })}
          </GameBoard>
        </div>
      </div>

      {/* Game Result Modal */}
      <GameResultModal />
    </Background>
  );
});
GamePage.displayName = "GamePage";
