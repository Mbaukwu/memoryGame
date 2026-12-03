import { memo, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  PokemonDetailModal,
  type SelectedPokedexPokemon,
} from "../components/Pokedex/PokemonDetailModal";
import Background from "../components/UI/Background";
import {
  ArrowLeftIcon,
  BookIcon,
  DownloadIcon,
  FlameIcon,
  PokeballIcon,
  SparklesIcon,
  StarIcon,
  TrashIcon,
  TrophyIcon,
  UploadIcon,
} from "../components/UI/Icons";
import { GENERATION_CONFIG } from "../constants/gameConstants";
import { useTrainerStore } from "../stores/trainerStore";
import {
  type IPlayerSummary,
  type ISavedScore,
  type PokemonGeneration,
} from "../types/gameType";
import { markPageBooted } from "../utils/bootState";
import { formatSecondsToClock } from "../utils/gameUtils";
import { soundManager } from "../utils/soundUtils";

type DifficultyFilter = "all" | "easy" | "medium" | "hard";
type ScoreViewTab = "history" | "pokedex";
type PokedexFilter = "all" | "shiny";

export const ScoresPage = memo(() => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    markPageBooted();
    soundManager.playMenuMusic();
  }, []);

  const activePlayerKey = useTrainerStore((state) => state.activePlayerKey);
  const profiles = useTrainerStore((state) => state.profiles);
  const pokemonCatalog = useTrainerStore((state) => state.pokemonCatalog);
  const clearProfileScores = useTrainerStore((state) => state.clearProfileScores);
  const clearAllScores = useTrainerStore((state) => state.clearAllScores);
  const exportBackup = useTrainerStore((state) => state.exportBackup);
  const importBackup = useTrainerStore((state) => state.importBackup);

  const [viewTab, setViewTab] = useState<ScoreViewTab>("history");
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>("all");
  const [pokedexFilter, setPokedexFilter] = useState<PokedexFilter>("all");
  const [selectedPokedexEntry, setSelectedPokedexEntry] =
    useState<SelectedPokedexPokemon | null>(null);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const [selectedPlayerKey, setSelectedPlayerKey] = useState<string>(() => {
    if (activePlayerKey && profiles[activePlayerKey]) {
      return activePlayerKey;
    }
    return "all";
  });

  const playerSummaries = useMemo<IPlayerSummary[]>(() => {
    return Object.values(profiles)
      .filter(
        (p) =>
          p.scores.length > 0 ||
          p.totalWins > 0 ||
          p.totalLosses > 0 ||
          p.pokedex.caughtIds.length > 0
      )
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

  const selectedProfile =
    effectivePlayerKey !== "all" ? profiles[effectivePlayerKey] : undefined;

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

    const totalXp =
      effectivePlayerKey === "all"
        ? Object.values(profiles).reduce((sum, p) => sum + p.xp, 0)
        : profiles[effectivePlayerKey]?.xp ?? 0;

    const streakCurrent = selectedProfile?.dailyStreak?.current ?? 0;
    const streakBest =
      effectivePlayerKey === "all"
        ? Math.max(0, ...Object.values(profiles).map((p) => p.dailyStreak.best))
        : selectedProfile?.dailyStreak?.best ?? 0;

    return {
      total,
      wins,
      losses,
      winRate,
      bestTime,
      fewestMoves,
      totalXp,
      streakCurrent,
      streakBest,
    };
  }, [filteredScores, effectivePlayerKey, profiles, selectedProfile]);

  const pokedexData = useMemo(() => {
    const profileList =
      effectivePlayerKey === "all"
        ? Object.values(profiles)
        : selectedProfile
          ? [selectedProfile]
          : [];

    const caughtSet = new Set<number>();
    const shinySet = new Set<number>();
    for (const p of profileList) {
      p.pokedex.caughtIds.forEach((id) => caughtSet.add(id));
      p.pokedex.shinyIds.forEach((id) => shinySet.add(id));
    }

    const sortedIds = Array.from(caughtSet).sort((a, b) => a - b);
    const visibleIds =
      pokedexFilter === "shiny" ? sortedIds.filter((id) => shinySet.has(id)) : sortedIds;

    return {
      totalCaught: caughtSet.size,
      totalShiny: shinySet.size,
      shinySet,
      visibleIds,
    };
  }, [effectivePlayerKey, profiles, selectedProfile, pokedexFilter]);

  const selectedSummary = playerSummaries.find((p) => p.playerKey === effectivePlayerKey);

  const handleClear = () => {
    if (effectivePlayerKey === "all") {
      clearAllScores();
    } else {
      clearProfileScores(effectivePlayerKey);
    }
  };

  const handleExport = () => {
    const json = exportBackup(effectivePlayerKey);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `memory-monsters-${effectivePlayerKey}-save.json`;
    link.click();
    URL.revokeObjectURL(url);
    setBackupNotice("Save file exported.");
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importBackup(text);
    setBackupNotice(res.message);
    e.target.value = "";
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
                  Per-player stats, Daily streaks, Pokédex &amp; match history
                </p>
              </div>
            </div>

            <nav className="flex items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => navigate("/instructions", { replace: true })}
                className="px-2.5 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 active:scale-95 text-xs sm:text-sm font-medium flex items-center gap-1.5 transition-all"
              >
                <BookIcon size={15} />
                <span>How to Play</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  navigate("/", { replace: true, state: { returnedToSetup: true } })
                }
                className="px-3 py-1.5 rounded-lg bg-[#D4742a]/15 hover:bg-[#D4742a]/25 border border-[#D4742a]/40 hover:border-[#e5893f] text-[#e5893f] hover:text-orange-200 active:scale-95 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-all"
              >
                <ArrowLeftIcon size={15} />
                <span>Play Setup</span>
              </button>
            </nav>
          </div>

          {/* Player Profile Tabs + Export/Import */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedPlayerKey("all")}
                className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-semibold border transition-all active:scale-95 ${
                  effectivePlayerKey === "all"
                    ? "bg-purple-600/35 hover:bg-purple-600/45 border-purple-400 text-white"
                    : "bg-[#100c18] hover:bg-white/5 border-white/10 hover:border-white/30 text-slate-300 hover:text-white"
                }`}
              >
                All Trainers ({allScores.length})
              </button>
              {playerSummaries.map((player) => (
                <button
                  key={player.playerKey}
                  type="button"
                  onClick={() => setSelectedPlayerKey(player.playerKey)}
                  className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-semibold border transition-all active:scale-95 capitalize ${
                    effectivePlayerKey === player.playerKey
                      ? "bg-[#D4742a]/25 hover:bg-[#D4742a]/35 border-[#D4742a] text-white"
                      : "bg-[#100c18] hover:bg-white/5 border-white/10 hover:border-white/30 text-slate-300 hover:text-white"
                  }`}
                >
                  {player.displayName}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="px-3 py-1.5 rounded-md text-xs font-semibold text-slate-200 hover:text-white bg-[#100c18] hover:bg-white/10 border border-white/15 hover:border-white/30 active:scale-95 flex items-center gap-1.5 transition-all"
              >
                <DownloadIcon size={14} />
                <span>Export Save</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-md text-xs font-semibold text-slate-200 hover:text-white bg-[#100c18] hover:bg-white/10 border border-white/15 hover:border-white/30 active:scale-95 flex items-center gap-1.5 transition-all"
              >
                <UploadIcon size={14} />
                <span>Import Save</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportFile}
                className="hidden"
              />
              {filteredScores.length > 0 && viewTab === "history" && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="px-3 py-1.5 rounded-md text-xs font-semibold text-rose-300 hover:text-white bg-rose-500/10 hover:bg-rose-500/25 border border-rose-500/25 hover:border-rose-400/60 active:scale-95 flex items-center gap-1.5 transition-all"
                >
                  <TrashIcon size={14} />
                  <span>
                    {effectivePlayerKey === "all"
                      ? "Clear All"
                      : `Clear ${selectedSummary?.displayName || "Player"}`}
                  </span>
                </button>
              )}
            </div>
          </div>

          {backupNotice && (
            <div className="mb-4 px-3.5 py-2 rounded-lg bg-emerald-500/10 border border-emerald-400/30 text-xs text-emerald-200 flex items-center justify-between">
              <span>{backupNotice}</span>
              <button
                type="button"
                onClick={() => setBackupNotice(null)}
                className="text-emerald-300 hover:text-white font-bold ml-3"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Stats Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 mb-6">
            <div className="bg-[#100c18] border border-white/10 rounded-lg p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Wins / Losses</p>
              <p className="font-display text-xl font-bold tabular-nums mt-0.5">
                <span className="text-emerald-400">{stats.wins}</span>
                <span className="text-slate-500 mx-1">/</span>
                <span className="text-rose-400">{stats.losses}</span>
              </p>
            </div>
            <div className="bg-[#100c18] border border-white/10 rounded-lg p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Win Rate</p>
              <p className="font-display text-xl font-bold text-white tabular-nums mt-0.5">
                {stats.winRate}%
              </p>
            </div>
            <div className="bg-[#100c18] border border-white/10 rounded-lg p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Total XP</p>
              <p className="font-display text-xl font-bold text-emerald-300 tabular-nums mt-0.5">
                {stats.totalXp}
              </p>
            </div>
            <div className="bg-[#100c18] border border-white/10 rounded-lg p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Daily Streak</p>
              <p className="font-display text-xl font-bold text-amber-300 tabular-nums mt-0.5 flex items-center gap-1">
                <FlameIcon size={16} />
                <span>
                  {effectivePlayerKey === "all"
                    ? `${stats.streakBest}d best`
                    : `${stats.streakCurrent}d (${stats.streakBest}d)`}
                </span>
              </p>
            </div>
            <div className="bg-[#100c18] border border-white/10 rounded-lg p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Best Time</p>
              <p className="font-display text-xl font-bold text-[#e5893f] tabular-nums mt-0.5">
                {stats.bestTime !== null ? formatSecondsToClock(stats.bestTime) : "—"}
              </p>
            </div>
            <div className="bg-[#100c18] border border-white/10 rounded-lg p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Fewest Moves</p>
              <p className="font-display text-xl font-bold text-white tabular-nums mt-0.5">
                {stats.fewestMoves !== null ? stats.fewestMoves : "—"}
              </p>
            </div>
          </div>

          {/* Primary View Tabs: Match History vs. Pokédex */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2 p-1 rounded-lg bg-[#100c18] border border-white/10">
              <button
                type="button"
                onClick={() => setViewTab("history")}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-95 ${
                  viewTab === "history"
                    ? "bg-[#D4742a] hover:bg-[#e07d32] text-white"
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <TrophyIcon size={14} />
                <span>Match History</span>
              </button>
              <button
                type="button"
                onClick={() => setViewTab("pokedex")}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-95 ${
                  viewTab === "pokedex"
                    ? "bg-[#D4742a] hover:bg-[#e07d32] text-white"
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <PokeballIcon size={14} />
                <span>
                  Pokédex ({pokedexData.totalCaught} · {pokedexData.totalShiny} Shiny)
                </span>
              </button>
            </div>

            {viewTab === "history" ? (
              <div className="flex flex-wrap gap-2">
                {(["all", "easy", "medium", "hard"] as DifficultyFilter[]).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setDifficultyFilter(tab)}
                    className={`px-3 py-1 rounded-md text-xs font-semibold uppercase tracking-wide border transition-all active:scale-95 ${
                      difficultyFilter === tab
                        ? "bg-white/15 hover:bg-white/20 border-white/40 text-white"
                        : "bg-transparent hover:bg-white/5 border-white/10 hover:border-white/25 text-slate-400 hover:text-white"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setPokedexFilter("all")}
                  className={`px-3 py-1 rounded-md text-xs font-semibold border transition-all active:scale-95 ${
                    pokedexFilter === "all"
                      ? "bg-white/15 hover:bg-white/20 border-white/40 text-white"
                      : "bg-transparent hover:bg-white/5 border-white/10 hover:border-white/25 text-slate-400 hover:text-white"
                  }`}
                >
                  All Caught ({pokedexData.totalCaught})
                </button>
                <button
                  type="button"
                  onClick={() => setPokedexFilter("shiny")}
                  className={`px-3 py-1 rounded-md text-xs font-semibold border flex items-center gap-1 transition-all active:scale-95 ${
                    pokedexFilter === "shiny"
                      ? "bg-amber-500/20 hover:bg-amber-500/30 border-amber-400 text-amber-200"
                      : "bg-transparent hover:bg-amber-500/10 border-white/10 hover:border-amber-400/30 text-slate-400 hover:text-amber-200"
                  }`}
                >
                  <SparklesIcon size={13} />
                  <span>Shiny ({pokedexData.totalShiny})</span>
                </button>
              </div>
            )}
          </div>

          {/* Tab Panel */}
          {viewTab === "history" ? (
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
                              {score.stars && (
                                <span className="flex items-center gap-0.5 text-amber-400">
                                  {Array.from({ length: score.stars }).map((_, idx) => (
                                    <StarIcon key={idx} size={12} filled />
                                  ))}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-400 capitalize">
                              {score.difficulty}
                              {genLabel ? ` · ${genLabel}` : ""}
                              {score.xpEarned ? ` · +${score.xpEarned} XP` : ""}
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
          ) : (
            <div className="bg-[#100c18] border border-white/10 rounded-lg p-4 max-h-[360px] overflow-y-auto">
              {pokedexData.visibleIds.length === 0 ? (
                <div className="text-center py-10 px-4">
                  <p className="text-slate-300 text-sm font-medium">
                    {pokedexFilter === "shiny"
                      ? "No Shiny Pokémon unlocked yet."
                      : "No Pokémon caught yet."}
                  </p>
                  <p className="text-slate-500 text-xs mt-1">
                    {pokedexFilter === "shiny"
                      ? "Win a Daily Challenge to unlock a guaranteed Shiny Pokémon!"
                      : "Win a round to register matched Pokémon into your Pokédex."}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                  {pokedexData.visibleIds.map((id) => {
                    const entry = pokemonCatalog[id];
                    const name = entry?.name || `Pokémon #${id}`;
                    const isShiny = pokedexData.shinySet.has(id);
                    const regularUrl =
                      entry?.sprite ||
                      `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
                    const shinyUrl =
                      entry?.shinySprite ||
                      `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/${id}.png`;
                    const displayUrl = isShiny ? shinyUrl : regularUrl;

                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() =>
                          setSelectedPokedexEntry({
                            id,
                            name,
                            sprite: regularUrl,
                            shinySprite: shinyUrl,
                            isShinyUnlocked: isShiny,
                          })
                        }
                        title={`Inspect #${String(id).padStart(3, "0")} ${name}`}
                        className={`group rounded-lg p-2.5 border text-center relative transition-all hover:-translate-y-0.5 active:scale-[0.97] ${
                          isShiny
                            ? "bg-amber-500/10 hover:bg-amber-500/20 border-amber-400/35 hover:border-amber-300"
                            : "bg-white/[0.03] hover:bg-white/[0.08] border-white/10 hover:border-purple-400/45"
                        }`}
                      >
                        {isShiny && (
                          <span
                            title="Shiny Unlocked"
                            className="absolute top-1.5 right-1.5 flex items-center gap-0.5 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-300"
                          >
                            <SparklesIcon size={10} />
                            <span>Shiny</span>
                          </span>
                        )}
                        <img
                          src={displayUrl}
                          alt={name}
                          onError={(e) => {
                            if (e.currentTarget.src !== regularUrl) {
                              e.currentTarget.src = regularUrl;
                            }
                          }}
                          className="w-16 h-16 mx-auto object-contain group-hover:scale-105 transition-transform"
                        />
                        <p className="text-[10px] text-slate-400 tabular-nums mt-1">
                          #{String(id).padStart(3, "0")}
                        </p>
                        <p className="text-xs text-white font-semibold capitalize truncate">
                          {name}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <PokemonDetailModal
        pokemon={selectedPokedexEntry}
        onClose={() => setSelectedPokedexEntry(null)}
      />
    </Background>
  );
});

ScoresPage.displayName = "ScoresPage";
