import { useEffect } from "react";
import { useGameStore } from "../../stores/gameStore";
import { AlertIcon, PauseIcon, PlayIcon } from "../UI/Icons";

type GameBoardProps = {
  children: React.ReactNode;
};

export const GameBoard = ({ children }: GameBoardProps) => {
  const gameStatus = useGameStore((state) => state.gameStatus);
  const difficulty = useGameStore((state) => state.difficulty);
  const decrementTimer = useGameStore((state) => state.decrementTimer);
  const resumeGame = useGameStore((state) => state.resumeGame);
  const shuffleCountdown = useGameStore((state) => state.shuffleCountdown);

  useEffect(() => {
    if (gameStatus !== "playing") return;

    const interval = setInterval(() => {
      decrementTimer();
    }, 1000);
    return () => clearInterval(interval);
  }, [gameStatus, decrementTimer]);

  const gridClass =
    difficulty === "easy"
      ? "grid-cols-4 md:grid-cols-6 grid-rows-6 md:grid-rows-4"
      : difficulty === "medium"
        ? "grid-cols-4 md:grid-cols-8 grid-rows-8 md:grid-rows-4"
        : "grid-cols-5 md:grid-cols-8 grid-rows-8 md:grid-rows-5";

  return (
    <div className="relative flex-1 w-full flex items-center justify-center min-h-0 px-1 sm:px-4 lg:px-8">
      {/* Mid-Game Shuffle Warning Pill (Feature 1) */}
      {shuffleCountdown !== null && gameStatus === "playing" && (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 z-30 px-4 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-display font-bold text-xs sm:text-sm tracking-wide shadow-lg animate-pulse flex items-center gap-2 pointer-events-none">
          <AlertIcon size={16} />
          <span>SHUFFLE IN {shuffleCountdown}...</span>
        </div>
      )}

      {/* Spacious Card Grid with larger gaps on big screens */}
      <div
        className={`grid w-full h-full gap-2 sm:gap-3 lg:gap-5 xl:gap-6 ${gridClass}`}
        style={{
          maxWidth: "90vw",
          maxHeight: "80vh",
        }}
      >
        {children}
      </div>

      {/* Pause Frosted Overlay */}
      {gameStatus === "paused" && (
        <div className="absolute inset-0 z-40 rounded-xl bg-[#140f1d]/90 backdrop-blur-xl border border-purple-500/35 flex flex-col items-center justify-center p-6 text-center shadow-2xl">
          <div className="w-14 h-14 rounded-xl bg-purple-500/15 border border-purple-400/35 flex items-center justify-center text-purple-200 mb-4">
            <PauseIcon size={28} />
          </div>
          <h2 className="font-display text-3xl font-bold text-white mb-2">Game Paused</h2>
          <p className="text-slate-400 text-sm mb-6 max-w-xs">
            Cards are hidden while paused so your memory stays fair.
          </p>
          <button
            type="button"
            onClick={resumeGame}
            className="px-7 py-3 rounded-lg bg-[#D4742a] hover:bg-[#df8036] border-b-4 border-[#8f4710] text-white font-display font-bold shadow-lg transition-all flex items-center gap-2"
          >
            <PlayIcon size={18} />
            <span>Resume Game</span>
          </button>
        </div>
      )}
    </div>
  );
};
