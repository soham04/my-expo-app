import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Calendar, Target } from "lucide-react-native";
import { format } from "date-fns";
import { GameStats } from "../types/game";
import { calculateGameSummary } from "../utils/gameUtils";

interface GameCardProps {
    game: GameStats;
    onPress: () => void;
    className?: string;
}

export const GameCard = ({ game, onPress, className = "" }: GameCardProps) => {
    const summary = calculateGameSummary(game);

    return (
        <TouchableOpacity
            onPress={onPress}
            className={`bg-white rounded-xl shadow-md p-4 ${className}`}
            activeOpacity={0.8}
        >
            <View className="space-y-4">
                {/* Top Section */}
                <View className="flex-row justify-between items-center">
                    {/* Date */}
                    <View className="flex-row items-center space-x-2">
                        <Calendar size={16} color="#6B7280" /> {/* text-muted-foreground */}
                        <Text className="text-sm text-gray-500 font-medium">
                            {format(new Date(game.date), "MMM dd, yyyy")}
                        </Text>
                    </View>

                    {/* Total Points */}
                    <View className="items-end">
                        <Text className="text-2xl font-bold text-blue-600">
                            {summary.totalPoints}
                        </Text>
                        <Text className="text-xs text-gray-400">points</Text>
                    </View>
                </View>

                {/* Stats Grid */}
                <View className="flex-row justify-between">
                    {/* FG% */}
                    <View className="items-center space-y-1 flex-1">
                        <View className="flex-row items-center space-x-1">
                            <Target size={14} color="#f59e0b" />
                            <Text className="text-sm font-semibold">
                                {summary.fieldGoalPercentage}%
                            </Text>
                        </View>
                        <Text className="text-xs text-gray-400">FG%</Text>
                    </View>

                    {/* Assists */}
                    <View className="items-center space-y-1 flex-1">
                        <Text className="text-sm font-semibold">{game.assists}</Text>
                        <Text className="text-xs text-gray-400">Assists</Text>
                    </View>

                    {/* Rebounds */}
                    <View className="items-center space-y-1 flex-1">
                        <Text className="text-sm font-semibold">{game.rebounds}</Text>
                        <Text className="text-xs text-gray-400">Rebounds</Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
};
