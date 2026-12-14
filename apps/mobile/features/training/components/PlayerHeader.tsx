import React from "react";
import { Pressable, Text, View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { Icon } from "../../../components/Icon";
import { LiveClock } from "../../../components/LiveClock";
import { press } from "../../../lib/press";
import { LIVE_HEADER, MinimiseButton } from "../../../components/MinimiseButton";
import { type } from "../type";
import { formatNumber, t } from "@sendtally/features/i18n";
import { gymLine } from "@sendtally/features/workouts";
import { useRunWorkout } from "../library/useLibrary";
import { Description } from "./Description";
import { IconButton } from "./IconButton";

export type PlayerHeaderProps = {
  title: string;
  workoutId: string;
  /** When the player started, which its clock counts from. */
  startedAt: number;
  /** How much of the run is done, 0 to 1, as a bar under the header. */
  progress?: number;
  /** The workout has no exercises, so its description is the body and opens unfolded. */
  bare?: boolean;
  /** Where a workout with climbing in it is climbed, on its own line: "At Crux" or "Select a gym", which picks another. */
  gym?: { name: string | undefined; onPick: () => void } | undefined;
  /** Opens the run's Workout options sheet, from the ··· beside its clock. */
  onOptions?: () => void;
};

/**
 * One compact row on top of the sets player: minimise, the workout's name over its Target RPE,
 * the clock from Start and the run's ···, then a bar of how much is done.
 */
export function PlayerHeader({
  title,
  workoutId,
  startedAt,
  progress,
  bare = false,
  gym,
  onOptions,
}: PlayerHeaderProps): React.ReactElement {
  const workout = useRunWorkout(workoutId);
  const target =
    workout?.targetRpe == null
      ? null
      : t("common.targetRpe", { n: formatNumber(workout.targetRpe) });
  return (
    <View style={{ gap: 8 }}>
      <View style={[LIVE_HEADER, { marginHorizontal: -18, justifyContent: "space-between" }]}>
        <MinimiseButton color={colors.gunmetal} />
        <View style={{ flex: 1, alignItems: "center", minWidth: 0 }}>
          <Text
            accessibilityRole="header"
            numberOfLines={1}
            style={[type.bodyBold, { fontSize: 15, color: colors.gunmetal }]}
          >
            {title}
          </Text>
          {target !== null && (
            <Text style={[type.monoBold, { fontSize: 12, color: colors.gunmetal }]}>{target}</Text>
          )}
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingRight: 8 }}>
          <View
            style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.textMuted }}
          />
          <LiveClock
            elapsed={(now) => Math.max(0, Math.floor((now.getTime() - startedAt) / 1000))}
            style={[type.monoBold, { fontSize: 17, color: colors.gunmetal }]}
          />
          {onOptions !== undefined && (
            <IconButton
              icon="more"
              label={t("workouts.runOptions")}
              onPress={onOptions}
              color={colors.gunmetal}
              size={40}
              iconSize={20}
            />
          )}
        </View>
      </View>
      {progress !== undefined && (
        <View
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}
          style={{
            height: 3,
            borderRadius: 2,
            backgroundColor: colors.lineOnLight,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              width: `${Math.round(progress * 100)}%`,
              height: 3,
              backgroundColor: colors.gunmetal,
            }}
          />
        </View>
      )}
      {gym !== undefined && (
        <Pressable
          onPress={gym.onPick}
          accessibilityRole="button"
          accessibilityLabel={`${t("gyms.gym")}, ${gymLine(gym.name)}`}
          hitSlop={{ top: 12, bottom: 12 }}
          style={press({
            flexDirection: "row",
            alignItems: "center",
            gap: 2,
            alignSelf: "flex-start",
            paddingTop: 2,
          })}
        >
          <Text style={[type.mono, { fontSize: 13, color: colors.textSecondary }]}>
            {gymLine(gym.name)}
          </Text>
          <View style={{ transform: [{ rotate: "-90deg" }] }}>
            <Icon name="chevron" size={12} strokeWidth={2} color={colors.textSecondary} />
          </View>
        </Pressable>
      )}
      {bare && workout !== undefined && (
        <Description key={workoutId} text={workout.description} fold={3} startOpen />
      )}
    </View>
  );
}
