import { POKEMON_API_BASE, MAX_POKEMON_ID } from "../constants/gameConstants";
import { type IPokemon } from "../types/gameType";

export async function getPokemon(count: number): Promise<IPokemon[]> {
  const pokemonList: IPokemon[] = [];
  const usedIds: number[] = [];
 
  while (pokemonList.length < count) {
    const randomId = Math.floor(Math.random() * MAX_POKEMON_ID) + 1;
      if (!usedIds.includes(randomId)) {
         usedIds.push(randomId)
     
         
        const response = await fetch(`${POKEMON_API_BASE}/pokemon/${randomId}`);
            const data = await response.json();
            
             pokemonList.push({
          id: data.id,
          name: data.name,
          sprite: data.sprites.front_default
        })
      }
    }
  
    return pokemonList
}
