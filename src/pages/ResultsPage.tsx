// import { useGameStore } from "../../stores/gameStore";
// import { useNavigate } from "react-router-dom";
// import winIcon from "../../assets/images/2.svg";
// import lostIcon from "../../assets/images/lostIcon2.svg";

// import type { ISavedScore } from "../../types/gameType";
// import { useEffect, useMemo, useRef, useCallback, memo } from "react";
// import { ScoreSection } from "./ScoreSection";

// import { saveScore,clearAllScores  } from "../../utils/storageUtils";


// // MAIN COMPONENT
// export const GameResultModal = memo(() => {
//  // STORE SELECTORS - Only what we need
//   const playerName = useGameStore((state) => state.playerName);
//   const gameStatus = useGameStore((state) => state.gameStatus);
//   const resetGame = useGameStore((state) => state.resetGame);
//   const startGame = useGameStore((state) => state.startGame);
//   const moves = useGameStore((state) => state.moves);
// const matches = useGameStore((state) => state.matches);
//   const timer = useGameStore((state) => state.timer);
//   const timeLimit = useGameStore((state) => state.timeLimit);
//   const difficulty = useGameStore((state) => state.difficulty);

//   const navigate = useNavigate();


// // Prevent duplicate score saves
//   const scoreSavedRef = useRef<boolean>(false);
//   const currentScoreIdRef = useRef(Date.now());

//   // 
 
//   // derived values
//    const hasGameEnded = gameStatus === 'won' || gameStatus === 'lost';
//   const isWin = gameStatus === "won";
//   const timeUsed = timeLimit - timer;
//   const result: "won" | "lost" = isWin ? "won" : "lost";
  
//   useEffect(() => {
//     if (hasGameEnded && !scoreSavedRef.current) {
//       // store object
//       const score: ISavedScore = {
//         id: currentScoreIdRef.current,
//         playerName,
//         difficulty,
//         moves,
//         matches,
//         result,
//         timeUsed,
//         date: new Date().toISOString(),
//       };
//      // Save to localStorage
//       saveScore(score);
//       // Mark as saved
//       scoreSavedRef.current = true;
//     }

//      // Reset when game resets
//   if (gameStatus === 'playing') {
//     scoreSavedRef.current = false;
//   }
//   }, [gameStatus, playerName, difficulty, moves, matches, timer, timeLimit, hasGameEnded]);

 
 
//   // Current score (for ScoreSection)
//   const currentScore = useMemo<ISavedScore>(() => ({
//    id: currentScoreIdRef.current
// ,
//     playerName,
//     difficulty,
//     moves,
//     matches,
//     result,
//     timeUsed,
//     date: new Date().toISOString(),
//   }), [playerName, difficulty, moves, matches, gameStatus, timeUsed,currentScoreIdRef]);

//   // format time display
//    const formatTime = useCallback((seconds: number): string => {
//     const mins = Math.floor(seconds / 60);
//     const secs = seconds % 60;
//     return `${mins}:${secs.toString().padStart(2, '0')}`;
//   }, [])

//   // Resets state but keeps player name
//    const handleRestart = useCallback(async () => {
//     resetGame(); 
//     await startGame(); // Start new game immediately
//   }, [resetGame, startGame]);

//   // Full reset including player name
//   const handleMainMenu =() => {
//     resetGame();
//     navigate('/');
//   };

//   const handleClearScores = () => {
//      clearAllScores(); 
//     // setScores([]);
//   };

//  if (!hasGameEnded) {
//   return null;
// }
// return (
//     <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
//       <div className="bg-gradient-to-br from-[#26192a] to-[#1a0d1f] border-4 border-purple-900/50 rounded-3xl p-6 sm:p-8 md:p-10 max-w-[700px] w-full shadow-2xl animate-in fade-in zoom-in duration-300 ">
        
//         {/* Icon section*/}
//         <div className="text-center mb-6">
//           <div className="mb-4 flex items-center justify-center p-8">
//             {isWin ? (
//               <img src={winIcon} alt="Win" className="h-40 w-56 object-contain" />
//             ) : (
//               <img src={lostIcon} alt="lost" className="h-40 w-50 object-contain" />
//             )}
//           </div>
//           <h2 className={`text-3xl sm:text-4xl font-bold ${isWin ? "text-green-500" : "text-red-500"} drop-shadow-lg`}>
//             {isWin ? "You Won!" : "Time's Up!"}
//           </h2>
//         </div>


