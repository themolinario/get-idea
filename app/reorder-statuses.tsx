import { useCallback } from "react";
import { View, Text, Pressable, PlatformColor } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import { useStorage } from "@/hooks/use-storage";
import type { Project } from "@/utils/types";

export default function ReorderStatusesSheet() {
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const [projects, setProjects] = useStorage<Project[]>("projects", []);

  const project = projects.find((p) => p.id === projectId);
  const statuses = project?.statuses ?? [];

  const move = useCallback(
    (index: number, direction: -1 | 1) => {
      const target = index + direction;
      if (target < 0 || target >= statuses.length) return;

      const next = [...statuses];
      [next[index], next[target]] = [next[target], next[index]];

      setProjects(
        projects.map((p) =>
          p.id === projectId ? { ...p, statuses: next } : p
        )
      );

      if (process.env.EXPO_OS === "ios") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    },
    [statuses, projects, projectId, setProjects]
  );

  if (!project) return null;

  return (
    <View style={{ flex: 1, padding: 24, gap: 20 }}>
      <Text
        style={{
          fontSize: 22,
          fontWeight: "700",
          color: PlatformColor("label"),
        }}
      >
        Reorder Statuses
      </Text>
      <View style={{ gap: 2 }}>
        {statuses.map((status, index) => (
          <View
            key={status.name}
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: PlatformColor("secondarySystemGroupedBackground"),
              padding: 14,
              borderTopLeftRadius: index === 0 ? 10 : 0,
              borderTopRightRadius: index === 0 ? 10 : 0,
              borderBottomLeftRadius: index === statuses.length - 1 ? 10 : 0,
              borderBottomRightRadius: index === statuses.length - 1 ? 10 : 0,
            }}
          >
            <View
              style={{
                width: 12,
                height: 12,
                borderRadius: 6,
                backgroundColor: status.color,
                marginRight: 12,
              }}
            />
            <Text
              style={{
                flex: 1,
                fontSize: 17,
                color: PlatformColor("label"),
              }}
            >
              {status.name}
            </Text>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Pressable
                onPress={() => move(index, -1)}
                disabled={index === 0}
                hitSlop={4}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: PlatformColor("tertiarySystemFill"),
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: index === 0 ? 0.3 : 1,
                }}
              >
                <Ionicons
                  name="chevron-up"
                  size={16}
                  color={PlatformColor("label")}
                />
              </Pressable>
              <Pressable
                onPress={() => move(index, 1)}
                disabled={index === statuses.length - 1}
                hitSlop={4}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: PlatformColor("tertiarySystemFill"),
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: index === statuses.length - 1 ? 0.3 : 1,
                }}
              >
                <Ionicons
                  name="chevron-down"
                  size={16}
                  color={PlatformColor("label")}
                />
              </Pressable>
            </View>
          </View>
        ))}
      </View>
      <Pressable
        onPress={() => router.back()}
        style={{
          backgroundColor: PlatformColor("systemBlue"),
          padding: 14,
          borderRadius: 12,
          borderCurve: "continuous",
          alignItems: "center",
        }}
      >
        <Text style={{ fontSize: 17, fontWeight: "600", color: "white" }}>
          Done
        </Text>
      </Pressable>
    </View>
  );
}
