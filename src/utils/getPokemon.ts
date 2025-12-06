
import { POKEMON_API_BASE, MAX_POKEMON_ID } from "../constants/gameConstants";
import { type IPokemon } from "../types/gameType";

const MAX_RETRIES = 3;

async function fetchPokemonWithRetry(id: number, retries = MAX_RETRIES): Promise<IPokemon | null> {
  try {
    const res = await fetch(`${POKEMON_API_BASE}/pokemon/${id}`);
    if (!res.ok) throw new Error(`Failed to fetch Pokémon ${id}`);
    const data = await res.json();
    
    // Use the official sprites (these are more reliable)
   const sprite = 
  `https://assets.pokemon.com/assets/cms2/img/pokedex/detail/${String(data.id).padStart(3, '0')}.png` ||
  data.sprites.other?.['official-artwork']?.front_default ||
  data.sprites.front_default;
    if (!sprite) throw new Error(`No sprite for Pokémon ${id}`);
    
    return {
      id: data.id,
      name: data.name,
      sprite: sprite,
    };
  } catch (error) {
    if (retries > 0) {
      await new Promise(resolve => setTimeout(resolve, 500)); // Wait 500ms before retry
      return fetchPokemonWithRetry(id, retries - 1);
    } else {
      console.warn(`Skipping Pokémon ${id}: ${error}`);
      return null;
    }
  }
}
export async function getPokemon(count: number): Promise<IPokemon[]> {
  const pokemonList: IPokemon[] = [];
  const usedIds = new Set<number>();

  while (pokemonList.length < count) {
    const randomId = Math.floor(Math.random() * MAX_POKEMON_ID) + 1;
    
    if (usedIds.has(randomId)) continue;
    usedIds.add(randomId);

    try {
      const response = await fetch(`${POKEMON_API_BASE}/pokemon/${randomId}`);
      
      if (!response.ok) {
        console.error(`Failed to fetch Pokemon ${randomId}`);
        continue;
      }

      const data = await response.json();
      
      // Use official Pokemon assets (most reliable)
      const sprite = `https://assets.pokemon.com/assets/cms2/img/pokedex/detail/${String(data.id).padStart(3, '0')}.png`;
      
      pokemonList.push({
        id: data.id,
        name: data.name,
        sprite: sprite
      });

      
      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 100));
      
    } catch (error) {
      console.error(`Error fetching Pokemon ${randomId}:`, error);
    }
  }

  return pokemonList;
}



