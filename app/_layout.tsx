import "../global.css"
import { Stack } from "expo-router";
import { verifyInstallation } from "nativewind";
import { PaperProvider } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Layout() {
    verifyInstallation();

    return (
        <PaperProvider>
            <SafeAreaView className="flex-1 bg-black">
                <Stack screenOptions={{ headerShown: false }} />
            </SafeAreaView>
        </PaperProvider>
    );
}
