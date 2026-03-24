import { useState } from "react";
import { View, Text, TextInput, Pressable, PlatformColor } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import { useStorage } from "@/hooks/use-storage";
import type { Idea } from "@/utils/types";

export default function NewIdeaSheet() {
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [ideas, setIdeas] = useStorage<Idea[]>(`ideas:${projectId}`, []);

  const handleCreate = () => {
    if (!title.trim()) return;
    const newIdea: Idea = {
      id: Date.now().toString(),
      projectId: projectId!,
      title: title.trim(),
      description: description.trim(),
      status: "Scratch",
      createdAt: Date.now(),
    };
    setIdeas([...ideas, newIdea]);
    if (process.env.EXPO_OS === "ios") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    router.back();
  };

  return (
    <View style={{ flex: 1, padding: 24, gap: 16 }}>
      <Text
        style={{
          fontSize: 22,
          fontWeight: "700",
          color: PlatformColor("label"),
        }}
      >
        New Idea
      </Text>
      <TextInput
        placeholder="Title"
        placeholderTextColor={PlatformColor("placeholderText")}
        value={title}
        onChangeText={setTitle}
        autoFocus
        style={{
          fontSize: 17,
          padding: 14,
          borderRadius: 10,
          borderCurve: "continuous",
          backgroundColor: PlatformColor("tertiarySystemFill"),
          color: PlatformColor("label"),
        }}
      />
      <TextInput
        placeholder="Description (optional)"
        placeholderTextColor={PlatformColor("placeholderText")}
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={3}
        textAlignVertical="top"
        style={{
          fontSize: 17,
          padding: 14,
          borderRadius: 10,
          borderCurve: "continuous",
          backgroundColor: PlatformColor("tertiarySystemFill"),
          color: PlatformColor("label"),
          minHeight: 80,
        }}
      />
      <Pressable
        onPress={handleCreate}
        disabled={!title.trim()}
        style={{
          backgroundColor: title.trim()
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
            color: title.trim() ? "white" : PlatformColor("tertiaryLabel"),
          }}
        >
          Create
        </Text>
      </Pressable>
    </View>
  );
}
