import assert from "node:assert/strict";
import test from "node:test";
import { type ICard } from "../src/types/gameType.ts";
import {
  areCardsMatching,
  calculateCaughtPokemonCount,
  calculateWinRewards,
  computeNextDailyStreak,
  createGameCards,
  createSeededRng,
  getDailyAttemptSummary,
  normalizePlayerKey,
  parseDateKeyToUtcDays,
  pickCaughtPokemonRewards,
  pickDailyShinyUnlock,
  shuffleCards,
  shuffleUnmatchedOnly,
} from "../src/utils/gameLogic.ts";
import {
  LEGACY_STORAGE_KEYS,
  migrateLegacyStorage,
  parseTrainerBackup,
} from "../src/utils/storageMigration.ts";

function makeCard(id: string, pokemonId: number, overrides: Partial<ICard> = {}): ICard {
  return {
    id,
    pokemonId,
    pokemon: { id: pokemonId, name: `mon-${pokemonId}`, sprite: `s/${pokemonId}.png` },
    isFlipped: false,
    isMatched: false,
    ...overrides,
  };
}

test("createSeededRng produces deterministic sequences for identical seeds", () => {
  const rngA = createSeededRng("memory-monsters-2026-12-01");
  const rngB = createSeededRng("memory-monsters-2026-12-01");
  const rngOther = createSeededRng("memory-monsters-2026-12-02");

  const seqA = Array.from({ length: 10 }, () => rngA());
  const seqB = Array.from({ length: 10 }, () => rngB());
  const seqOther = Array.from({ length: 10 }, () => rngOther());

  assert.deepEqual(seqA, seqB);
  assert.notDeepEqual(seqA, seqOther);
});

test("shuffleCards with seeded rng yields deterministic board order", () => {
  const cards = createGameCards([
    { id: 1, name: "bulbasaur", sprite: "1.png" },
    { id: 4, name: "charmander", sprite: "4.png" },
    { id: 7, name: "squirtle", sprite: "7.png" },
  ]);

  const first = shuffleCards(cards, createSeededRng("2026-12-01")).map((c) => c.id);
  const second = shuffleCards(cards, createSeededRng("2026-12-01")).map((c) => c.id);

  assert.deepEqual(first, second);
});

test("areCardsMatching rejects same card id and matches distinct pair ids", () => {
  const a = makeCard("25-a", 25);
  const b = makeCard("25-b", 25);
  const c = makeCard("1-a", 1);

  assert.equal(areCardsMatching(a, a), false);
  assert.equal(areCardsMatching(a, c), false);
  assert.equal(areCardsMatching(a, b), true);
});

test("shuffleUnmatchedOnly keeps matched cards locked at their indices and resets open unmatched cards", () => {
  const board: ICard[] = [
    makeCard("1-a", 1, { isMatched: true, isFlipped: true }),
    makeCard("2-a", 2, { isFlipped: true, isMismatched: true }),
    makeCard("1-b", 1, { isMatched: true, isFlipped: true }),
    makeCard("3-a", 3),
    makeCard("2-b", 2),
    makeCard("3-b", 3),
  ];

  const next = shuffleUnmatchedOnly(board, createSeededRng("shuffle-test"));

  assert.equal(next[0].id, "1-a");
  assert.equal(next[2].id, "1-b");
  assert.equal(next[0].isMatched, true);
  assert.equal(next[2].isMatched, true);

  for (const idx of [1, 3, 4, 5]) {
    assert.equal(next[idx].isMatched, false);
    assert.equal(next[idx].isFlipped, false);
    assert.equal(next[idx].isMismatched, false);
  }
});

test("computeNextDailyStreak handles first win, consecutive day, same day, month rollover, and skipped day", () => {
  const day1 = computeNextDailyStreak(
    { current: 0, best: 0, lastWinDate: null },
    "2026-11-30"
  );
  assert.deepEqual(day1, { current: 1, best: 1, lastWinDate: "2026-11-30" });

  // Consecutive across month boundary
  const day2 = computeNextDailyStreak(day1, "2026-12-01");
  assert.deepEqual(day2, { current: 2, best: 2, lastWinDate: "2026-12-01" });

  // Same calendar day should not double increment
  const sameDay = computeNextDailyStreak(day2, "2026-12-01");
  assert.deepEqual(sameDay, day2);

  // Skipped a day resets current streak to 1 while preserving best
  const skipped = computeNextDailyStreak(day2, "2026-12-03");
  assert.deepEqual(skipped, { current: 1, best: 2, lastWinDate: "2026-12-03" });

  assert.equal(
    parseDateKeyToUtcDays("2027-01-01")! - parseDateKeyToUtcDays("2026-12-31")!,
    1
  );
});

