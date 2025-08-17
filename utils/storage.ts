// utils/storage.ts
import AsyncStorage from "@react-native-async-storage/async-storage";
import { GameStats } from "../types/game";

const STORAGE_KEY = "basketball_stats_games";

export const loadGames = async (): Promise<GameStats[]> => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as GameStats[]) : [];
  } catch (e) {
    console.warn("loadGames failed", e);
    return [];
  }
};

export const saveGames = async (games: GameStats[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(games));
  } catch (e) {
    console.warn("saveGames failed", e);
  }
};

export const saveGame = async (game: GameStats): Promise<void> => {
  const games = await loadGames();
  const idx = games.findIndex((g) => g.id === game.id);
  if (idx >= 0) games[idx] = game;
  else games.push(game);
  await saveGames(games);
};

export const deleteGame = async (gameId: string): Promise<void> => {
  const games = await loadGames();
  await saveGames(games.filter((g) => g.id !== gameId));
};
