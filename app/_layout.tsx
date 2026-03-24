import { Stack } from "expo-router/stack";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <>
      <Stack
        screenOptions={{
          headerBackButtonDisplayMode: "minimal",
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            title: "Projects",
            headerLargeTitle: true,
          }}
        />
        <Stack.Screen
          name="project/[id]"
          options={{
            title: "",
          }}
        />
        <Stack.Screen
          name="idea/[id]"
          options={{
            title: "Idea",
          }}
        />
        <Stack.Screen
          name="new-project"
          options={{
            presentation: "formSheet",
            sheetAllowedDetents: [0.35],
            sheetGrabberVisible: true,
            headerShown: false,
            contentStyle: { backgroundColor: "transparent" },
          }}
        />
        <Stack.Screen
          name="new-idea"
          options={{
            presentation: "formSheet",
            sheetAllowedDetents: [0.5],
            sheetGrabberVisible: true,
            headerShown: false,
            contentStyle: { backgroundColor: "transparent" },
          }}
        />
        <Stack.Screen
          name="new-status"
          options={{
            presentation: "formSheet",
            sheetAllowedDetents: [0.55],
            sheetGrabberVisible: true,
            headerShown: false,
            contentStyle: { backgroundColor: "transparent" },
          }}
        />
        <Stack.Screen
          name="reorder-statuses"
          options={{
            presentation: "formSheet",
            sheetAllowedDetents: [0.6],
            sheetGrabberVisible: true,
            headerShown: false,
            contentStyle: { backgroundColor: "transparent" },
          }}
        />
      </Stack>
      <StatusBar style="dark" />
    </>
  );
}
