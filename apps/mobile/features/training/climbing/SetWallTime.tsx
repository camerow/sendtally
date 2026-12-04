import React from "react";
import { Text, View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { elapsedClock } from "@sendtally/features/sessions";
import { TimeField } from "../../../components/TimeField";
import { type } from "../type";

/** A climbing set's time on the wall stays under four hours. */
const WALL_TIME_MAX = 4 * 3600 - 1;

export type SetWallTimeProps = {
  set: number;
  /** Seconds on the wall. */
  value: number;
  /** The set's planned time, read after the field. */
  targetS?: number | undefined;
  onChange: (seconds: number) => void;
};

/** An ended timed climbing set's time on the wall, typed in its line to correct it, in the run and the review alike. */
export function SetWallTime({
  set,
  value,
  targetS,
  onChange,
}: SetWallTimeProps): React.ReactElement {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <TimeField
        compact
        label={t("workouts.dose.time")}
        accessibilityLabel={`${t("tally.setLabel", { set })} · ${t("workouts.dose.time")}`}
        value={value}
        min={0}
        max={WALL_TIME_MAX}
        onChange={onChange}
      />
      {targetS !== undefined && (
        <Text style={[type.mono, { fontSize: 13, color: colors.textSecondary }]}>
          {t("activities.holdOf", { time: elapsedClock(targetS) })}
        </Text>
      )}
    </View>
  );
}
