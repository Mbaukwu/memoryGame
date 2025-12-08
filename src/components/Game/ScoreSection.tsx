

import { memo, useMemo, useState } from "react";
import type { ISavedScore } from "../../types/gameType";
import { loadScores } from "../../utils/storageUtils";
import { ScoreItem } from "./ScoreItem";

interface ScoreSectionProps {
  currentScore: ISavedScore;
  difficulty: string;
  formatTime: (seconds: number) => string;
  onClearScores: () => void;
}

export const ScoreSection = memo(({ 
  currentScore, 
  difficulty, 
  formatTime, 
  onClearScores 
}: ScoreSectionProps) => {
  // ✅ FIX: Add state to force refresh
  const [refreshKey, setRefreshKey] = useState(0);

  // Load scores (will update when refreshKey changes)
  const allScores = useMemo(() => {
    return loadScores();
  }, [refreshKey]); // Re-run when refreshKey changes

  // Filter & sort: Won scores
  const wonScores = useMemo(() => {
    return allScores
      .filter((score) => score.result === "won" && score.difficulty === difficulty)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [allScores, difficulty]);

  // Filter & sort: Lost scores
  const lostScores = useMemo(() => {
    return allScores
      .filter((score) => score.result === "lost" && score.difficulty === difficulty)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [allScores, difficulty]);

  // Check for scores to show
  const hasScores = wonScores.length > 0 || lostScores.length > 0;

  // Clear handler triggers refresh
  const handleClear = () => {
    onClearScores(); // Call parent's clear function
    setRefreshKey(prev => prev + 1); // Force reload of scores
  };

  if (!hasScores) return null;

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 mb-6 max-h-72 overflow-y-auto">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-white font-bold text-lg">
          Recent {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} Scores
        </h3>
        <button
          onClick={handleClear}
          className="text-red-400 hover:text-red-600 text-sm font-semibold transition-colors"
        >
          Clear
        </button>
      </div>

      {wonScores.length > 0 && (
        <>
          <h4 className="text-green-400 font-semibold mb-2">Wins</h4>
          <ul className="space-y-1 mb-3">
            {wonScores.map((score) => (
              <ScoreItem
                key={score.id}
                score={score}
                currentScore={currentScore}
                formatTime={formatTime}
                resultType={score.result}
              />
            ))}
          </ul>
        </>
      )}

      {lostScores.length > 0 && (
        <>
          <h4 className="text-red-400 font-semibold mb-2">Losses</h4>
          <ul className="space-y-1">
            {lostScores.map((score) => (
              <ScoreItem
                key={score.id}
                score={score}
                currentScore={currentScore}
                formatTime={formatTime}
                resultType={score.result}
              />
            ))}
          </ul>
        </>
      )}
    </div>
  );
});

ScoreSection.displayName = "ScoreSection";