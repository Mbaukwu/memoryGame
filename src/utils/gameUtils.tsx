import { type IDailyChallengeRecord } from "../types/gameType";

export {
  areCardsMatching,
  calculateWinRewards,
  computeNextDailyStreak,
  createGameCards,
  createSeededRng,
  hashStringToSeed,
  normalizePlayerKey,
  parseDateKeyToUtcDays,
  pickDailyShinyUnlock,
  shuffleCards,
  shuffleUnmatchedOnly,
} from "./gameLogic";

// Local calendar YYYY-MM-DD key
export function getTodayDateKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatSecondsToClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function formatDailyShareText(
  record: IDailyChallengeRecord,
  streakCount?: number
): string {
  const [year, month, day] = record.dateKey.split("-").map(Number);
  const dateObj = new Date(year, (month || 1) - 1, day || 1);
  const formattedDate = dateObj.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const url = typeof window !== "undefined" ? window.location.origin : "";
  const statusLine =
    record.result === "won"
      ? `⭐ Won in ${record.moves} moves | ${formatSecondsToClock(record.timeLeft)} left`
      : `⏱️ Time's up after ${record.moves} moves`;

  const lines = [`🧠 Memory Monsters Daily — ${formattedDate}`, statusLine];
  if (streakCount && streakCount > 1) {
    lines.push(`🔥 ${streakCount}-Day Win Streak`);
  }
  lines.push(`🏆 Can you beat my score? ${url}`);

  return lines.join("\n");
}
