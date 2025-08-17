import React, { useEffect, useState } from "react";
import {
    View, Text, TextInput, ScrollView, Pressable, Platform,
    KeyboardAvoidingView, TouchableWithoutFeedback, Keyboard,
} from "react-native";
import { ArrowLeft } from "lucide-react-native";
import { Button, Portal, Dialog } from "react-native-paper";
import Toast from "react-native-toast-message";
import { GameStats, Shot } from "../types/game";
import { saveGame, loadGames } from "../utils/storage";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";

const AddGame = () => {
    const insets = useSafeAreaInsets();
    const HEADER_HEIGHT = 56;

    // if present → we're editing
    const { gameId } = useLocalSearchParams<{ gameId?: string }>();
    const [editingId, setEditingId] = useState<string | null>(null);

    const [showIOSPicker, setShowIOSPicker] = useState(false);
    const [tempDate, setTempDate] = useState(new Date());
    const formatYMD = (d: Date) => d.toISOString().split("T")[0];

    const [gameDate, setGameDate] = useState(formatYMD(new Date()));

    const [stats, setStats] = useState({
        twoPointsMade: 0,
        twoPointsAttempted: 0,
        threePointsMade: 0,
        threePointsAttempted: 0,
        freeThrowsMade: 0,
        freeThrowsAttempted: 0,
        rebounds: 0,
        assists: 0,
        steals: 0,
        blocks: 0,
        turnovers: 0,
        minutesPlayed: 0,
    });

    const [shots, setShots] = useState<Shot[]>([]);

    // Prefill when editing
    useEffect(() => {
        if (!gameId) return;
        (async () => {
            const games = await loadGames();
            const g = games.find((x) => x.id === gameId);
            if (!g) return;
            setEditingId(g.id);
            setGameDate(g.date);
            setTempDate(new Date(g.date));
            setShots(g.shots || []);
            setStats({
                twoPointsMade: g.twoPointsMade,
                twoPointsAttempted: g.twoPointsAttempted,
                threePointsMade: g.threePointsMade,
                threePointsAttempted: g.threePointsAttempted,
                freeThrowsMade: g.freeThrowsMade,
                freeThrowsAttempted: g.freeThrowsAttempted,
                rebounds: g.rebounds,
                assists: g.assists,
                steals: g.steals,
                blocks: g.blocks,
                turnovers: g.turnovers,
                minutesPlayed: g.minutesPlayed ?? 0,
            });
        })();
    }, [gameId]);

    const openDatePicker = () => {
        const current = new Date(gameDate);
        if (Platform.OS === "android") {
            DateTimePickerAndroid.open({
                value: current,
                mode: "date",
                onChange: (event, selected) => {
                    if (event.type === "set" && selected) setGameDate(formatYMD(selected));
                },
            });
        } else {
            setTempDate(current);
            setShowIOSPicker(true);
        }
    };

    const handleStatChange = (field: string, value: string) => {
        const numValue = Math.max(0, parseInt(value) || 0);
        setStats((prev) => ({ ...prev, [field]: numValue }));
    };

    const handleSave = async () => {
        const id = editingId ?? Date.now().toString();
        const game: GameStats = {
            id,
            date: gameDate,
            ...stats,
            shots,
        };

        await saveGame(game);

        Toast.show({
            type: "success",
            text1: editingId ? "Game Updated!" : "Game Saved!",
            text2: "Your basketball stats have been recorded.",
        });

        router.replace("/"); // back to Home
    };

    const totalPoints =
        stats.twoPointsMade * 2 + stats.threePointsMade * 3 + stats.freeThrowsMade;

    const renderInput = (
        id: string,
        label: string,
        value: number,
        onChange: (text: string) => void
    ) => (
        <View className="space-y-1 w-[48%]">
            <Text className="text-sm text-white">{label}</Text>
            <TextInput
                keyboardType="number-pad"
                className="bg-[#0d1526] rounded border border-gray-300 px-3 py-2 text-base text-[#24b9dc]"
                value={value.toString()}
                onChangeText={onChange}
                returnKeyType="done"
                blurOnSubmit
                onSubmitEditing={Keyboard.dismiss}
            />
        </View>
    );

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            keyboardVerticalOffset={insets.top + HEADER_HEIGHT}
        >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
                <View className="flex-1 bg-[#020817]">
                    {/* Header */}
                    <View
                        style={{ paddingTop: insets.top }}
                        className="bg-[#24d4eb] px-4 pb-4 flex-row items-center gap-3"
                    >
                        <Pressable onPress={() => router.back()} className="p-2 rounded-full">
                            <ArrowLeft color="black" size={20} />
                        </Pressable>
                        <View>
                            <Text className="text-[#020817] text-xl font-bold">
                                {editingId ? "Edit Game" : "Add New Game"}
                            </Text>
                            <Text className="text-[#020817] text-sm">
                                {editingId ? "Update your basketball stats" : "Record your basketball stats"}
                            </Text>
                        </View>
                    </View>

                    {/* Body */}
                    <ScrollView
                        className="bg-[#020817]"
                        keyboardShouldPersistTaps="handled"
                        keyboardDismissMode="on-drag"
                        contentContainerStyle={{ paddingBottom: insets.bottom + 140 }}
                    >
                        {/* Date Input */}
                        <View className="bg-[#131926] m-3 p-4 rounded shadow">
                            <Text className="mb-2 text-white font-medium">Game Date</Text>
                            <Pressable onPress={openDatePicker}>
                                <View className="border border-gray-300 rounded px-3 py-2">
                                    <Text className="text-white">{gameDate || "YYYY-MM-DD"}</Text>
                                </View>
                            </Pressable>
                        </View>

                        {/* Total Points */}
                        <View className="bg-[#131926] m-3 p-4 rounded shadow items-center">
                            <Text className="text-sm text-white">Total Points</Text>
                            <Text className="text-3xl text-[#24b9dc] font-bold">{totalPoints}</Text>
                        </View>

                        {/* Shooting Stats */}
                        <View className="bg-[#131926] m-3 p-4 rounded shadow">
                            <Text className="text-lg font-semibold mb-4 text-white">Shooting</Text>
                            <View className="flex-row flex-wrap justify-between">
                                {renderInput("2pm", "2-Point Made", stats.twoPointsMade, (v) =>
                                    handleStatChange("twoPointsMade", v)
                                )}
                                {renderInput("2pa", "2-Point Attempted", stats.twoPointsAttempted, (v) =>
                                    handleStatChange("twoPointsAttempted", v)
                                )}
                                {renderInput("3pm", "3-Point Made", stats.threePointsMade, (v) =>
                                    handleStatChange("threePointsMade", v)
                                )}
                                {renderInput("3pa", "3-Point Attempted", stats.threePointsAttempted, (v) =>
                                    handleStatChange("threePointsAttempted", v)
                                )}
                                {renderInput("ftm", "Free Throws Made", stats.freeThrowsMade, (v) =>
                                    handleStatChange("freeThrowsMade", v)
                                )}
                                {renderInput("fta", "Free Throws Attempted", stats.freeThrowsAttempted, (v) =>
                                    handleStatChange("freeThrowsAttempted", v)
                                )}
                            </View>
                        </View>

                        {/* Other Stats */}
                        <View className="bg-[#131926] m-3 p-4 rounded shadow">
                            <Text className="text-lg font-semibold mb-4 text-white">Other Stats</Text>
                            <View className="flex-row flex-wrap justify-between">
                                {renderInput("reb", "Rebounds", stats.rebounds, (v) =>
                                    handleStatChange("rebounds", v)
                                )}
                                {renderInput("ast", "Assists", stats.assists, (v) =>
                                    handleStatChange("assists", v)
                                )}
                                {renderInput("stl", "Steals", stats.steals, (v) =>
                                    handleStatChange("steals", v)
                                )}
                                {renderInput("blk", "Blocks", stats.blocks, (v) =>
                                    handleStatChange("blocks", v)
                                )}
                                {renderInput("to", "Turnovers", stats.turnovers, (v) =>
                                    handleStatChange("turnovers", v)
                                )}
                                {renderInput("min", "Minutes Played", stats.minutesPlayed, (v) =>
                                    handleStatChange("minutesPlayed", v)
                                )}
                            </View>
                        </View>

                        {/* iOS date dialog */}
                        <Portal>
                            <Dialog visible={showIOSPicker} onDismiss={() => setShowIOSPicker(false)}>
                                <Dialog.Title>Select date</Dialog.Title>
                                <Dialog.Content>
                                    <DateTimePicker
                                        value={tempDate}
                                        mode="date"
                                        display="spinner"
                                        onChange={(_, selected) => {
                                            if (selected) setTempDate(selected);
                                        }}
                                        maximumDate={new Date(2100, 0, 1)}
                                        minimumDate={new Date(2000, 0, 1)}
                                    />
                                </Dialog.Content>
                                <Dialog.Actions>
                                    <Button onPress={() => setShowIOSPicker(false)}>Cancel</Button>
                                    <Button
                                        onPress={() => {
                                            setGameDate(formatYMD(tempDate));
                                            setShowIOSPicker(false);
                                        }}
                                    >
                                        Done
                                    </Button>
                                </Dialog.Actions>
                            </Dialog>
                        </Portal>
                    </ScrollView>

                    {/* Sticky Footer Buttons */}
                    <View
                        style={{
                            paddingHorizontal: 8,
                            paddingTop: 8,
                            paddingBottom: insets.bottom + 8,
                            backgroundColor: "#020817",
                        }}
                    >
                        <Button
                            mode="outlined"
                            textColor="white"
                            buttonColor="#020817"
                            onPress={() =>
                                router.push({
                                    pathname: "/shot-chart",
                                    params: {
                                        stats: JSON.stringify({
                                            id: editingId ?? Date.now().toString(),
                                            date: gameDate,
                                            ...stats,
                                            shots,
                                        }),
                                        gameDate,
                                        shots: JSON.stringify(shots),
                                    },
                                })
                            }
                        >
                            Add Shot Chart (Optional)
                        </Button>

                        <Button
                            mode="contained"
                            onPress={handleSave}
                            style={{ marginTop: 8, backgroundColor: "#24d4eb" }}
                            textColor="#020817"
                        >
                            {editingId ? "Update Game" : "Save Game"}
                        </Button>
                    </View>
                </View>
            </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
    );
};

export default AddGame;
