import { type IPokemon } from "../types/gameType";
import { type ICard } from "../types/gameType";



export const createGameCards = (pokemonList: IPokemon[]): ICard[] => {
    const gameCards: ICard[] = [];

    pokemonList.forEach((pokemon) => {
        gameCards.push({
          id: `${pokemon.id}-a`,
          
            pokemonId: pokemon.id,
        pokemon: pokemon,
        isFlipped: false,
        isMatched: false  
        },
      {
        id: `${pokemon.id}-b`,
       
        pokemonId: pokemon.id,
      pokemon: pokemon,
        isFlipped: false,
        isMatched: false
      })
    })
    return gameCards
}

//shuffle cards
export function shuffleCards<T>(cards: T[]): T[] {
  const shuffled = [...cards];
  
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  
  return shuffled;
}