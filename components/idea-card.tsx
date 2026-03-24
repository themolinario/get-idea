import { Text } from "react-native";
import { router } from "expo-router";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
  FadeIn,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import type { Idea } from "@/utils/types";

interface IdeaCardProps {
  idea: Idea;
  onDrop: (ideaId: string, absoluteY: number) => void;
  onHover: (absoluteY: number) => void;
  onDragEnd: () => void;
}

export function IdeaCard({ idea, onDrop, onHover, onDragEnd }: IdeaCardProps) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(1);
  const zIdx = useSharedValue(1);

  const handleTap = () => {
    router.push(`/idea/${idea.id}?projectId=${idea.projectId}`);
  };

  const triggerHaptic = () => {
    if (process.env.EXPO_OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  };

  const tap = Gesture.Tap().onEnd(() => {
    runOnJS(handleTap)();
  });

  const pan = Gesture.Pan()
    .activateAfterLongPress(400)
    .onStart(() => {
      scale.value = withSpring(1.08);
      zIdx.value = 100;
      runOnJS(triggerHaptic)();
    })
    .onUpdate((e) => {
      translateX.value = e.translationX;
      translateY.value = e.translationY;
      runOnJS(onHover)(e.absoluteY);
    })
    .onEnd((e) => {
      runOnJS(onDrop)(idea.id, e.absoluteY);
      translateX.value = 0;
      translateY.value = 0;
      scale.value = withSpring(1);
      zIdx.value = 1;
      runOnJS(onDragEnd)();
    });

  const composed = Gesture.Exclusive(pan, tap);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
    zIndex: zIdx.value,
  }));

  return (
    <GestureDetector gesture={composed}>
      <Animated.View
        entering={FadeIn.duration(200)}
        style={[
          {
            backgroundColor: "#FFFFFF",
            padding: 10,
            borderRadius: 10,
            borderCurve: "continuous",
            minWidth: 100,
            maxWidth: 160,
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          },
          animatedStyle,
        ]}
      >
        <Text
          style={{
            fontSize: 15,
            fontWeight: "500",
            color: "#000000",
          }}
          numberOfLines={2}
        >
          {idea.title}
        </Text>
        {idea.description ? (
          <Text
            style={{
              fontSize: 12,
              color: "#8E8E93",
              marginTop: 2,
            }}
            numberOfLines={1}
          >
            {idea.description}
          </Text>
        ) : null}
      </Animated.View>
    </GestureDetector>
  );
}
