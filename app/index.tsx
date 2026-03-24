import { ScrollView, View, Text, Pressable, PlatformColor } from "react-native";
import { Link, Stack, router } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
} from "react-native-reanimated";
import { useStorage } from "@/hooks/use-storage";
import type { Project } from "@/utils/types";

export default function ProjectsScreen() {
  const [projects] = useStorage<Project[]>("projects", []);

  return (
    <>
      <Stack.Screen
        options={{
          title: "Projects",
          headerLargeTitle: true,
          headerRight: () => (
            <Pressable
              onPress={() => router.push("/new-project")}
              hitSlop={8}
              style={{
                backgroundColor: "transparent",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons
                name="add"
                size={24}
                color={PlatformColor("systemBlue")}
                style={{ textAlign: "center", transform: [{ translateX: 6 }] }}
              />
            </Pressable>
          ),
        }}
      />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: 16, gap: 12 }}
      >
        {projects.length === 0 ? (
          <View style={{ alignItems: "center", paddingTop: 80 }}>
            <Text
              style={{
                fontSize: 17,
                color: PlatformColor("secondaryLabel"),
              }}
            >
              No projects yet
            </Text>
            <Text
              style={{
                fontSize: 15,
                color: PlatformColor("tertiaryLabel"),
                marginTop: 4,
              }}
            >
              Tap + to create your first project
            </Text>
          </View>
        ) : null}
        {projects.map((project) => (
          <Animated.View
            key={project.id}
            entering={FadeIn}
            exiting={FadeOut}
            layout={LinearTransition}
          >
            <Link href={`/project/${project.id}`} asChild>
              <Pressable
                style={{
                  backgroundColor: PlatformColor(
                    "secondarySystemGroupedBackground"
                  ),
                  padding: 16,
                  borderRadius: 12,
                  borderCurve: "continuous",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
                }}
              >
                <Text
                  style={{
                    fontSize: 17,
                    fontWeight: "600",
                    color: PlatformColor("label"),
                  }}
                >
                  {project.name}
                </Text>
                <Text
                  style={{
                    fontSize: 13,
                    color: PlatformColor("secondaryLabel"),
                    marginTop: 4,
                  }}
                >
                  {project.statuses.length} statuses
                </Text>
              </Pressable>
            </Link>
          </Animated.View>
        ))}
      </ScrollView>
    </>
  );
}
