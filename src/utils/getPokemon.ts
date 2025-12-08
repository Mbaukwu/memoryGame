
import { POKEMON_API_BASE, MAX_POKEMON_ID } from "../constants/gameConstants";
import { type IPokemon } from "../types/gameType";

const MAX_RETRIES = 3;
const REQUEST_DELAY = 600;
const MAX_ATTEMPTS = 50;

function getPokemonSprite(data: any): string {
  // Priority 1: Official Pokemon Company assets (best quality)
  const officialSprite = `https://assets.pokemon.com/assets/cms2/img/pokedex/detail/${String(data.id).padStart(3, '0')}.png`;
  
  // Priority 2: Official artwork from API
  const artworkSprite = data.sprites.other?.['official-artwork']?.front_default;
  
  // Priority 3: Basic front sprite
  const defaultSprite = data.sprites.front_default;
  
  // Return first available sprite
  return officialSprite || artworkSprite || defaultSprite || '';
}


async function fetchPokemonWithRetry(
  id: number, 
  retries: number = MAX_RETRIES
): Promise<IPokemon | null> {
  try {
    
    const response = await fetch(`${POKEMON_API_BASE}/pokemon/${id}`);
    // Check if request succeeded
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: Failed to fetch Pokémon ${id}`);
    }
    // Parse the JSON response
    const data = await response.json();
    
    // Get sprite URL
    const sprite = getPokemonSprite(data);
    
    // Validate sprite exists
    if (!sprite) {
      throw new Error(`No sprite available for Pokémon ${id}`);
    }
    
    // Return Pokemon object
    return {
      id: data.id,
      name: data.name,
      sprite: sprite,
    };
    
  } catch (error) {
    // Retry logic
    if (retries > 0) {
      console.warn(`Retry ${MAX_RETRIES - retries + 1}/${MAX_RETRIES} for Pokémon ${id}`);
      
      // Wait before retry // we wait longer each retry
      

      const delay = 500 * (MAX_RETRIES - retries + 1);
      await new Promise(resolve => setTimeout(resolve, delay));
      
      // Recursive retry
      return fetchPokemonWithRetry(id, retries - 1);
    } else {
      // All retries exhausted
      console.error(`Failed to fetch Pokémon ${id} after ${MAX_RETRIES} retries:`, error);
      return null;
    }
  }
}

export async function getPokemon(count: number): Promise<IPokemon[]> {
  // Result array
  const pokemonList: IPokemon[] = [];
  
  const usedIds = new Set<number>();
  
  // Safety counter to prevent infinite loops
  let attempts = 0;
  
  // Keep fetching until we have enough Pokemon
  while (pokemonList.length < count) {
   
    attempts++;
    if (attempts > MAX_ATTEMPTS) {
      throw new Error(
        `Failed to fetch ${count} Pokemon after ${MAX_ATTEMPTS} attempts. ` +
        `Only got ${pokemonList.length}. API may be down.`
      );
    }
// 
    const randomId = Math.floor(Math.random() * MAX_POKEMON_ID) + 1;  
    // Skip if already used
    if (usedIds.has(randomId)) continue;  
    // Mark as used
    usedIds.add(randomId);
    
    // Fetch Pokemon with retry logic
    const pokemon = await fetchPokemonWithRetry(randomId);
    
    // If fetch succeeded, add to list
    if (pokemon) {
      pokemonList.push(pokemon);
      
    
    }
    // Only delay if we need to fetch more
    if (pokemonList.length < count) {
      await new Promise(resolve => setTimeout(resolve, REQUEST_DELAY));
    }
  }
  

  return pokemonList;
}

