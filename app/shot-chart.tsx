import React, { useRef, useState, useEffect } from "react";
import { View, Text, Pressable, Dimensions } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowLeftIcon, CheckIcon, TargetIcon, UndoIcon } from "lucide-react-native";
import { Button, Card, Dialog, Portal, Snackbar } from "react-native-paper";
import { GameStats, Shot } from "../types/game";
import { saveGame } from "../utils/storage";
import { ImageBackground } from "react-native";

const screenWidth = Dimensions.get("window").width;

type ShotChartParams = {
    stats?: string;      
    gameDate?: string;
    shots?: string;      
};

function parseJSON<T>(value: string | undefined, fallback: T): T {
    if (value == null) return fallback;
    try {
        return JSON.parse(value) as T;
    } catch {
        return fallback;
    }
}


const ShotChartScreen = () => {
    const [snackbarVisible, setSnackbarVisible] = useState(false);
    const [shots, setShots] = useState<Shot[]>([]);
    const [showShotDialog, setShowShotDialog] = useState(false);
    const [pendingShot, setPendingShot] = useState<{ x: number; y: number } | null>(null);

    const params = useLocalSearchParams<ShotChartParams>();
    const courtRef = useRef<View>(null);

    // Pull params and parse
    const gameDate = params.gameDate ?? "";

    // If you navigated with only `shots` and a separate `stats`, parse both:
    const initialShots = parseJSON<Shot[]>(params.shots, []);
    // If you navigated with a combined `stats` object that already contains shots:
    const combinedStats = parseJSON<GameStats | null>(params.stats, null);

    // Decide shots source: prefer explicit shots param, else from combined stats
    const resolvedShots = initialShots.length > 0 ? initialShots : (combinedStats?.shots ?? []);

    // If you passed other fields inside stats (like team/opponent/score), merge here:
    const baseStats: Partial<GameStats> = {
        ...(combinedStats ?? {}),
    };


    useEffect(() => {
        setShots(resolvedShots);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [params.stats, params.shots]);
    const courtSource = require("../assets/court.jpeg");

    const courtHeight = Math.round(screenWidth / 1.2);

    const handleCourtPress = (event: any) => {
        const { locationX, locationY } = event.nativeEvent;
        const x = (locationX / screenWidth) * 100;
        const y = (locationY / courtHeight) * 100;
        setPendingShot({ x, y });
        setShowShotDialog(true);
    };

    const addShot = (type: "2pt" | "3pt" | "ft", made: boolean) => {
        if (!pendingShot) return;
        const newShot: Shot = {
            id: Date.now().toString(),
            x: pendingShot.x,
            y: pendingShot.y,
            type,
            made,
        };
        setShots((prev) => [...prev, newShot]);
        setShowShotDialog(false);
        setPendingShot(null);
    };

    const undoLastShot = () => {
        setShots((prev) => prev.slice(0, -1));
    };

    const saveAndReturn = async () => {
        if (!gameDate) {
            router.replace("/");
            return;
        }

        const game: GameStats = {
            ...baseStats,
            id: Date.now().toString(),
            date: gameDate,
            shots,
        } as GameStats;

        await saveGame(game);
        setSnackbarVisible(true);
        router.replace("/");
    };

    return (
        <View style={{ flex: 1, backgroundColor: "#020817" }}>
            {/* Header */}
            <View style={{ backgroundColor: "#24d4eb", padding: 16 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                    <Button onPress={() => router.back()}>
                        <ArrowLeftIcon color="#020817" size={20} />
                    </Button>
                    <View>
                        <Text style={{ color: "#020817", fontSize: 20, fontWeight: "bold" }}>Shot Chart</Text>
                        <Text style={{ color: "#020817", fontSize: 14 }}>Tap to mark your shots</Text>
                    </View>
                </View>
            </View>

            {/* Body */}
            <View style={{ padding: 16, gap: 16 }} className="bg-black">
                <View style={{ padding: 16 }} className="bg-[black]">
                    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                            <TargetIcon size={20} color={"#24d4eb"} />
                            <Text className="text-white" style={{ fontSize: 16, fontWeight: "bold" }}>Court ({shots.length} shots)</Text>
                        </View>
                        {shots.length > 0 && (
                            <Button mode="outlined" onPress={undoLastShot}>
                                <UndoIcon size={16} />
                                <Text style={{ marginLeft: 4 }}>Undo</Text>
                            </Button>
                        )}
                    </View>

                    {/* Court Area */}
                    <Pressable
                        ref={courtRef}
                        onPress={handleCourtPress}
                        style={{
                            width: "100%",
                            height: courtHeight,
                            borderRadius: 12,
                            borderWidth: 2,
                            borderColor: "#aaa",
                            overflow: "hidden",
                            position: "relative",
                        }}
                    >
                        <ImageBackground
                            source={courtSource}
                            resizeMode="cover"                
                            style={{ width: "100%", height: "100%" }}
                            imageStyle={{ borderRadius: 12 }}
                        >
                            {/* overlay markers */}
                            <View style={{ flex: 1 }}>
                                {shots.map((shot) => (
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
                    </Pressable>

                    {/* Legend */}
                    <View style={{ flexDirection: "row", justifyContent: "center", marginTop: 16, gap: 24 }}>
                        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                            <View style={{ width: 12, height: 12, backgroundColor: "green", borderRadius: 6 }} />
                            <Text className="text-[#24d4eb]">Made</Text>
                        </View>
                        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                            <View style={{ width: 12, height: 12, backgroundColor: "red", borderRadius: 6 }} />
                            <Text className="text-[#24d4eb]">Missed</Text>
                        </View>
                        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                            <View style={{ width: 12, height: 12, backgroundColor: "green", borderRadius: 6, borderWidth: 1, borderColor: "white" }} />
                            <Text className="text-[#24d4eb]">3-Point</Text>
                        </View>
                    </View>
                </View>

                {/* Save Button */}
                <Button mode="contained" onPress={saveAndReturn} buttonColor="#24d4eb">
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                        <CheckIcon size={20} />
                        <Text style={{ marginLeft: 8, color: "black" }}>Save Game & Return</Text>
                    </View>
                </Button>
            </View>

            {/* Shot Dialog */}
            <Portal>
                <Dialog visible={showShotDialog} onDismiss={() => setShowShotDialog(false)}>
                    <Dialog.Title>Add Shot</Dialog.Title>
                    <Dialog.Content>
                        <Text style={{ marginBottom: 12 }}>What type of shot was this?</Text>
                        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                            <Button mode="outlined" onPress={() => addShot("2pt", true)}>2pt Made</Button>
                            <Button mode="outlined" onPress={() => addShot("3pt", true)}>3pt Made</Button>
                            <Button mode="outlined" onPress={() => addShot("ft", true)}>FT Made</Button>
                            <Button mode="outlined" onPress={() => addShot("2pt", false)}>2pt Miss</Button>
                            <Button mode="outlined" onPress={() => addShot("3pt", false)}>3pt Miss</Button>
                            <Button mode="outlined" onPress={() => addShot("ft", false)}>FT Miss</Button>
                        </View>
                    </Dialog.Content>
                </Dialog>
            </Portal>

            <Snackbar visible={snackbarVisible} onDismiss={() => setSnackbarVisible(false)} duration={2000}>
                Game Saved: Your basketball stats and shot chart have been recorded.
            </Snackbar>
        </View>
    );
};

export default ShotChartScreen;
