import type { SavedScore } from "../../types/gameType";

type ScoreSectionProps = {
  scores: SavedScore[];
  playerName: string;
  difficulty: string;
  lastScore: SavedScore | null; // Use the actual last score for highlighting
  onClearScores: () => void;
  formatTime: (seconds: number) => string;
};

export const ScoreSection = ({
  scores,

  lastScore,
  onClearScores,
  formatTime,
}: ScoreSectionProps) => {
  if (!scores.length) return null;

  // Renders a list of scores for a given result
  const renderList = (result: "won" | "lost") =>
    scores
      .filter((score) => score.result === result)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()) // most recent first
      .map((score, index) => {
        const isCurrent = lastScore && score.date === lastScore.date; // highlight only the last score

        // Highlight background based on result
        const currentBgColor = result === "won" ? "bg-green-600/50 border-green-400" : "bg-red-600/40 border-red-400";

        return (
          <li
            key={index}
            className={`flex justify-between items-center py-2 px-3 rounded-md transition-colors ${
              isCurrent ? `${currentBgColor} border shadow-md` : "hover:bg-white/10"
            }`}
          >
            <div className="flex flex-col">
              <span className={`font-semibold ${isCurrent ? "text-white" : "text-slate-200"}`}>
                {score.playerName} {isCurrent ? "(Current)" : ""}
              </span>
              <span className="text-xs text-slate-400 capitalize">{score.difficulty}</span>
            </div>
            <div className="text-right text-sm text-slate-300/80">
              <div>
                {score.moves} moves | {score.matches} matches
              </div>
              <div>Time: {formatTime(score.timeUsed)}</div>
            </div>
          </li>
        );
      });

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 mb-6 max-h-72 overflow-y-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-white font-bold text-lg">Recent Scores</h3>
        <button onClick={onClearScores} className="text-red-400 hover:text-red-600 text-sm font-semibold transition-colors">
          Clear
        </button>
      </div>

      {/* Wins Section */}
      {scores.find((score) => score.result === "won") && (
        <>
          <h4 className="text-green-400 font-semibold mb-2">Wins</h4>
          <ul className="space-y-1 mb-3">{renderList("won")}</ul>
        </>
      )}

      {/* Losses Section */}
      {scores.find((score) => score.result === "lost") && (
        <>
          <h4 className="text-red-400 font-semibold mb-2">Losses</h4>
          <ul className="space-y-1">{renderList("lost")}</ul>
        </>
      )}
    </div>
  );
};
