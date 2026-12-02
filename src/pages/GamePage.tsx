import { memo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { GameBoard } from "../components/Game/GameBoard";
import { GameCard } from "../components/Game/GameCard";
import { GameResultModal } from "../components/Game/GameResultModal";
import { GameStats } from "../components/Game/GameStats";
import Background from "../components/UI/Background";
import { AlertIcon, ShuffleIcon, TimerIcon } from "../components/UI/Icons";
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
        <div className="min-h-screen flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-[#161221]/95 border border-rose-500/40 rounded-xl p-6 text-center text-white shadow-2xl">
            <div className="w-12 h-12 rounded-lg bg-rose-500/15 border border-rose-400/30 flex items-center justify-center text-rose-400 mx-auto mb-3">
              <AlertIcon size={24} />
            </div>
            <h2 className="font-display text-xl font-bold mb-2">Could Not Catch Pokémon</h2>
            <p className="text-slate-400 text-sm mb-5">{error}</p>
            <div className="flex gap-3 justify-center">
              <button
                type="button"
                onClick={() => void startGame()}
                className="px-5 py-2.5 rounded-lg bg-[#D4742a] hover:bg-[#e5893f] hover:-translate-y-0.5 active:translate-y-0.5 border-b-2 border-[#8f4710] font-semibold text-sm transition-all"
              >
                Try Again
              </button>
              <button
                type="button"
                onClick={() => {
                  resetGame();
                  soundManager.playMenuMusic();
                  navigate("/", { replace: true, state: { returnedToSetup: true } });
                }}
                className="px-5 py-2.5 rounded-lg bg-white/5 hover:bg-white/15 hover:border-white/30 active:scale-95 border border-white/15 font-semibold text-sm transition-all"
              >
                Main Menu
              </button>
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
