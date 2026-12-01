import { memo, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Background from "../components/UI/Background";
import {
  ArrowLeftIcon,
  BookIcon,
  TrashIcon,
  TrophyIcon,
} from "../components/UI/Icons";
import { GENERATION_CONFIG } from "../constants/gameConstants";
import { useTrainerStore } from "../stores/trainerStore";
import {
  type IPlayerSummary,
  type ISavedScore,
  type PokemonGeneration,
} from "../types/gameType";
import { formatSecondsToClock } from "../utils/gameUtils";

type DifficultyFilter = "all" | "easy" | "medium" | "hard";

export const ScoresPage = memo(() => {
  const navigate = useNavigate();

  const activePlayerKey = useTrainerStore((state) => state.activePlayerKey);
  const profiles = useTrainerStore((state) => state.profiles);
  const clearProfileScores = useTrainerStore((state) => state.clearProfileScores);
  const clearAllScores = useTrainerStore((state) => state.clearAllScores);

  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>("all");
  const [selectedPlayerKey, setSelectedPlayerKey] = useState<string>(() => {
    if (activePlayerKey && profiles[activePlayerKey]?.scores?.length) {
      return activePlayerKey;
    }
    return "all";
  });

  const playerSummaries = useMemo<IPlayerSummary[]>(() => {
    return Object.values(profiles)
      .filter((p) => p.scores.length > 0 || p.totalWins > 0 || p.totalLosses > 0)
      .map((profile) => {
        const winsList = profile.scores.filter((s) => s.result === "won");
        const wins = Math.max(profile.totalWins, winsList.length);
        const losses = Math.max(
          profile.totalLosses,
          profile.scores.filter((s) => s.result === "lost").length
        );
        const totalGames = wins + losses;
        const winRate = totalGames > 0 ? Math.round((wins / totalGames) * 100) : 0;
        const bestTime =
          winsList.length > 0 ? Math.min(...winsList.map((s) => s.timeUsed)) : null;
        const fewestMoves =
          winsList.length > 0 ? Math.min(...winsList.map((s) => s.moves)) : null;

        return {
          playerKey: profile.playerKey,
          displayName: profile.displayName,
          wins,
          losses,
          totalGames,
          winRate,
          bestTime,
          fewestMoves,
        };
      })
      .sort((a, b) => b.wins - a.wins || b.totalGames - a.totalGames);
  }, [profiles]);

  const effectivePlayerKey = useMemo(() => {
    if (selectedPlayerKey === "all") return "all";
    const exists = playerSummaries.some((p) => p.playerKey === selectedPlayerKey);
    return exists ? selectedPlayerKey : "all";
  }, [selectedPlayerKey, playerSummaries]);

  const allScores = useMemo<ISavedScore[]>(() => {
    return Object.values(profiles).flatMap((p) => p.scores);
  }, [profiles]);

  const playerScopedScores = useMemo(() => {
    if (effectivePlayerKey === "all") return allScores;
    return profiles[effectivePlayerKey]?.scores ?? [];
  }, [allScores, profiles, effectivePlayerKey]);

  const filteredScores = useMemo(() => {
    return playerScopedScores
      .filter((s) => (difficultyFilter === "all" ? true : s.difficulty === difficultyFilter))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [playerScopedScores, difficultyFilter]);

  const stats = useMemo(() => {
    const winsList = filteredScores.filter((s) => s.result === "won");
    const lossesList = filteredScores.filter((s) => s.result === "lost");
    const total = filteredScores.length;
    const wins = winsList.length;
    const losses = lossesList.length;
    const winRate = total > 0 ? Math.round((wins / total) * 100) : 0;
    const bestTime =
      winsList.length > 0 ? Math.min(...winsList.map((s) => s.timeUsed)) : null;
    const fewestMoves =
      winsList.length > 0 ? Math.min(...winsList.map((s) => s.moves)) : null;

    return { total, wins, losses, winRate, bestTime, fewestMoves };
  }, [filteredScores]);

  const selectedSummary = playerSummaries.find((p) => p.playerKey === effectivePlayerKey);

  const handleClear = () => {
    if (effectivePlayerKey === "all") {
      clearAllScores();
    } else {
      clearProfileScores(effectivePlayerKey);
    }
  };

  return (
    <Background>
      <div className="min-h-[100dvh] w-full flex items-center justify-center p-3 sm:p-6">
        <div className="w-full max-w-5xl bg-[#181326]/75 backdrop-blur-md border border-purple-400/30 rounded-xl p-5 sm:p-8 shadow-[0_14px_45px_rgba(0,0,0,0.55)]">
          {/* Top Navigation Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#D4742a]/15 border border-[#D4742a]/40 flex items-center justify-center text-[#e5893f]">
                <TrophyIcon size={20} />
              </div>
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  Trainer Scoreboard
                </h1>
                <p className="text-xs sm:text-sm text-slate-400">
                  Per-player win/loss records and match history
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate("/instructions")}
                className="px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 text-xs sm:text-sm font-medium flex items-center gap-1.5 transition-colors"
              >
                <BookIcon size={15} />
                <span>How to Play</span>
              </button>
              <button
                type="button"
                onClick={() => navigate("/")}
                className="px-3.5 py-2 rounded-lg bg-[#D4742a] hover:bg-[#df8036] border-b-2 border-[#924a13] text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors"
              >
                <ArrowLeftIcon size={15} />
                <span>Play Setup</span>
              </button>
            </div>
          </div>

          {/* Player Profile Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedPlayerKey("all")}
                className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-semibold border transition-colors ${
                  effectivePlayerKey === "all"
                    ? "bg-purple-600/35 border-purple-400 text-white"
                    : "bg-[#100c18] border-white/10 text-slate-300 hover:border-white/25"
                }`}
              >
                All Trainers ({allScores.length})
              </button>
              {playerSummaries.map((player) => (
                <button
                  key={player.playerKey}
                  type="button"
                  onClick={() => setSelectedPlayerKey(player.playerKey)}
                  className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-semibold border transition-colors capitalize ${
                    effectivePlayerKey === player.playerKey
                      ? "bg-[#D4742a]/25 border-[#D4742a] text-white"
                      : "bg-[#100c18] border-white/10 text-slate-300 hover:border-white/25"
                  }`}
                >
                  {player.displayName} ({player.wins}W - {player.losses}L)
                </button>
              ))}
            </div>

            {filteredScores.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                className="px-3 py-1.5 rounded-md text-xs font-semibold text-rose-300 hover:text-rose-200 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 flex items-center gap-1.5 transition-colors"
              >
                <TrashIcon size={14} />
                <span>
                  {effectivePlayerKey === "all"
                    ? "Clear All Scores"
                    : `Clear ${selectedSummary?.displayName || "Player"}`}
                </span>
              </button>
            )}
          </div>

          {/* Stats Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
            <div className="bg-[#100c18] border border-white/10 rounded-lg p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Wins</p>
              <p className="font-display text-2xl font-bold text-emerald-400 tabular-nums mt-0.5">
                {stats.wins}
              </p>
            </div>
            <div className="bg-[#100c18] border border-white/10 rounded-lg p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Losses</p>
              <p className="font-display text-2xl font-bold text-rose-400 tabular-nums mt-0.5">
                {stats.losses}
              </p>
            </div>
            <div className="bg-[#100c18] border border-white/10 rounded-lg p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Win Rate</p>
              <p className="font-display text-2xl font-bold text-white tabular-nums mt-0.5">
                {stats.winRate}%
              </p>
            </div>
            <div className="bg-[#100c18] border border-white/10 rounded-lg p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Best Time</p>
              <p className="font-display text-2xl font-bold text-[#e5893f] tabular-nums mt-0.5">
                {stats.bestTime !== null ? formatSecondsToClock(stats.bestTime) : "—"}
              </p>
            </div>
            <div className="bg-[#100c18] border border-white/10 rounded-lg p-3.5 col-span-2 sm:col-span-1">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Fewest Moves</p>
              <p className="font-display text-2xl font-bold text-amber-300 tabular-nums mt-0.5">
                {stats.fewestMoves !== null ? stats.fewestMoves : "—"}
              </p>
            </div>
          </div>

          {/* Difficulty Filter Tabs */}
          <div className="flex flex-wrap gap-2 mb-4">
            {(["all", "easy", "medium", "hard"] as DifficultyFilter[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setDifficultyFilter(tab)}
                className={`px-3 py-1 rounded-md text-xs font-semibold uppercase tracking-wide border transition-colors ${
                  difficultyFilter === tab
                    ? "bg-white/15 border-white/40 text-white"
                    : "bg-transparent border-white/10 text-slate-400 hover:text-white"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Match History Table */}
          <div className="bg-[#100c18] border border-white/10 rounded-lg overflow-hidden">
            {filteredScores.length === 0 ? (
              <div className="text-center py-12 px-4">
                <p className="text-slate-300 text-sm font-medium">No games recorded yet.</p>
                <p className="text-slate-500 text-xs mt-1">
                  Finish a round to track your wins, losses, and best times.
                </p>
              </div>
            ) : (
              <div className="max-h-[340px] overflow-y-auto divide-y divide-white/5">
                {filteredScores.map((score) => {
                  const genLabel =
                    score.generation &&
                    GENERATION_CONFIG[score.generation as PokemonGeneration]
                      ? GENERATION_CONFIG[score.generation as PokemonGeneration].label
                      : null;

                  return (
                    <div
                      key={score.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 hover:bg-white/[0.03] transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wide border ${
                            score.result === "won"
                              ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                              : "bg-rose-500/15 text-rose-300 border-rose-500/30"
                          }`}
                        >
                          {score.result === "won" ? "Win" : "Loss"}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-white font-semibold text-sm capitalize truncate">
                              {score.playerName}
                            </span>
                            {score.gameMode === "daily" && (
                              <span className="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-400/30">
                                Daily
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400 capitalize">
                            {score.difficulty}
                            {genLabel ? ` · ${genLabel}` : ""}
                            {score.date
                              ? ` · ${new Date(score.date).toLocaleDateString()}`
                              : ""}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-5 text-xs sm:text-sm tabular-nums">
                        <div className="text-right">
                          <span className="text-slate-400 block text-[10px] uppercase">
                            Moves
                          </span>
                          <span className="text-white font-semibold">{score.moves}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-slate-400 block text-[10px] uppercase">
                            Matches
                          </span>
                          <span className="text-white font-semibold">{score.matches}</span>
                        </div>
                        <div className="text-right min-w-[54px]">
                          <span className="text-slate-400 block text-[10px] uppercase">
                            Time
                          </span>
                          <span className="text-[#e5893f] font-bold">
                            {formatSecondsToClock(score.timeUsed)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </Background>
  );
});

ScoresPage.displayName = "ScoresPage";