test("calculateWinRewards awards 1-3 stars and 2x XP for daily mode", () => {
  const fastClassic = calculateWinRewards({
    difficulty: "medium",
    gameMode: "classic",
    timeRemaining: 120,
    timeLimit: 180,
    moves: 18,
    pairs: 16,
  });
  assert.equal(fastClassic.stars, 3);
  assert.ok(fastClassic.xpEarned > 160);

  const dailyEquivalent = calculateWinRewards({
    difficulty: "medium",
    gameMode: "daily",
    timeRemaining: 120,
    timeLimit: 180,
    moves: 18,
    pairs: 16,
  });
  assert.equal(dailyEquivalent.xpEarned, fastClassic.xpEarned * 2);

  const slowLowAccuracy = calculateWinRewards({
    difficulty: "easy",
    gameMode: "classic",
    timeRemaining: 10,
    timeLimit: 180,
    moves: 40,
    pairs: 12,
  });
  assert.equal(slowLowAccuracy.stars, 1);
});

test("pickDailyShinyUnlock prioritizes unowned shiny pokemon", () => {
  const cards = [makeCard("25-a", 25), makeCard("150-a", 150)];
  const picked = pickDailyShinyUnlock({
    cards,
    existingShinyIds: [25],
    rng: () => 0,
  });
  assert.equal(picked, 150);
});

test("pickCaughtPokemonRewards caps catches at 1-3 based on star count and prioritizes uncaught", () => {
  const cards = [
    makeCard("1-a", 1),
    makeCard("4-a", 4),
    makeCard("7-a", 7),
    makeCard("25-a", 25),
    makeCard("133-a", 133),
  ];

  const oneStar = pickCaughtPokemonRewards({
    cards,
    existingCaughtIds: [1, 4],
    count: 1,
    rng: () => 0.1,
  });
  assert.equal(oneStar.length, 1);
  assert.ok([7, 25, 133].includes(oneStar[0]));

  const threeStar = pickCaughtPokemonRewards({
    cards,
    existingCaughtIds: [1, 4],
    count: 3,
    rng: () => 0.2,
  });
  assert.equal(threeStar.length, 3);
  assert.deepEqual(threeStar.slice().sort((a, b) => a - b), [7, 25, 133]);

  const allAlreadyOwned = pickCaughtPokemonRewards({
    cards,
    existingCaughtIds: [1, 4, 7, 25, 133],
    count: 3,
  });
  assert.equal(allAlreadyOwned.length, 0);
});

test("calculateCaughtPokemonCount scales by difficulty and speed", () => {
  assert.equal(
    calculateCaughtPokemonCount({ difficulty: "easy", timeRemaining: 175, timeLimit: 180 }),
    1
  );
  assert.equal(
    calculateCaughtPokemonCount({ difficulty: "medium", timeRemaining: 60, timeLimit: 180 }),
    1
  );
  assert.equal(
    calculateCaughtPokemonCount({ difficulty: "medium", timeRemaining: 90, timeLimit: 180 }),
    2
  );
  assert.equal(
    calculateCaughtPokemonCount({ difficulty: "hard", timeRemaining: 10, timeLimit: 150 }),
    1
  );
  assert.equal(
    calculateCaughtPokemonCount({ difficulty: "hard", timeRemaining: 40, timeLimit: 150 }),
    2
  );
  assert.equal(
    calculateCaughtPokemonCount({ difficulty: "hard", timeRemaining: 75, timeLimit: 150 }),
    3
  );
});

