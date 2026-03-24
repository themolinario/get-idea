import { useRef, useCallback, useState } from "react";
import {
  View,
  Text,
  Pressable,
  PlatformColor,
  ScrollView,
  Modal,
  useWindowDimensions,
} from "react-native";
import { useLocalSearchParams, router, Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { LinearTransition } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as Haptics from "expo-haptics";
import { useStorage } from "@/hooks/use-storage";
import { IdeaCard } from "@/components/idea-card";
import type { Project, Idea } from "@/utils/types";

const MIN_SECTION_HEIGHT = 200;

export default function ProjectBoard() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [projects] = useStorage<Project[]>("projects", []);
  const [ideas, setIdeas] = useStorage<Idea[]>(`ideas:${id}`, []);
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();

  const rawProject = projects.find((p) => p.id === id);

  // Migrate old string[] statuses to Status[] format
  const project = rawProject
    ? {
        ...rawProject,
        statuses: rawProject.statuses.map((s) =>
          typeof s === "string"
            ? {
                name: s,
                color:
                  s === "Scratch"
                    ? "#8E8E93"
                    : s === "In Progress"
                      ? "#FF9500"
                      : s === "Done"
                        ? "#34C759"
                        : "#007AFF",
              }
            : s
        ),
      }
    : null;

  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });
  const menuButtonRef = useRef<View>(null);
  const [hoveredStatus, setHoveredStatus] = useState<string | null>(null);

  const sectionPositions = useRef<
    Map<string, { y: number; height: number }>
  >(new Map());
  const scrollViewY = useRef(0);
  const scrollOffset = useRef(0);
  const scrollViewRef = useRef<ScrollView>(null);

  const sectionHeight = Math.max(
    MIN_SECTION_HEIGHT,
    Math.floor((screenHeight - 100) / (project?.statuses.length ?? 3))
  );

  const handleDrop = useCallback(
    (ideaId: string, absoluteY: number) => {
      const contentY = absoluteY - scrollViewY.current + scrollOffset.current;
      let targetStatus: string | null = null;

      for (const [status, pos] of sectionPositions.current) {
        if (contentY >= pos.y && contentY < pos.y + pos.height) {
          targetStatus = status;
          break;
        }
      }

      if (targetStatus) {
        setIdeas(
          ideas.map((idea) =>
            idea.id === ideaId ? { ...idea, status: targetStatus! } : idea
          )
        );
        if (process.env.EXPO_OS === "ios") {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
      }
      setHoveredStatus(null);
    },
    [ideas, setIdeas]
  );

  const handleHover = useCallback((absoluteY: number) => {
    const contentY = absoluteY - scrollViewY.current + scrollOffset.current;
    for (const [status, pos] of sectionPositions.current) {
      if (contentY >= pos.y && contentY < pos.y + pos.height) {
        setHoveredStatus(status);
        return;
      }
    }
    setHoveredStatus(null);
  }, []);

  const handleDragEnd = useCallback(() => {
    setHoveredStatus(null);
  }, []);

  if (!project) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack.Screen
        options={{
          title: project.name,
          headerRightContainerStyle: { paddingRight: 0, right: -16 },
          headerRight: () => (
            <Pressable
              ref={menuButtonRef}
              onPress={() => {
                menuButtonRef.current?.measureInWindow((x, y, w, h) => {
                  setMenuPosition({ x: x + w, y: y + h + 8 });
                  setMenuOpen(true);
                });
              }}
              hitSlop={8}
              style={{
                backgroundColor: "transparent",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons
                name="menu"
                size={22}
                color={PlatformColor("systemBlue")}
                style={{ textAlign: "center", transform: [{ translateX: 6 }] }}
              />
            </Pressable>
          ),
        }}
      />
      <ScrollView
        ref={scrollViewRef}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingBottom: insets.bottom }}
        onLayout={(e) => {
          (e.target as unknown as View).measureInWindow(
            (_x: number, y: number) => {
              scrollViewY.current = y;
            }
          );
        }}
        onScroll={(e) => {
          scrollOffset.current = e.nativeEvent.contentOffset.y;
        }}
        scrollEventThrottle={16}
      >
        {project.statuses.map((status) => {
          const statusIdeas = ideas.filter((i) => i.status === status.name);
          const isHovered = hoveredStatus === status.name;
          const bgColor = isHovered
            ? status.color + "30"
            : status.color + "12";

          return (
            <Animated.View
              key={status.name}
              layout={LinearTransition}
              onLayout={(e) => {
                const { y, height } = e.nativeEvent.layout;
                sectionPositions.current.set(status.name, { y, height });
              }}
              style={{
                minHeight: sectionHeight,
                backgroundColor: bgColor,
                padding: 12,
                gap: 8,
                borderBottomWidth: 0.5,
                borderBottomColor: "rgba(0,0,0,0.08)",
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                  minHeight: 24,
                }}
              >
                <View
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 5,
                    backgroundColor: status.color,
                  }}
                />
                <Text
                  style={{
                    fontSize: 15,
                    fontWeight: "700",
                    color: "#000000",
                    textTransform: "uppercase",
                    letterSpacing: 0.5,
                  }}
                >
                  {status.name}
                </Text>
                <Text
                  style={{
                    fontSize: 14,
                    color: "#8E8E93",
                    fontWeight: "500",
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  {statusIdeas.length}
                </Text>
              </View>
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: 8,
                }}
              >
                {statusIdeas.map((idea) => (
                  <IdeaCard
                    key={idea.id}
                    idea={idea}
                    onDrop={handleDrop}
                    onHover={handleHover}
                    onDragEnd={handleDragEnd}
                  />
                ))}
              </View>
            </Animated.View>
          );
        })}
      </ScrollView>
      <Modal
        visible={menuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}
      >
        <Pressable
          style={{ flex: 1 }}
          onPress={() => setMenuOpen(false)}
        >
          <View
            style={{
              position: "absolute",
              top: menuPosition.y,
              right: 16,
              backgroundColor: PlatformColor("systemBackground"),
              borderRadius: 12,
              borderCurve: "continuous",
              boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
              minWidth: 200,
              overflow: "hidden",
            }}
          >
            {[
              { label: "New Idea", icon: "bulb-outline" as const, action: () => router.push(`/new-idea?projectId=${id}`) },
              { label: "New Status", icon: "flag-outline" as const, action: () => router.push(`/new-status?projectId=${id}`) },
              { label: "Reorder Statuses", icon: "swap-vertical-outline" as const, action: () => router.push(`/reorder-statuses?projectId=${id}`) },
            ].map((item, i) => (
              <Pressable
                key={item.label}
                onPress={() => {
                  setMenuOpen(false);
                  item.action();
                }}
                style={({ pressed }) => ({
                  flexDirection: "row",
                  alignItems: "center",
                  padding: 14,
                  gap: 12,
                  backgroundColor: pressed
                    ? PlatformColor("tertiarySystemFill")
                    : "transparent",
                  borderTopWidth: i > 0 ? 0.5 : 0,
                  borderTopColor: "rgba(0,0,0,0.1)",
                })}
              >
                <Ionicons
                  name={item.icon}
                  size={20}
                  color={PlatformColor("label")}
                />
                <Text
                  style={{
                    fontSize: 16,
                    color: PlatformColor("label"),
                  }}
                >
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </GestureHandlerRootView>
  );
}