//         {/* Stats sectionn: win only */}
//         {isWin && (
//           <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 mb-6 space-y-2">
//             <div className="flex justify-between text-white">
//               <span className="text-white/60">Difficulty:</span>
//               <span className="font-bold capitalize text-[#D4742a]">{difficulty}</span>
//             </div>
//             <div className="flex justify-between text-white">
//               <span className="text-white/60">Moves:</span>
//               <span className="font-bold">{moves}</span>
//             </div>
//             <div className="flex justify-between text-white">
//               <span className="text-white/60">Matches:</span>
//               <span className="font-bold">{matches}</span>
//             </div>
//             <div className="flex justify-between text-white">
//               <span className="text-white/60">Time Used:</span>
//               <span className="font-bold">{formatTime(timeLimit - timer)}</span>
//             </div>
//           </div>
//         )}


//         {/* Lost message */}
//         {!isWin && <p className="text-white/80 text-center mb-6">Better luck next time! Keep practicing to improve your memory.</p>}



//         {/* Recent Scores */}
//            <ScoreSection
//           currentScore={currentScore}
//           difficulty={difficulty}
//           formatTime={formatTime}
//           onClearScores={handleClearScores}
//         />
//         {/* Action Buttons */}
//         <div className="flex flex-col sm:flex-row gap-3">
//           <button
//             onClick={handleRestart}
//             className="flex-1 py-3 px-6 bg-gradient-to-r from-[#D4742a] to-[#c7732a] hover:from-[#D4742a]/80 hover:to-[#c7732a]/80 text-white font-bold rounded-xl transition-all transform hover:scale-105 active:scale-95 shadow-lg"
//           >
//             Play Again
//           </button>
//           <button
//             onClick={handleMainMenu}
//             className="flex-1 py-3 px-6 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl border-2 border-white/30 transition-all"
//           >
//             Main Menu
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// })
// GameResultModal.displayName = 'GameResultModal';

// // import { memo, useMemo } from "react";
// import type { ISavedScore } from "../../types/gameType";
// import { loadScores } from "../../utils/storageUtils";
// import { ScoreItem } from "./ScoreItem";

// interface ScoreSectionProps {
//   currentScore: ISavedScore; // Current game score (to highlight)
//   difficulty: string; // Filter by difficulty
//   formatTime: (seconds: number) => string;
//   onClearScores: () => void;
// }
// export const ScoreSection = memo(({ currentScore, difficulty, formatTime, onClearScores }: ScoreSectionProps) => {
  
//   // load scores from storage
//  const allScores = loadScores(); 
//   // FILTER & SORT: Won scores

//   const wonScores = useMemo(() => {
//     return allScores
//       .filter((score) => score.result === "won" && score.difficulty === difficulty)
//       .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
//       .slice(0, 5); // Show top 5
//   }, [allScores, difficulty]);

//   // FILTER & SORT: Lost scores

//   const lostScores = useMemo(() => {
//     return allScores
//       .filter((score) => score.result === "lost" && score.difficulty === difficulty)
//       .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
//       .slice(0, 5); // Show top 5
//   }, [allScores, difficulty]);

//   //check for scores to show
//   const hasScores = wonScores.length > 0 || lostScores.length > 0;

//   // Early return if no scores
//   if (!hasScores) return null;

//   return (
//     <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 mb-6 max-h-72 overflow-y-auto">
//       {/* Header */}

//       <div className="flex justify-between items-center mb-3">
//         <h3 className="text-white font-bold text-lg">Recent {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} Scores</h3>
//         <button onClick={onClearScores} className="text-red-400 hover:text-red-600 text-sm font-semibold transition-colors">
//           Clear
//         </button>
//       </div>

//       {/* Wins Section */}

//       {wonScores.length > 0 && (
//         <>
//           <h4 className="text-green-400 font-semibold mb-2">Wins</h4>
//           <ul className="space-y-1 mb-3">
//             {wonScores.map((score) => (
//               <ScoreItem
//                 key={score.id}
//                 score={score}
//                 currentScore={currentScore}
//                 formatTime={formatTime}
//                 resultType={score.result} // pass the actual score.result
//               />
//             ))}
//           </ul>
//         </>
//       )}

//       {/* Losses Section */}

//       {lostScores.length > 0 && (
//         <>
//           <h4 className="text-red-400 font-semibold mb-2">Losses</h4>
//           <ul className="space-y-1">
//             {lostScores.map((score) => (
//               <ScoreItem
//                 key={score.id}
//                 score={score}
//                 currentScore={currentScore}
//                 formatTime={formatTime}
//                 resultType={score.result} // pass the actual score.result
//               />
//             ))}
//           </ul>
//         </>
//       )}
//     </div>
//   );
// });

// ScoreSection.displayName = "ScoreSection";