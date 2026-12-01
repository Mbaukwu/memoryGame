import { MAX_POKEMON_ID, POKEMON_API_BASE } from "../constants/gameConstants";
import { type IPokemon } from "../types/gameType";

interface IPokeApiResponse {
  id: number;
  name: string;
  sprites: {
    front_default: string | null;
    front_shiny?: string | null;
    other?: {
      "official-artwork"?: {
        front_default: string | null;
        front_shiny?: string | null;
      };
    };
  };
}

export interface GetPokemonOptions {
  minId?: number;
  maxId?: number;
  rng?: () => number;
}

const MAX_RETRIES = 2;
const SESSION_CACHE_KEY = "memoryMonsters_pokemonCache";

// Tier 1: In-memory cache
const memoryCache = new Map<number, IPokemon>();
let isSessionHydrated = false;

function hydrateMemoryCache(): void {
  if (isSessionHydrated) return;
  isSessionHydrated = true;

  try {
    const raw = sessionStorage.getItem(SESSION_CACHE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, IPokemon>;
    for (const [idStr, pokemon] of Object.entries(parsed)) {
      const id = Number(idStr);
      if (Number.isFinite(id) && pokemon?.sprite) {
        memoryCache.set(id, pokemon);
      }
    }
  } catch {
    // Ignore storage access or parse errors
  }
}

function persistMemoryCache(): void {
  try {
    const serialized: Record<string, IPokemon> = {};
    memoryCache.forEach((value, key) => {
      serialized[String(key)] = value;
    });
    sessionStorage.setItem(SESSION_CACHE_KEY, JSON.stringify(serialized));
  } catch {
    // Ignore quota or privacy-mode storage errors
  }
}

function getPokemonSprites(data: IPokeApiResponse): {
  sprite: string;
  shinySprite: string;
} {
  const artworkSprite = data.sprites.other?.["official-artwork"]?.front_default;
  const githubArtwork = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${data.id}.png`;
  const defaultSprite = data.sprites.front_default;
  const sprite = artworkSprite || githubArtwork || defaultSprite || "";

  const officialShiny = data.sprites.other?.["official-artwork"]?.front_shiny;
  const frontShiny = data.sprites.front_shiny;
  const shinySprite = officialShiny || frontShiny || sprite;

  return { sprite, shinySprite };
}

async function fetchPokemonWithRetry(
  id: number,
  retries: number = MAX_RETRIES
): Promise<IPokemon | null> {
  try {
    const response = await fetch(`${POKEMON_API_BASE}/pokemon/${id}`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: Failed to fetch Pokémon ${id}`);
    }

    const data = (await response.json()) as IPokeApiResponse;
    const { sprite, shinySprite } = getPokemonSprites(data);
    if (!sprite) {
      throw new Error(`No sprite available for Pokémon ${id}`);
    }

    const pokemon: IPokemon = {
      id: data.id,
      name: data.name,
      sprite,
      shinySprite,
    };

    memoryCache.set(id, pokemon);
    return pokemon;
  } catch (error) {
    if (retries > 0) {
      const delay = 250 * (MAX_RETRIES - retries + 1);
      await new Promise((resolve) => setTimeout(resolve, delay));
      return fetchPokemonWithRetry(id, retries - 1);
    }
    console.error(`Failed to fetch Pokémon ${id} after retries:`, error);
    return null;
  }
}

function pickUniqueRandomIds(
  count: number,
  minId: number,
  maxId: number,
  usedIds: Set<number>,
  rng: () => number
): number[] {
  const rangeSize = maxId - minId + 1;
  const selected: number[] = [];
  let guard = 0;

  while (selected.length < count && usedIds.size < rangeSize && guard < rangeSize * 4) {
    guard++;
    const candidate = minId + Math.floor(rng() * rangeSize);
    if (!usedIds.has(candidate)) {
      usedIds.add(candidate);
      selected.push(candidate);
    }
  }

  return selected;
}

export async function getPokemon(
  count: number,
  options: GetPokemonOptions = {}
): Promise<IPokemon[]> {
  hydrateMemoryCache();

  const minId = options.minId ?? 1;
  const maxId = options.maxId ?? MAX_POKEMON_ID;
  const rng = options.rng ?? Math.random;

  const usedIds = new Set<number>();
  const targetIds = pickUniqueRandomIds(count, minId, maxId, usedIds, rng);

  const resolvedMap = new Map<number, IPokemon>();
  const idsToFetch: number[] = [];

  for (const id of targetIds) {
    const cached = memoryCache.get(id);
    if (cached) {
      resolvedMap.set(id, cached);
    } else {
      idsToFetch.push(id);
    }
  }

  if (idsToFetch.length > 0) {
    const results = await Promise.allSettled(idsToFetch.map((id) => fetchPokemonWithRetry(id)));
    results.forEach((result, index) => {
      if (result.status === "fulfilled" && result.value) {
        resolvedMap.set(idsToFetch[index], result.value);
      }
    });
  }

  // Fallback pass if any request failed
  let attempts = 0;
  while (resolvedMap.size < count && attempts < 3) {
    attempts++;
    const needed = count - resolvedMap.size;
    const backupIds = pickUniqueRandomIds(needed, minId, maxId, usedIds, rng);
    if (backupIds.length === 0) break;

    const backupToFetch: number[] = [];
    for (const id of backupIds) {
      const cached = memoryCache.get(id);
      if (cached) {
        resolvedMap.set(id, cached);
      } else {
        backupToFetch.push(id);
      }
    }

    if (backupToFetch.length > 0) {
      const results = await Promise.allSettled(
        backupToFetch.map((id) => fetchPokemonWithRetry(id))
      );
      results.forEach((result, index) => {
        if (result.status === "fulfilled" && result.value) {
          resolvedMap.set(backupToFetch[index], result.value);
        }
      });
    }
  }

  persistMemoryCache();

  const pokemonList = Array.from(resolvedMap.values()).slice(0, count);
  if (pokemonList.length < count) {
    throw new Error(
      `Failed to fetch ${count} Pokémon (got ${pokemonList.length}). Please check your connection and try again.`
    );
  }

  return pokemonList;
}
