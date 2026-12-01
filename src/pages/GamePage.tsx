import { memo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { GameBoard } from "../components/Game/GameBoard";
import { GameCard } from "../components/Game/GameCard";
import { GameResultModal } from "../components/Game/GameResultModal";
import { GameStats } from "../components/Game/GameStats";
import Background from "../components/UI/Background";
import { AlertIcon } from "../components/UI/Icons";
import { useGameStore } from "../stores/gameStore";
import { useTrainerStore } from "../stores/trainerStore";

export const GamePage = memo(() => {
  const navigate = useNavigate();

  const hasHydrated = useTrainerStore((state) => state.hasHydrated);
  const activePlayerKey = useTrainerStore((state) => state.activePlayerKey);
  const profiles = useTrainerStore((state) => state.profiles);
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
                className="px-5 py-2.5 rounded-lg bg-[#D4742a] hover:bg-[#df8036] border-b-2 border-[#8f4710] font-semibold text-sm"
              >
                Try Again
              </button>
              <button
                type="button"
                onClick={() => {
                  resetGame();
                  navigate("/");
                }}
                className="px-5 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 font-semibold text-sm"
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

  // MAIN GAME UI
  return (
    <Background>
      <div className="h-[100dvh] w-full overflow-hidden flex items-center justify-center p-2 sm:p-4">
        <div className="w-full h-full max-w-7xl flex flex-col items-center justify-center gap-2 sm:gap-3">
          {/* Game Stats */}
          <GameStats />

          {/* Game Board */}
          <GameBoard>
            {cards.map((card) => {
              const isActiveFirstCard =
                flippedCards.length === 1 && flippedCards[0] === card.id;
              return (
                <div key={card.id} className="w-full h-full min-h-0">
                  <GameCard
                    card={card}
                    onClick={flipCard}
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
