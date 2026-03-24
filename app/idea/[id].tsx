import { useState, useEffect } from "react";
import {
  ScrollView,
  View,
  Text,
  TextInput,
  Pressable,
  PlatformColor,
} from "react-native";
import { useLocalSearchParams, Stack, router } from "expo-router";
import * as Haptics from "expo-haptics";
import { useStorage } from "@/hooks/use-storage";
import type { Idea, Project } from "@/utils/types";

export default function IdeaDetail() {
  const { id, projectId } = useLocalSearchParams<{
    id: string;
    projectId: string;
  }>();
  const [ideas, setIdeas] = useStorage<Idea[]>(`ideas:${projectId}`, []);
  const [projects] = useStorage<Project[]>("projects", []);
  const idea = ideas.find((i) => i.id === id);
  const project = projects.find((p) => p.id === projectId);

  const [title, setTitle] = useState(idea?.title ?? "");
  const [description, setDescription] = useState(idea?.description ?? "");

  useEffect(() => {
    if (idea) {
      setTitle(idea.title);
      setDescription(idea.description);
    }
  }, [idea?.id]);

  const handleSave = () => {
    if (!idea) return;
    setIdeas(
      ideas.map((i) =>
        i.id === id
          ? { ...i, title: title.trim() || i.title, description: description.trim() }
          : i
      )
    );
  };

  const handleDelete = () => {
    setIdeas(ideas.filter((i) => i.id !== id));
    if (process.env.EXPO_OS === "ios") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
    router.back();
  };

  if (!idea) return null;

  return (
    <>
      <Stack.Screen options={{ title: "Idea" }} />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: 20, gap: 20 }}
      >
        <View style={{ gap: 6 }}>
          <Text
            style={{
              fontSize: 13,
              fontWeight: "600",
              color: PlatformColor("secondaryLabel"),
              textTransform: "uppercase",
              letterSpacing: 0.5,
            }}
          >
            Title
          </Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            onBlur={handleSave}
            style={{
              fontSize: 17,
              padding: 14,
              borderRadius: 10,
              borderCurve: "continuous",
              backgroundColor: PlatformColor("tertiarySystemFill"),
              color: PlatformColor("label"),
            }}
          />
        </View>
        <View style={{ gap: 6 }}>
          <Text
            style={{
              fontSize: 13,
              fontWeight: "600",
              color: PlatformColor("secondaryLabel"),
              textTransform: "uppercase",
              letterSpacing: 0.5,
            }}
          >
            Description
          </Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            onBlur={handleSave}
            multiline
            textAlignVertical="top"
            style={{
              fontSize: 17,
              padding: 14,
              borderRadius: 10,
              borderCurve: "continuous",
              backgroundColor: PlatformColor("tertiarySystemFill"),
              color: PlatformColor("label"),
              minHeight: 120,
            }}
          />
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            paddingTop: 4,
          }}
        >
          <View
            style={{
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: 6,
              borderCurve: "continuous",
              backgroundColor: PlatformColor("tertiarySystemFill"),
            }}
          >
            <Text
              style={{
                fontSize: 13,
                fontWeight: "500",
                color: PlatformColor("secondaryLabel"),
              }}
            >
              {idea.status}
            </Text>
          </View>
        </View>
        <Pressable
          onPress={handleDelete}
          style={{
            padding: 14,
            borderRadius: 12,
            borderCurve: "continuous",
            alignItems: "center",
            marginTop: 20,
          }}
        >
          <Text
            style={{
              fontSize: 17,
              fontWeight: "500",
              color: PlatformColor("systemRed"),
            }}
          >
            Delete Idea
          </Text>
        </Pressable>
      </ScrollView>
    </>
  );
}
