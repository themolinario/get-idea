import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  PlatformColor,
  ScrollView,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import { useStorage } from "@/hooks/use-storage";
import type { Project } from "@/utils/types";

const PRESET_COLORS = [
  "#FF3B30",
  "#FF9500",
  "#FFCC00",
  "#34C759",
  "#00C7BE",
  "#30B0C7",
  "#007AFF",
  "#5856D6",
  "#AF52DE",
  "#FF2D55",
  "#A2845E",
  "#8E8E93",
];

export default function NewStatusSheet() {
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const [name, setName] = useState("");
  const [color, setColor] = useState(PRESET_COLORS[5]);
  const [projects, setProjects] = useStorage<Project[]>("projects", []);

  const project = projects.find((p) => p.id === projectId);
  const duplicate =
    project?.statuses.some((s) =>
      (typeof s === "string" ? s : s.name) === name.trim()
    ) ?? false;

  const handleCreate = () => {
    if (!name.trim() || !project || duplicate) return;
    setProjects(
      projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              statuses: [...p.statuses, { name: name.trim(), color }],
            }
          : p
      )
    );
    if (process.env.EXPO_OS === "ios") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    router.back();
  };

  const valid = name.trim() && !duplicate;

  return (
    <View style={{ flex: 1, padding: 24, gap: 20 }}>
      <Text
        style={{
          fontSize: 22,
          fontWeight: "700",
          color: PlatformColor("label"),
        }}
      >
        New Status
      </Text>
      <TextInput
        placeholder="Status name"
        placeholderTextColor={PlatformColor("placeholderText")}
        value={name}
        onChangeText={setName}
        autoFocus
        returnKeyType="done"
        onSubmitEditing={handleCreate}
        style={{
          fontSize: 17,
          padding: 14,
          borderRadius: 10,
          borderCurve: "continuous",
          backgroundColor: PlatformColor("tertiarySystemFill"),
          color: PlatformColor("label"),
        }}
      />
      {duplicate ? (
        <Text style={{ fontSize: 13, color: PlatformColor("systemRed") }}>
          A status with this name already exists
        </Text>
      ) : null}
      <View style={{ gap: 8 }}>
        <Text
          style={{
            fontSize: 13,
            fontWeight: "600",
            color: PlatformColor("secondaryLabel"),
            textTransform: "uppercase",
            letterSpacing: 0.5,
          }}
        >
          Color
        </Text>
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 10,
          }}
        >
          {PRESET_COLORS.map((c) => (
            <Pressable
              key={c}
              onPress={() => setColor(c)}
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: c,
                borderWidth: color === c ? 3 : 0,
                borderColor: "#FFFFFF",
                boxShadow:
                  color === c
                    ? `0 0 0 2px ${c}`
                    : "0 1px 2px rgba(0,0,0,0.15)",
              }}
            />
          ))}
        </View>
      </View>
      <Pressable
        onPress={handleCreate}
        disabled={!valid}
        style={{
          backgroundColor: valid
            ? color
            : PlatformColor("tertiarySystemFill"),
          padding: 14,
          borderRadius: 12,
          borderCurve: "continuous",
          alignItems: "center",
        }}
      >
        <Text
          style={{
            fontSize: 17,
            fontWeight: "600",
            color: valid ? "white" : PlatformColor("tertiaryLabel"),
          }}
        >
          Create
        </Text>
      </Pressable>
    </View>
  );
}
