
import { useCallback, useEffect, memo } from 'react';
import { useGameStore } from '../stores/gameStore';
import { GameCard } from '../components/Game/GameCard';
import { GameBoard } from '../components/Game/GameBoard';
import { GameStats } from '../components/Game/GameStats';
import { GameResultModal } from '../components/Game/GameResultModal';
import Background from '../components/UI/Background';

export const GamePage = memo(() => {
  const startGame = useGameStore((state) => state.startGame);
  const cards = useGameStore((state) => state.cards);
  const flipCard = useGameStore((state) => state.flipCard);
  const flippedCards = useGameStore((state) => state.flippedCards);
  const isLoading = useGameStore((state) => state.isLoading);
  const gameStatus = useGameStore((state) => state.gameStatus);


   // Prevents recreation on every render
  const memoizedStartGame = useCallback(() => {
    startGame();
    
  }, [startGame]);

   //  Initialize game on mount
  useEffect(() => {
    memoizedStartGame();
  }, [memoizedStartGame]);

    // LOADING STATE
  if (isLoading || gameStatus === 'setup') {
    return (
      <Background>
        <div className="min-h-screen flex items-center justify-center text-white">
          <div className="text-2xl font-bold animate-pulse">Loading...</div>
        </div>
      </Background>
    );
  }
  // MAIN GAME UI
  return (
    <Background>
      <div className="h-screen w-screen overflow-hidden flex items-center justify-center p-2 sm:p-4">
        <div className="w-full h-full max-w-7xl flex flex-col items-center justify-center gap-3 sm:gap-4">
          
          {/* Game Stats */}
          <GameStats />

          {/* Game Board */}
          <GameBoard>
            {cards.map(card => (
              <div key={card.id} className="w-full h-full">
                <GameCard
                  card={card}
                  onClick={flipCard}
                  isDisabled={flippedCards.length >= 2 || gameStatus !== 'playing'}
                />
              </div>
            ))}
          </GameBoard>

        </div>
      </div>

      {/* Game Result Modal */}
      <GameResultModal />
    </Background>
  );
  
}
)
