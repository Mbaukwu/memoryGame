
import { useNavigate } from 'react-router-dom';
import { memo, useCallback } from 'react';
import { DIFFICULTY_SETTINGS } from '../../constants/gameConstants';
import { useGameStore } from '../../stores/gameStore';
import { PlayerIconSvg } from '../UI/PlayerIconSvg';

export const GameStats = memo(() => {
  // store selectors
  const navigate = useNavigate();
  const timer = useGameStore((state) => state.timer);
  const moves = useGameStore((state) => state.moves);
  const matches = useGameStore((state) => state.matches);
  const difficulty = useGameStore((state) => state.difficulty);
  const timeLimit = useGameStore((state) => state.timeLimit);
  const resetGame = useGameStore((state) => state.resetGame);
  const playerName = useGameStore((state) => state.playerName);
  
  const { pairs } = DIFFICULTY_SETTINGS[difficulty];

  // Format time function
  const formatTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`
  },[])

  // Timer color logic
  const timerColor = useCallback(() => {
    return timer / timeLimit > 0.5
      ? 'text-green-400'
      : timer / timeLimit > 0.25
      ? 'text-yellow-400'
      : 'text-red-500';
  }, [timer, timeLimit])();

  // quit game
 const handleQuit = useCallback(() => {
    resetGame();
    navigate('/');
  }, [resetGame, navigate]);


  return (
    <div className="w-full max-w-6xl bg-white/10 backdrop-blur-md rounded-2xl border-4 border-purple-800/30 p-3 sm:p-4 md:p-6 shadow-xl flex-shrink-0 font-semibold">
      
      {/* Desktop Layout: Single Row */}
      <div className="hidden md:flex justify-between items-center gap-4">
        
        {/* Player Name  */}
        <div className="text-left min-w-[120px]">
          
          <p className="text-purple-200/60 text-sm  flex gap-1 items-center"><PlayerIconSvg />Player</p>
          <p className="text-[#D4742a] font-bold text-lg capitalize truncate ml-4  bg-[#0e0d0d00]" >
            {playerName}
          </p>
        </div>

        {/* Timer */}
        <div className="flex items-center gap-2 flex-1 justify-center">
          <div className="mt-2">
           
          </div>
          <div className="text-center">
            <p className="text-xs text-purple-200/60 ">Time Left</p>
            <p className={`text-3xl font-bold ${timerColor} drop-shadow-lg`}>
              {formatTime(timer)}
            </p>
          </div>
        </div>

        {/* Stats  */}
        <div className="flex gap-6 ">
          <div className="text-center text-purple-200/60 ">
            <p className="text-xs ">Moves</p>
            <p className="t font-bold text-xl">{moves}</p>
          </div>
          <div className="text-center text-purple-200/60 ">
            <p className=" text-xs">Matches</p>
            <p className=" font-bold text-xl">
              {matches}/{pairs}
            </p>
          </div>
          <div className="text-center">
            <p className="text-purple-200/60 text-xs">Difficulty</p>
            <p className="text-[#D4742a] font-bold text-lg capitalize">
              {difficulty}
            </p>
          </div>
        </div>

        {/* Quit Button */}
        <button
          onClick={handleQuit}
          className="px-4 py-2 bg-red-500/20 hover:bg-red-500/50 text-white/80 rounded-lg border-2 border-red-400/50 transition-all font-bold text-sm whitespace-nowrap"
        >
          Quit
        </button>
      </div>

      {/* Mobile & Tablet Layout: Stacked */}
      <div className="md:hidden space-y-3">
        
        {/* Row 1: Player & Timer */}
        <div className="flex justify-between items-center">
          <div>
            <p className="text-white/60 text-xs">Player</p>
            <p className="text-[#D4742a] font-bold text-base capitalize">
              {playerName}
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <div>
              <p className="text-white/60 text-xs">Time</p>
              <p className={`text-xl font-bold ${timerColor}`}>
                {formatTime(timer)}
              </p>
            </div>
          </div>
        </div>

        {/* Row 2: Stats */}
        <div className="flex justify-between items-center">
          <div className="text-center">
            <p className="text-white/60 text-xs">Moves</p>
            <p className="text-white font-bold text-lg">{moves}</p>
          </div>
          <div className="text-center">
            <p className="text-white/60 text-xs">Matches</p>
            <p className="text-white font-bold text-lg">
              {matches}/{pairs}
            </p>
          </div>
          <div className="text-center">
            <p className="text-white/60 text-xs">Level</p>
            <p className="text-[#D4742a] font-bold text-base capitalize">
              {difficulty}
            </p>
          </div>
          <button
            onClick={handleQuit}
            className="px-3 py-1.5 bg-red-500/30 hover:bg-red-500/50 text-white rounded-lg border-2 border-red-400/50 transition-all font-bold text-xs"
          >
            Quit
          </button>
        </div>
      </div>
    </div>
  );
})