test("getDailyAttemptSummary allows up to 3 replays before locking out", () => {
  assert.deepEqual(getDailyAttemptSummary(null), {
    attemptsUsed: 0,
    replaysRemaining: 3,
    isLocked: false,
  });

  const firstFail = getDailyAttemptSummary({
    dateKey: "2026-12-02",
    completed: false,
    result: "lost",
    moves: 28,
    timeLeft: 0,
    playerName: "Ash",
    attemptsUsed: 1,
  });
  assert.deepEqual(firstFail, { attemptsUsed: 1, replaysRemaining: 3, isLocked: false });

  const fourthFail = getDailyAttemptSummary({
    dateKey: "2026-12-02",
    completed: true,
    result: "lost",
    moves: 26,
    timeLeft: 0,
    playerName: "Ash",
    attemptsUsed: 4,
  });
  assert.deepEqual(fourthFail, { attemptsUsed: 4, replaysRemaining: 0, isLocked: true });

  const wonFirstTry = getDailyAttemptSummary({
    dateKey: "2026-12-02",
    completed: true,
    result: "won",
    moves: 22,
    timeLeft: 45,
    playerName: "Ash",
    attemptsUsed: 1,
  });
  assert.deepEqual(wonFirstTry, { attemptsUsed: 1, replaysRemaining: 0, isLocked: true });
});

test("migrateLegacyStorage imports player profiles, scores, preferences, and daily attempt", () => {
  const data = new Map<string, string>([
    [LEGACY_STORAGE_KEYS.playerData, JSON.stringify({ playerName: "Suki" })],
    [LEGACY_STORAGE_KEYS.soundEnabled, JSON.stringify(false)],
    [LEGACY_STORAGE_KEYS.generation, "gen2"],
    [
      LEGACY_STORAGE_KEYS.scores,
      JSON.stringify([
        {
          id: 1,
          playerName: "Suki",
          difficulty: "easy",
          moves: 15,
          matches: 12,
          timeUsed: 60,
          date: "2026-12-01T10:00:00.000Z",
          result: "won",
        },
        {
          id: 2,
          playerName: "Precious",
          difficulty: "hard",
          moves: 28,
          matches: 10,
          timeUsed: 150,
          date: "2026-12-01T11:00:00.000Z",
          result: "lost",
        },
      ]),
    ],
    [
      LEGACY_STORAGE_KEYS.dailyAttempt,
      JSON.stringify({
        dateKey: "2026-12-01",
        completed: true,
        result: "won",
        moves: 26,
        timeLeft: 44,
        playerName: "Suki",
      }),
    ],
  ]);

  const migrated = migrateLegacyStorage({
    getItem: (key) => data.get(key) ?? null,
  });

  assert.equal(migrated.activePlayerKey, normalizePlayerKey("Suki"));
  assert.equal(migrated.soundEnabled, false);
  assert.equal(migrated.selectedGeneration, "gen2");
  assert.equal(migrated.profiles.suki.totalWins, 1);
  assert.equal(migrated.profiles.suki.scores.length, 1);
  assert.equal(migrated.profiles.suki.dailyAttempts["2026-12-01"]?.moves, 26);
  assert.equal(migrated.profiles.precious.totalLosses, 1);
  assert.equal(migrated.profiles.precious.scores.length, 1);
});

test("parseTrainerBackup validates backup files and rejects invalid JSON", () => {
  const validPayload = JSON.stringify({
    app: "memory-monsters",
    version: 1,
    exportedAt: "2026-12-01T12:00:00.000Z",
    profiles: {
      ash: {
        playerKey: "ash",
        displayName: "Ash",
        scores: [],
        totalWins: 3,
        totalLosses: 1,
        xp: 500,
        dailyStreak: { current: 2, best: 2, lastWinDate: "2026-12-01" },
        dailyAttempts: {},
        pokedex: { caughtIds: [25], shinyIds: [25] },
      },
    },
  });

  const parsed = parseTrainerBackup(validPayload);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.payload.profiles.ash.xp, 500);
    assert.deepEqual(parsed.payload.profiles.ash.pokedex.shinyIds, [25]);
  }

  const invalid = parseTrainerBackup("{bad json");
  assert.equal(invalid.ok, false);

  const wrongApp = parseTrainerBackup(JSON.stringify({ app: "other", version: 1 }));
  assert.equal(wrongApp.ok, false);
});
