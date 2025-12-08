
import { memo } from "react";
import type { ISavedScore } from "../../types/gameType";

interface ScoreItemProps {
  score: ISavedScore;
  currentScore: ISavedScore;
    formatTime: (seconds: number) => string;
    resultType: "won" | "lost";
}

export const ScoreItem = memo(({ score, currentScore, formatTime,resultType }: ScoreItemProps) => {
  // Highlight only if this score is the current one
  
const isCurrent = score.id === currentScore.id;

  // Highlight color based on the result of this score
  const currentBgColor = resultType === "won"
    ? "bg-green-600/50 border-green-400"
    : "bg-red-600/40 border-red-400";

  return (
    <li
      className={`
        flex justify-between items-center py-2 px-3 rounded-md transition-colors
        ${isCurrent ? `${currentBgColor} border shadow-md` : "hover:bg-white/10"}
      `}
    >
      {/* Left: Player name & difficulty */}
      <div className="flex flex-col">
        <span className={`font-semibold ${isCurrent ? "text-white" : "text-slate-200"}`}>
          {score.playerName} {isCurrent && "(Current)"}
        </span>
        <span className="text-xs text-slate-400 capitalize">{score.difficulty}</span>
      </div>

      {/* Right: Stats */}
      <div className="text-right text-sm text-slate-300/80">
        <div>{score.moves} moves | {score.matches} matches</div>
        <div>Time: {formatTime(score.timeUsed)}</div>
      </div>
    </li>
  );
});

ScoreItem.displayName = "ScoreItem";
