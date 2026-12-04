import React from "react";
import { View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { t } from "@sendtally/features/i18n";
import { HangIcon } from "../components/HangIcon";

export type LineHandleProps = {
  /** The line's place, from 1. */
  n: number;
  color: string;
  onStart: () => void;
  onMove: (dy: number) => void;
  onDrop: () => void;
  onCancel: () => void;
  /** Moves the line one place, for a screen reader's actions. */
  onStep: (by: -1 | 1) => void;
};

/** A line's grip: held and dragged, the line follows it to a new place. */
export function LineHandle({
  n,
  color,
  onStart,
  onMove,
  onDrop,
  onCancel,
  onStep,
}: LineHandleProps): React.ReactElement {
  const pan = Gesture.Pan()
    .withTestId(`checklist-line-drag-${n}`)
    .runOnJS(true)
    .minDistance(0)
    .onStart(onStart)
    .onUpdate(({ translationY }) => onMove(translationY))
    .onEnd((_, success) => (success ? onDrop() : onCancel()));
  return (
    <GestureDetector gesture={pan}>
      <View
        accessible
        accessibilityLabel={t("workouts.moveLine", { n })}
        accessibilityActions={[
          { name: "moveUp", label: t("workouts.moveUpShort") },
          { name: "moveDown", label: t("workouts.moveDownShort") },
        ]}
        onAccessibilityAction={({ nativeEvent }) =>
          onStep(nativeEvent.actionName === "moveUp" ? -1 : 1)
        }
        hitSlop={4}
        style={{ width: 36, height: 44, alignItems: "center", justifyContent: "center" }}
      >
        <HangIcon name="drag" color={color} size={18} strokeWidth={2.2} />
      </View>
    </GestureDetector>
  );
}
