import { GameStats, GameSummary } from "../types/game";

export const calculateGameSummary = (game: GameStats): GameSummary => {
  const totalPoints = (game.twoPointsMade * 2) + (game.threePointsMade * 3) + game.freeThrowsMade;
  
  const totalFieldGoalsMade = game.twoPointsMade + game.threePointsMade;
  const totalFieldGoalsAttempted = game.twoPointsAttempted + game.threePointsAttempted;
  
  const fieldGoalPercentage = totalFieldGoalsAttempted > 0 
    ? (totalFieldGoalsMade / totalFieldGoalsAttempted) * 100 
    : 0;
  
  const threePointPercentage = game.threePointsAttempted > 0 
    ? (game.threePointsMade / game.threePointsAttempted) * 100 
    : 0;
  
  const freeThrowPercentage = game.freeThrowsAttempted > 0 
    ? (game.freeThrowsMade / game.freeThrowsAttempted) * 100 
    : 0;

  return {
    totalPoints,
    fieldGoalPercentage: Math.round(fieldGoalPercentage),
    threePointPercentage: Math.round(threePointPercentage),
    freeThrowPercentage: Math.round(freeThrowPercentage),
  };
};

export const getAverageStats = (games: GameStats[]) => {
  if (games.length === 0) return null;
  
  const totals = games.reduce((acc, game) => {
    const summary = calculateGameSummary(game);
    return {
      points: acc.points + summary.totalPoints,
      assists: acc.assists + game.assists,
      rebounds: acc.rebounds + game.rebounds,
      steals: acc.steals + game.steals,
      blocks: acc.blocks + game.blocks,
    };
  }, { points: 0, assists: 0, rebounds: 0, steals: 0, blocks: 0 });

  return {
    avgPoints: Math.round((totals.points / games.length) * 10) / 10,
    avgAssists: Math.round((totals.assists / games.length) * 10) / 10,
    avgRebounds: Math.round((totals.rebounds / games.length) * 10) / 10,
    avgSteals: Math.round((totals.steals / games.length) * 10) / 10,
    avgBlocks: Math.round((totals.blocks / games.length) * 10) / 10,
  };
};