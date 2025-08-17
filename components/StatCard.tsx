import React from "react";
import { View, Text } from "react-native";

interface StatCardProps {
    title: string;
    value: string | number;
    subtitle?: string;
    variant?: "default" | "highlight";
    className?: string;
}

export const StatCard = ({
    title,
    value,
    subtitle,
    variant = "default",
    className = "",
}: StatCardProps) => {
    const ringClass = variant === "highlight" ? "ring-2 ring-blue-500/20" : "";
    const valueColorClass = variant === "highlight" ? "text-blue-600" : "text-black";

    return (
        <View
            className={`rounded-xl bg-[#1b1f28] shadow-md p-4 border-[#315b70] border shadow-[#315b70] items-center ${ringClass} ${className}`}
        >
            <Text className="text-sm text-white font-medium">{title}</Text>
            <Text className={`text-2xl text-[#26c5e8] font-bold ${valueColorClass}`}>{value}</Text>
            {subtitle && (
                <Text className="text-xs text-gray-400">{subtitle}</Text>
            )}
        </View>
    );
};
