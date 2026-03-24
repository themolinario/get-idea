import { useState } from "react";
import { View, Text, TextInput, Pressable, PlatformColor } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { useStorage } from "@/hooks/use-storage";
import type { Project } from "@/utils/types";

export default function NewProjectSheet() {
  const [name, setName] = useState("");
  const [projects, setProjects] = useStorage<Project[]>("projects", []);

  const handleCreate = () => {
    if (!name.trim()) return;
    const newProject: Project = {
      id: Date.now().toString(),
      name: name.trim(),
      statuses: [
        { name: "Scratch", color: "#8E8E93" },
        { name: "In Progress", color: "#FF9500" },
        { name: "Done", color: "#34C759" },
      ],
      createdAt: Date.now(),
    };
    setProjects([...projects, newProject]);
    if (process.env.EXPO_OS === "ios") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    router.back();
  };

  return (
    <View style={{ flex: 1, padding: 24, gap: 20 }}>
      <Text
        style={{
          fontSize: 22,
          fontWeight: "700",
          color: PlatformColor("label"),
        }}
      >
        New Project
      </Text>
      <TextInput
        placeholder="Project name"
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
      <Pressable
        onPress={handleCreate}
        disabled={!name.trim()}
        style={{
          backgroundColor: name.trim()
            ? PlatformColor("systemBlue")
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
            color: name.trim() ? "white" : PlatformColor("tertiaryLabel"),
          }}
        >
          Create
        </Text>
      </Pressable>
    </View>
  );
}
