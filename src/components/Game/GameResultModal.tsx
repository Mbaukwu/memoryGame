import { useGameStore } from '../../stores/gameStore';
import { useNavigate } from 'react-router-dom';
import winIcon from "../../assets/images/2.svg";
import lostIcon from "../../assets/images/lostIcon2.svg";
import { saveScore, loadScores } from '../../utils/storageUtils';
import type { SavedScore } from "../../types/gameType";
import { useEffect, useState } from 'react';
import { ScoreSection } from './ScoreSection';




export const GameResultModal = () => {
  const playerName = useGameStore((state) => state.playerName);
  const gameStatus = useGameStore((state) => state.gameStatus);
  const resetGame = useGameStore((state) => state.resetGame);
   const startGame = useGameStore((state) => state.startGame);
  const moves = useGameStore((state) => state.moves);
  
  const matches = useGameStore((state) => state.matches);
  const timer = useGameStore((state) => state.timer);
  const timeLimit = useGameStore((state) => state.timeLimit);
  const difficulty = useGameStore((state) => state.difficulty);


  const navigate = useNavigate();

// EFFECT: Save Score to localStorage on Win
  const [scores, setScores] = useState<SavedScore[]>([]); // store loaded scores
  const [lastScore, setLastScore] = useState<SavedScore | null>(null);
useEffect(() => {
  if (gameStatus === 'won' || gameStatus === 'lost') {
    const score: SavedScore = {
      playerName,
      difficulty,
      moves,
      matches,
      result: gameStatus,
      timeUsed: timeLimit - timer,
      date: new Date().toISOString(),
    };
    saveScore(score);

    const allScores = loadScores();
    setScores(allScores.reverse());
    // current score
       setLastScore(score);
  }
}, [gameStatus, playerName, difficulty, moves, matches, timer, timeLimit]);

// 
  if (gameStatus !== 'won' && gameStatus !== 'lost') return null;

  const isWin = gameStatus === 'won';

  // format time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

// Resets game but keeps player name
   const handleRestart = async () => {
    resetGame(); 
    await startGame(); // Start new game immediately
  };


 const handleMainMenu = () => {
    resetGame();
    navigate('/');
  } 
 const handleClearScores = () => {
    localStorage.removeItem("memory_scores");
    setScores([]);
  };
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-[#26192a] to-[#1a0d1f] border-4 border-purple-900/50 rounded-3xl p-6 sm:p-8 md:p-10 max-w-[600px] w-full shadow-2xl animate-in fade-in zoom-in duration-300">
        
        {/* Icon section*/}
     <div className="text-center mb-6">
  <div className="mb-4 flex items-center justify-center p-8">
    {isWin ? (
      <img
        src={winIcon}
        alt="Win"
        className="h-40 w-56 object-contain"  
      />
    ) : (
      <img
        src={lostIcon}
        alt="lost"
        className="h-40 w-50 object-contain"
      />
    )}</div>
          <h2 className={`text-3xl sm:text-4xl font-bold ${isWin ? 'text-green-500' : 'text-red-500'} drop-shadow-lg`}>
            {isWin ? 'You Won!' : 'Time\'s Up!'}
          </h2>
        </div>

        {/* Stats sectionn: win only */}
        {isWin && (
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 mb-6 space-y-2">
            <div className="flex justify-between text-white">
              <span className="text-white/60">Difficulty:</span>
              <span className="font-bold capitalize text-[#D4742a]">{difficulty}</span>
            </div>
            <div className="flex justify-between text-white">
              <span className="text-white/60">Moves:</span>
              <span className="font-bold">{moves}</span>
            </div>
            <div className="flex justify-between text-white">
            <span className="text-white/60">Matches:</span>
            <span className="font-bold">{matches}</span>
          </div>
            <div className="flex justify-between text-white">
              <span className="text-white/60">Time Used:</span>
              <span className="font-bold">{formatTime(timeLimit - timer)}</span>
            </div>
          </div>
        )}

        {/* Lost message */}
        {!isWin && (
          <p className="text-white/80 text-center mb-6">
            Better luck next time! Keep practicing to improve your memory.
          </p>
        )}
   {/* Recent Scores */}
<ScoreSection
          scores={scores}
  playerName={playerName}
  difficulty={difficulty}
 lastScore={lastScore}
  onClearScores={handleClearScores}
  formatTime={formatTime}
        />
        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleRestart}
            className="flex-1 py-3 px-6 bg-gradient-to-r from-[#D4742a] to-[#c7732a] hover:from-[#D4742a]/80 hover:to-[#c7732a]/80 text-white font-bold rounded-xl transition-all transform hover:scale-105 active:scale-95 shadow-lg"
          >
            Play Again
          </button>
          <button
            onClick={handleMainMenu}
            className="flex-1 py-3 px-6 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl border-2 border-white/30 transition-all"
          >
            Main Menu
          </button>
      



        </div>
      </div>
    </div>
  );
};