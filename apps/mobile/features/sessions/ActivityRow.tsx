import React from "react";
import { Text } from "react-native";
import type { Activity } from "@sendtally/api-client";
import { activityAt, activityEffortLabel, activityMetaLabel } from "@sendtally/features/activities";
import { sessionDay } from "@sendtally/features/sessions";
import { LogRow, rowMeta } from "../../components/LogRow";
import { SESSION_ROW_HEIGHT } from "./SessionRow";

/** Other training carries no tags, so it is one plain row tall before any block line. */
export const ACTIVITY_ROW_HEIGHT = SESSION_ROW_HEIGHT;

export type ActivityRowProps = {
  activity: Activity;
  onPress: () => void;
  inset?: boolean;
  divider?: boolean;
  /** "Winter base · W4" when it ran one of a block's workouts. */
  blockTag?: string;
};

/** A strength, mobility, run or other session in the log, on the log's one row grid. */
export function ActivityRow({
  activity,
  onPress,
  inset = false,
  divider = true,
  blockTag,
}: ActivityRowProps): React.ReactElement {
  const { weekday, day } = sessionDay({ start_at: activityAt(activity) });
  const meta = activityMetaLabel(activity);
  const effort = activityEffortLabel(activity);
  return (
    <LogRow
      weekday={weekday}
      day={day}
      title={activity.title}
      sub={meta}
      rpe={activity.rpe}
      onPress={onPress}
      accessibilityLabel={[activity.title, `${weekday} ${day}`, meta, blockTag ?? null, effort]
        .filter((part) => part !== null)
        .join(", ")}
      inset={inset}
      divider={divider}
    >
      {blockTag !== undefined && (
        <Text numberOfLines={1} style={rowMeta}>
          {blockTag}
        </Text>
      )}
    </LogRow>
  );
}
