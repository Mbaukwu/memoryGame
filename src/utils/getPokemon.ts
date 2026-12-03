import { MAX_POKEMON_ID, POKEMON_API_BASE } from "../constants/gameConstants";
import { type IPokemon, type IPokemonDetails } from "../types/gameType";

interface IPokeApiResponse {
  id: number;
  name: string;
  height?: number;
  weight?: number;
  base_experience?: number | null;
  types?: { slot: number; type: { name: string } }[];
  abilities?: { ability: { name: string }; is_hidden: boolean }[];
  stats?: { base_stat: number; stat: { name: string } }[];
  cries?: { latest?: string | null; legacy?: string | null };
  sprites: {
    front_default: string | null;
    back_default?: string | null;
    front_shiny?: string | null;
    back_shiny?: string | null;
    front_female?: string | null;
    front_shiny_female?: string | null;
    other?: {
      "official-artwork"?: {
        front_default: string | null;
        front_shiny?: string | null;
      };
      home?: {
        front_default?: string | null;
        front_shiny?: string | null;
      };
      dream_world?: {
        front_default?: string | null;
      };
      showdown?: {
        front_default?: string | null;
        front_shiny?: string | null;
      };
    };
  };
}

interface IPokeSpeciesResponse {
  genera?: { genus: string; language: { name: string } }[];
  flavor_text_entries?: {
    flavor_text: string;
    language: { name: string };
    version?: { name: string };
  }[];
  generation?: { name: string } | null;
  habitat?: { name: string } | null;
  egg_groups?: { name: string }[];
  capture_rate?: number | null;
  evolution_chain?: { url?: string | null } | null;
  is_legendary?: boolean;
  is_mythical?: boolean;
}

interface IEvolutionChainLink {
  species: { name: string; url: string };
  evolves_to?: IEvolutionChainLink[];
}

interface IEvolutionChainResponse {
  chain?: IEvolutionChainLink;
}

export interface GetPokemonOptions {
  minId?: number;
  maxId?: number;
  rng?: () => number;
}

const MAX_RETRIES = 2;
const SESSION_CACHE_KEY = "memoryMonsters_pokemonCache";
const DETAILS_CACHE_KEY = "memoryMonsters_pokemonDetailsCache_v3";

// Tier 1: In-memory cache
const memoryCache = new Map<number, IPokemon>();
const detailsCache = new Map<number, IPokemonDetails>();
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

const STAT_LABELS: Record<string, string> = {
  hp: "HP",
  attack: "Attack",
  defense: "Defense",
  "special-attack": "Sp. Atk",
  "special-defense": "Sp. Def",
  speed: "Speed",
};

function formatGenerationName(rawGen?: string | null): string {
  if (!rawGen) return "Unknown Era";
  const suffix = rawGen.replace("generation-", "").toUpperCase();
  const regionMap: Record<string, string> = {
    I: "Kanto · Gen I",
    II: "Johto · Gen II",
    III: "Hoenn · Gen III",
    IV: "Sinnoh · Gen IV",
    V: "Unova · Gen V",
    VI: "Kalos · Gen VI",
    VII: "Alola · Gen VII",
    VIII: "Galar · Gen VIII",
    IX: "Paldea · Gen IX",
  };
  return regionMap[suffix] || `Gen ${suffix}`;
}

