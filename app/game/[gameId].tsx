import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Edit, Trash2, Calendar, Target, TrendingUp } from "lucide-react-native";
import { format } from "date-fns";
import { Button as PaperButton, Card as PaperCard } from "react-native-paper";
import { ImageBackground, Image } from "react-native";

import { GameStats } from "../../types/game";
import { StatCard } from "../../components/StatCard";
import { calculateGameSummary } from "../../utils/gameUtils";
import { loadGames, deleteGame } from "../../utils/storage";

export default function GameDetailScreen() {
  const { gameId } = useLocalSearchParams<{ gameId: string }>();
  const [game, setGame] = useState<GameStats | null>(null);

  useEffect(() => {
    (async () => {
      const games = await loadGames();
      const found = games.find((g) => g.id === gameId);
      setGame(found ?? null);
    })();
  }, [gameId]);

  const handleDelete = () => {
    Alert.alert("Delete Game", "Are you sure you want to delete this game?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          if (!game) return;
          await deleteGame(game.id);
          router.back();
        },
      },
    ]);
  };

  if (!game) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-4">
        <Text className="text-xl font-bold mb-4">Game Not Found</Text>
        <PaperButton mode="contained" onPress={() => router.replace("/")}>
          Return Home
        </PaperButton>
      </View>
    );
  }

  const summary = calculateGameSummary(game);
  const madeShots = game.shots.filter((shot) => shot.made);
  const missedShots = game.shots.filter((shot) => !shot.made);
  const courtImage = require("../../assets/court.jpeg");

  // Use the image’s real aspect ratio so height matches width accurately
  const { width: imgW, height: imgH } = Image.resolveAssetSource(courtImage);
  const courtAspect = imgH / imgW; // e.g., ~1.2 if your court is 1:1.2
  return (
    <ScrollView className="flex-1 bg-[#020917]">
      {/* Header */}
      <View className="gradient-primary p-4 bg-[#26c5e8] text-[#020917]">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center space-x-3">
            <TouchableOpacity
              onPress={() => router.back()}
              className="p-2 rounded-full bg-white/10"
            >
              <ArrowLeft color="#020917" />
            </TouchableOpacity>
            <View>
              <Text className="text-xl font-bold">Game Details</Text>
              <View className="flex-row items-center space-x-2">
                <Calendar color="#020917" size={16} />
                <Text className="text-sm">
                  {format(new Date(game.date), "EEEE, MMM dd, yyyy")}
                </Text>
              </View>
            </View>
          </View>

          <View className="flex-row space-x-3">
            <TouchableOpacity
              className="p-2 rounded-full bg-white/10"
              onPress={() => router.push({ pathname: "/add-game", params: { gameId: game.id } })}
            >
              <Edit color="#020917" />
            </TouchableOpacity>

            <TouchableOpacity className="p-2 rounded-full bg-red-500/20" onPress={handleDelete}>
              <Trash2 color="#020917" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View className="p-4 space-y-6">
        {/* Game Summary */}
        <View className="p-6 items-center rounded-lg bg-[#1b1f28] shadow-md p-4 border-[#315b70] border shadow-[#315b70]">
          <Text className="text-4xl font-bold text-[#26c5e8]">{summary.totalPoints}</Text>
          <Text className="text-gray-500">Total Points</Text>
          {!!game.minutesPlayed && (
            <Text className="text-sm text-gray-400 mt-1">
              {game.minutesPlayed} minutes played
            </Text>
          )}
        </View>

        {/* Shooting Performance */}
        <View>
          <Text className="text-xl font-bold text-white m-2">
            <Target size={20} color="#26c5e8" /> Shooting Performance
          </Text>

          {/* was: grid grid-cols-3 ... */}
          <View className="flex-row flex-wrap -mx-1">
            <View className="basis-1/3 px-1 mb-3">
              <StatCard
                title="Field Goal %"
                value={`${summary.fieldGoalPercentage}%`}
                subtitle={`${game.twoPointsMade + game.threePointsMade}/${game.twoPointsAttempted + game.threePointsAttempted}`}
                variant="highlight"
              />
            </View>

            <View className="basis-1/3 px-1 mb-3">
              <StatCard
                title="3-Point %"
                value={`${summary.threePointPercentage}%`}
                subtitle={`${game.threePointsMade}/${game.threePointsAttempted}`}
              />
            </View>

            <View className="basis-1/3 px-1 mb-3">
              <StatCard
                title="Free Throw %"
                value={`${summary.freeThrowPercentage}%`}
                subtitle={`${game.freeThrowsMade}/${game.freeThrowsAttempted}`}
              />
            </View>
          </View>
        </View>

        {/* Other Stats */}
        <View>
          <Text className="text-xl font-bold text-white mb-2">
            <TrendingUp size={20} color="#26c5e8" /> Game Stats
          </Text>

          {/* was: grid grid-cols-2 ... */}
          <View className="flex-row flex-wrap -mx-1">
            <View className="basis-1/2 px-1 mb-3"><StatCard title="Rebounds" value={game.rebounds} /></View>
            <View className="basis-1/2 px-1 mb-3"><StatCard title="Assists" value={game.assists} /></View>
            <View className="basis-1/2 px-1 mb-3"><StatCard title="Steals" value={game.steals} /></View>
            <View className="basis-1/2 px-1 mb-3"><StatCard title="Blocks" value={game.blocks} /></View>
            <View className="basis-1/2 px-1 mb-3"><StatCard title="Turnovers" value={game.turnovers} /></View>
            <View className="basis-1/2 px-1 mb-3"><StatCard title="2-Point Made" value={game.twoPointsMade} /></View>
          </View>
        </View>


        {/* Shot Chart */}
        {game.shots.length > 0 && (
          <View className="space-y-4">
            <Text className="text-xl font-bold text-foreground">Shot Chart</Text>

            <PaperCard mode="elevated" style={{ borderRadius: 12, overflow: "hidden" }}>
              <View style={{ padding: 16, paddingBottom: 8 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 8 }}>
                  <Text className="text-sm">Made: {madeShots.length}</Text>
                  <Text className="text-sm">Missed: {missedShots.length}</Text>
                  <Text className="text-sm">Total: {game.shots.length}</Text>
                </View>
              </View>

              {/* Court with image underlay */}
              <View
                onLayout={(e) => {
                  // no-op: kept for future if you want to cache measured width
                }}
                style={{ width: "100%" }}
              >
                <ImageBackground
                  source={courtImage}
                  resizeMode="cover"                  // or "contain" if you prefer full-court fit
                  style={{
                    width: "100%",
                    // Use actual image aspect so it scales correctly with width
                    aspectRatio: imgW / imgH,        // = 1 / courtAspect
                  }}
                  imageStyle={{
                    // Rounded corners and a subtle border to match your cards
                    borderRadius: 12,
                  }}
                >
                  {/* Shot markers overlay */}
                  <View style={{ flex: 1 }}>
                    {game.shots.map((shot) => (
                      <View
                        key={shot.id}
                        style={{
                          position: "absolute",
                          width: 12,
                          height: 12,
                          borderRadius: 6,
                          backgroundColor: shot.made ? "green" : "red",
                          borderWidth: shot.type === "3pt" ? 1 : 0,
                          borderColor: "#fff",
                          left: `${shot.x}%`,
                          top: `${shot.y}%`,
                          transform: [{ translateX: -6 }, { translateY: -6 }],
                        }}
                      />
                    ))}
                  </View>
                </ImageBackground>
              </View>
            </PaperCard>
          </View>
        )}

      </View>
    </ScrollView>
  );
}
