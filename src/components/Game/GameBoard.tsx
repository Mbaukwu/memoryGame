
import { useEffect, useMemo } from "react";
import { useGameStore } from "../../stores/gameStore";
import { DIFFICULTY_SETTINGS } from "../../constants/gameConstants";

type GameBoardProps = {
  children: React.ReactNode
}

export const GameBoard = ({ children }: GameBoardProps) => {
  // store selectors
  const gameStatus = useGameStore((state) => state.gameStatus);
const cards = useGameStore((state) => state.cards);
const difficulty = useGameStore((state) => state.difficulty);
const decrementTimer = useGameStore((state) => state.decrementTimer);

  useEffect(() => {
    if (gameStatus !== "playing") return;
    
    const interval = setInterval(() => {
      decrementTimer();
    }, 1000);
    return () => clearInterval(interval);
  }, [gameStatus, decrementTimer]);

   const gridConfig = useMemo(() => {
    const cols = DIFFICULTY_SETTINGS[difficulty].cols;
    const totalCards = cards.length;
    const rows = Math.ceil(totalCards / cols);
    
    return {
      cols,
      rows,
      gap: window.innerWidth >= 1024 ? '0.75rem' : '0.5rem'
    };
   }, [difficulty, cards.length]);
  
  return (
    <div className="flex-1 w-full flex items-center justify-center min-h-0">
      <div
        className="grid w-full h-full"
        style={{
          gridTemplateColumns: `repeat(${gridConfig.cols}, 1fr)`,
          gridTemplateRows: `repeat(${gridConfig.rows}, 1fr)`,
          gap: `${gridConfig.gap}`,
          maxWidth: '90vw',
          maxHeight: '80vh',
          aspectRatio: `${gridConfig.cols} / ${gridConfig.rows}`
        }}
      >
        {children}
      </div>
    </div>
  );
};