function hydrateDetailsCache(): void {
  if (detailsCache.size > 0 || typeof sessionStorage === "undefined") return;
  try {
    const raw = sessionStorage.getItem(DETAILS_CACHE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, IPokemonDetails>;
    for (const [idStr, item] of Object.entries(parsed)) {
      const id = Number(idStr);
      if (Number.isFinite(id) && item?.sprites?.official?.normal) {
        detailsCache.set(id, item);
      }
    }
  } catch {
    // Ignore storage errors
  }
}

function persistDetailsCache(): void {
  try {
    const serialized: Record<string, IPokemonDetails> = {};
    detailsCache.forEach((value, key) => {
      serialized[String(key)] = value;
    });
    sessionStorage.setItem(DETAILS_CACHE_KEY, JSON.stringify(serialized));
  } catch {
    // Ignore storage errors
  }
}

function extractEvolutionChain(
  link: IEvolutionChainLink | undefined,
  acc: { id: number; name: string; sprite: string }[] = []
): { id: number; name: string; sprite: string }[] {
  if (!link) return acc;
  const match = /\/pokemon-species\/(\d+)\/?$/.exec(link.species.url);
  if (match) {
    const speciesId = Number(match[1]);
    if (!acc.some((item) => item.id === speciesId)) {
      acc.push({
        id: speciesId,
        name: link.species.name,
        sprite: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${speciesId}.png`,
      });
    }
  }
  for (const child of link.evolves_to ?? []) {
    extractEvolutionChain(child, acc);
  }
  return acc;
}

function formatVersionLabel(rawVersion?: string): string {
  if (!rawVersion) return "Classic";
  return rawVersion
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export async function getPokemonDetails(id: number): Promise<IPokemonDetails> {
  hydrateDetailsCache();
  const cached = detailsCache.get(id);
  if (cached) return cached;

  const [pokemonRes, speciesRes] = await Promise.all([
    fetch(`${POKEMON_API_BASE}/pokemon/${id}`),
    fetch(`${POKEMON_API_BASE}/pokemon-species/${id}`).catch(() => null),
  ]);

  if (!pokemonRes.ok) {
    throw new Error(`Could not load Pokédex entry #${id}.`);
  }

  const data = (await pokemonRes.json()) as IPokeApiResponse;
  let species: IPokeSpeciesResponse | null = null;
  if (speciesRes && speciesRes.ok) {
    try {
      species = (await speciesRes.json()) as IPokeSpeciesResponse;
    } catch {
      species = null;
    }
  }

  let evolutionChain: { id: number; name: string; sprite: string }[] = [];
  const evoUrl = species?.evolution_chain?.url;
  if (evoUrl) {
    try {
      const evoRes = await fetch(evoUrl);
      if (evoRes.ok) {
        const evoData = (await evoRes.json()) as IEvolutionChainResponse;
        evolutionChain = extractEvolutionChain(evoData.chain);
      }
    } catch {
      evolutionChain = [];
    }
  }

  const { sprite, shinySprite } = getPokemonSprites(data);
  const stats = (data.stats ?? []).map((entry) => ({
    key: entry.stat.name,
    label: STAT_LABELS[entry.stat.name] || entry.stat.name,
    value: entry.base_stat,
  }));
  const baseStatTotal = stats.reduce((sum, s) => sum + s.value, 0);

  const englishGenus =
    species?.genera?.find((g) => g.language.name === "en")?.genus ?? "Pokémon";

  const seenFlavorTexts = new Set<string>();
  const flavorEntries: { version: string; text: string }[] = [];
  // Iterate from newest game version backward so modern, detailed descriptions appear first
  for (const entry of [...(species?.flavor_text_entries ?? [])].reverse()) {
    if (entry.language.name !== "en") continue;
    const cleaned = entry.flavor_text.replace(/[\f\n\r]+/g, " ").replace(/\s+/g, " ").trim();
    const dedupeKey = cleaned.toLowerCase();
    if (!cleaned || seenFlavorTexts.has(dedupeKey)) continue;
    seenFlavorTexts.add(dedupeKey);
    flavorEntries.push({
      version: formatVersionLabel(entry.version?.name),
      text: cleaned,
    });
    if (flavorEntries.length >= 6) break;
  }

  const primaryFlavor =
    flavorEntries[0]?.text || "No Pokédex field notes recorded for this entry yet.";

  const details: IPokemonDetails = {
    id: data.id,
    name: data.name,
    types: (data.types ?? [])
      .slice()
      .sort((a, b) => a.slot - b.slot)
      .map((t) => t.type.name),
    heightMeters: Number(((data.height ?? 0) / 10).toFixed(1)),
    weightKg: Number(((data.weight ?? 0) / 10).toFixed(1)),
    baseExperience: data.base_experience ?? null,
    captureRate: species?.capture_rate ?? null,
    abilities: (data.abilities ?? []).map((a) => ({
      name: a.ability.name.replace(/-/g, " "),
      isHidden: a.is_hidden,
    })),
    stats,
    baseStatTotal,
    cryUrl: data.cries?.latest ?? data.cries?.legacy ?? null,
    genus: englishGenus,
    flavorText: primaryFlavor,
    flavorEntries:
      flavorEntries.length > 0
        ? flavorEntries
        : [{ version: "Field Notes", text: primaryFlavor }],
    generationName: formatGenerationName(species?.generation?.name),
    habitat: species?.habitat?.name ? species.habitat.name.replace(/-/g, " ") : null,
    eggGroups: (species?.egg_groups ?? []).map((g) => g.name.replace(/-/g, " ")),
    evolutionChain,
    isLegendary: Boolean(species?.is_legendary),
    isMythical: Boolean(species?.is_mythical),
    sprites: {
      official: {
        normal: sprite,
        shiny: shinySprite,
      },
      home: {
        normal: data.sprites.other?.home?.front_default ?? null,
        shiny: data.sprites.other?.home?.front_shiny ?? null,
      },
      animated: {
        normal: data.sprites.other?.showdown?.front_default ?? null,
        shiny: data.sprites.other?.showdown?.front_shiny ?? null,
      },
      dreamWorld: {
        normal: data.sprites.other?.dream_world?.front_default ?? null,
      },
      pixel: {
        normal: data.sprites.front_default ?? null,
        back: data.sprites.back_default ?? null,
        shiny: data.sprites.front_shiny ?? null,
        shinyBack: data.sprites.back_shiny ?? null,
        female: data.sprites.front_female ?? null,
        shinyFemale: data.sprites.front_shiny_female ?? null,
      },
    },
  };

  detailsCache.set(id, details);
  persistDetailsCache();
  return details;
}
