import "../global.css"
import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Plus, Activity, Target, TrendingUp, Users } from 'lucide-react-native';
import { Button, Card } from 'react-native-paper';
import { loadGames } from '../utils/storage';
import { getAverageStats } from '../utils/gameUtils';
import type { GameStats } from '../types/game';
import { router } from "expo-router";
import { TrendingDown, Minus } from 'lucide-react-native';
import { calculateGameSummary } from '../utils/gameUtils';

type RunningAvg = {
    avgPoints: number;
    avgAssists: number;
    avgRebounds: number;
    avgSteals: number;
} | null;

const getPoints = (g: GameStats) =>
    (g.twoPointsMade ?? 0) * 2 + (g.threePointsMade ?? 0) * 3 + (g.freeThrowsMade ?? 0);

const TrendIcon = ({ value, avg }: { value: number; avg: number | null }) => {
    if (avg == null) return <Minus size={14} color="#9ca3af" />;
    if (value > avg) return <TrendingUp size={14} color="#22c55e" />;
    if (value < avg) return <TrendingDown size={14} color="#ef4444" />;
    return <Minus size={14} color="#9ca3af" />;
};

/** Build running averages up to the previous game (true running avg). */
const buildRunningAverages = (games: GameStats[]): Record<string, RunningAvg> => {
    // sort chronologically by date (oldest -> newest)
    const sorted = [...games].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    let sumPts = 0, sumAst = 0, sumReb = 0, sumStl = 0;
    const map: Record<string, RunningAvg> = {};

    for (let i = 0; i < sorted.length; i++) {
        const g = sorted[i];

        if (i === 0) {
            // no prior games
            map[g.id] = null;
        } else {
            const denom = i; // number of prior games
            map[g.id] = {
                avgPoints: sumPts / denom,
                avgAssists: sumAst / denom,
                avgRebounds: sumReb / denom,
                avgSteals: sumStl / denom,
            };
        }

        // update running sums with current game
        sumPts += getPoints(g);
        sumAst += g.assists ?? 0;
        sumReb += g.rebounds ?? 0;
        sumStl += g.steals ?? 0;
    }

    return map;
};


