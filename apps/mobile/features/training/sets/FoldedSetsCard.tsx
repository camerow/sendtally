import React from "react";
import { Pressable, Text, View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { Icon } from "../../../components/Icon";
import { pressRow } from "../../../lib/press";
import { type } from "../type";
import { ProgressRing } from "./ProgressRing";

export type FoldedSetsCardProps = {
  name: string;
  /** What it did, "5 × 5 · 135 lb", or that it was skipped. */
  line: string;
  /** Every set ticked: a filled tick in its ring. */
  done: boolean;
  onOpen: () => void;
  /** In the run: how much of it is done, as the ring ahead of its name. Without it, a chevron opens it. */
  progress?: number;
  /** In the run: the rest after it, "Rest 2:00". */
  rest?: string;
};

/** An exercise folded to one flat row: ring or chevron, name and one line; a tap opens it. */
export function FoldedSetsCard({
  name,
  line,
  done,
  onOpen,
  progress,
  rest,
}: FoldedSetsCardProps): React.ReactElement {
  const run = progress !== undefined;
  return (
    <Pressable
      onPress={onOpen}
      accessibilityRole="button"
      accessibilityLabel={`${t("workouts.openExercise", { name })}, ${line}`}
      accessibilityState={{ expanded: false }}
      style={pressRow({
        minHeight: 56,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: colors.lineOnLight,
      })}
    >
      {run && <ProgressRing share={done ? 1 : progress} />}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[type.bodyBold, { fontSize: 16, color: colors.gunmetal }]}>{name}</Text>
        <Text style={[type.body, { fontSize: 13, color: colors.textSecondary }]}>{line}</Text>
      </View>
      {rest !== undefined && !done && (
        <Text style={[type.mono, { fontSize: 12, color: colors.textSecondary }]}>{rest}</Text>
      )}
      {!run && (
        <View style={{ transform: [{ rotate: "90deg" }] }}>
          <Icon name="chevron" size={16} strokeWidth={2} color={colors.textMuted} />
        </View>
      )}
    </Pressable>
  );
}
