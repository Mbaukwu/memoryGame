import { type  ISavedScore } from "../types/gameType";

  // this  handles all storage operations

const storageKeys = {
    playerData: "memoryGame_playerData",
    scores: "memory_scores"
} as const


// load player name from storage

export const loadPlayerName = (): string => {
  try {
       // retrieve data from localStorage
        const savedData = localStorage.getItem(storageKeys.playerData)
        if (!savedData) return "";

        const data = JSON.parse(savedData);
        return data.playerName || "";
    } catch (error) {
        console.log("Failed to load player name:", error);
        return '';
    }
}
// save playername to storage

export const savePlayerName = (playerName: string): void => {
    try {
        localStorage.setItem(
            storageKeys.playerData, JSON.stringify({ playerName })
        );
    } catch (error) {
        console.log("Failed to save player name:", error);
    }
}

// load scores from storage
export const loadScores = (): ISavedScore[] => {
  try {
     // retrieve scores from localStorage
    const saved = localStorage.getItem(storageKeys.scores);
    if (!saved) return [];
    
    return JSON.parse(saved);
  } catch (error) {
    console.log('Failed to load scores:', error);
    return [];
  }
};

// save score to storage
export const saveScore = (score: ISavedScore): void => {
  try {
    const prevScores = loadScores();
  
    const updatedScores = [...prevScores, score];
    
    // Keep only last 10 scores
    const recentScores = updatedScores.slice(-10);
    
    localStorage.setItem(
      storageKeys.scores,
      JSON.stringify(recentScores)
    );
  } catch (error) {
    console.log('Failed to save score:', error);
  }
};

export const clearAllScores = (): void => {
  try {
    localStorage.removeItem(storageKeys.scores);
    console.log('All scores cleared');
  } catch (error) {
    console.error('Failed to clear scores:', error);
  }
};