const HomeScreen = () => {
    const [games, setGames] = useState<GameStats[]>([]);
    const navigation = useNavigation<any>();

    useEffect(() => {
        (async () => {
            const data = await loadGames();
            setGames(data || []);
        })();
    }, []);

    const averageStats = getAverageStats(games);
    const recentGames = games.slice(-5).reverse();


    // Running averages up to the previous game
    const runningMap = buildRunningAverages(games);

    return (
        <View className="flex-1  bg-[#020817] ">
            {/* Header */}
            <View className="gradient-primary p-6 items-center justify-center bg-[#24d4eb]">
                <View className="flex-row items-center gap-2 mb-2 p-2">
                    <Activity size={32} color="#020817" />
                    <Text className="text-3xl font-bold text-[#020817]">ATHLYNK</Text>
                </View>
                <Text className="text-[#020817]">Track Your Basketball Performance</Text>
            </View>

            <ScrollView className="p-4 space-y-6">
                <View className="flex-row items-center gap-2">
                    <TrendingUp size={20} color="#4f46e5" />
                    <Text className="text-xl font-bold text-white">Season Averages</Text>
                </View>
                <View className="flex-row flex-wrap justify-between">
                    <View className="w-[48%] h-24 rounded-2xl bg-white/5 p-4 items-center justify-center mb-2">
                        <Text className="text-xs text-center text-white">Points</Text>
                        <Text className="text-xl font-bold text-center text-[#24d4eb]">{averageStats?.avgPoints}</Text>
                    </View>
                    <View className="w-[48%] h-24 rounded-2xl bg-white/5 p-4 items-center justify-center mb-2">
                        <Text className="text-xs text-center text-[white]">Assists</Text>
                        <Text className="text-lg font-bold text-center text-[#24d4eb]">{averageStats?.avgAssists}</Text>
                    </View>
                    <View className="w-[48%] h-24 rounded-2xl bg-white/5 p-4 items-center justify-center">
                        <Text className="text-xs text-center text-white">Rebounds</Text>
                        <Text className="text-lg font-bold text-center text-[#24d4eb]">{averageStats?.avgRebounds}</Text>
                    </View>
                    <View className="w-[48%] h-24 rounded-2xl bg-white/5 p-4 items-center justify-center">
                        <Text className="text-xs text-center text-white">Steals</Text>
                        <Text className="text-lg font-bold text-center text-[#24d4eb]">{averageStats?.avgSteals}</Text>
                    </View>
                </View>



                {/* Recent Games */}
                <View className="space-y-4 flex-1">
                    <View className="flex-row items-center gap-2 m-2">
                        <Target size={20} color="#24d4eb" />
                        <Text className="text-xl font-bold text-white">Recent Games</Text>
                    </View>

                    {recentGames.length > 0 ? (
                        <View className="space-y-3">
                            {recentGames.map((game) => {
                                const run = runningMap[game.id] ?? null;
                                const points = getPoints(game);
                                const assists = game.assists ?? 0;
                                const rebounds = game.rebounds ?? 0;
                                const steals = game.steals ?? 0;

                                return (
                                    <Pressable
                                        key={game.id}
                                        onPress={() => router.push(`/game/${game.id}`)}
                                        className="p-4 m-3 bg-[#161b27] rounded-lg"
                                    >
                                        <Text className="font-semibold text-lg text-white">{game.date}</Text>
                                        <Text className="text-sm text-gray-500">Game #{game.id}</Text>

                                        {/* Trend row vs running average BEFORE this game */}
                                        <View className="mt-3 flex-row justify-between">
                                            <View className="flex-row items-center gap-1">
                                                <Text className="text-[11px] text-gray-400">PTS</Text>
                                                <Text className="text-[12px] text-white ml-1">{points}</Text>
                                                <TrendIcon value={points} avg={run?.avgPoints ?? null} />
                                            </View>

                                            <View className="flex-row items-center gap-1">
                                                <Text className="text-[11px] text-gray-400">AST</Text>
                                                <Text className="text-[12px] text-white ml-1">{assists}</Text>
                                                <TrendIcon value={assists} avg={run?.avgAssists ?? null} />
                                            </View>

                                            <View className="flex-row items-center gap-1">
                                                <Text className="text-[11px] text-gray-400">REB</Text>
                                                <Text className="text-[12px] text-white ml-1">{rebounds}</Text>
                                                <TrendIcon value={rebounds} avg={run?.avgRebounds ?? null} />
                                            </View>

                                            <View className="flex-row items-center gap-1">
                                                <Text className="text-[11px] text-gray-400">STL</Text>
                                                <Text className="text-[12px] text-white ml-1">{steals}</Text>
                                                <TrendIcon value={steals} avg={run?.avgSteals ?? null} />
                                            </View>
                                        </View>
                                    </Pressable>
                                );
                            })}
                        </View>
                    ) : (
                        <View className="items-center py-12">
                            <Activity size={64} color="gray" className="mb-4" />
                            <Text className="text-lg font-semibold mb-2">No Games Yet</Text>
                            <Text className="text-gray-500 mb-4">Start tracking your basketball stats!</Text>
                            <Button
                                mode="outlined"
                                onPress={() => router.push("/add-game")}
                                icon={() => <Plus size={16} />}
                                textColor="white"
                            >
                                Add Your First Game
                            </Button>
                        </View>
                    )}
                </View>




            </ScrollView>
            {/* Footer */}
            {games.length > 0 && (
                <View className="items-center p-2 border-t border-gray-300">
                    <View className="flex-row items-center justify-center gap-2">
                        <Users size={16} color="gray" />
                        <Text className="text-sm text-gray-500">
                            {games.length} game{games.length !== 1 ? 's' : ''} tracked this season
                        </Text>
                    </View>
                </View>
            )}

            <Button
                mode="elevated"
                icon={() => <Plus size={18} color="#020817" />}
                onPress={() => router.push("/add-game")}
                className="rounded-md"
                buttonColor="#24d4eb"
                textColor="#020817"
            >
                Add New Game
            </Button>
        </View>
    );
};

export default HomeScreen;
