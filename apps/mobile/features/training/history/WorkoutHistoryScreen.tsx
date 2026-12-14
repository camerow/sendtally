import { router } from "expo-router";
import React from "react";
import { Text, View } from "react-native";
import { colors, fonts } from "@sendtally/design/tokens";
import { useActivities, workoutHistory } from "@sendtally/features/activities";
import { formatNumber, t } from "@sendtally/features/i18n";
import { SessionBars } from "../../../components/SessionBars";
import { ScreenFrame } from "../../../components/ScreenFrame";
import { useApi } from "../../../lib/api";
import { Label } from "../components/Label";
import { useHangData } from "../data/HangDataContext";
import { LoadState } from "../data/LoadState";
import { useLibrary } from "../library/useLibrary";
import { HistoryEmpty } from "./HistoryEmpty";
import { HistoryHead } from "./HistoryHead";
import { MonthLog } from "./MonthLog";

export type WorkoutHistoryScreenProps = {
  id: string;
  /** The finished workout it was opened from, marked in the list. */
  current?: string;
};

/** A workout's one history view: its RPE each session against its target, then every session by month. */
export function WorkoutHistoryScreen({
  id,
  current,
}: WorkoutHistoryScreenProps): React.ReactElement | null {
  const { state, reload } = useLibrary();
  const activities = useActivities(useApi());
  const { model } = useHangData();
  if (state.status !== "ready")
    return <LoadState state={state} onRetry={() => void reload()} framed />;
  if (activities.state.status !== "ready")
    return <LoadState state={activities.state} onRetry={() => void activities.reload()} framed />;
  const workout = state.data.workout(id);
  if (workout === undefined) return null;
  const history = workoutHistory(activities.state.data, model, id, current).filter(
    (item) => item.kind !== "note"
  );
  const rated = [...history].reverse().flatMap((item) => (item.rpe === null ? [] : [item]));
  return (
    <ScreenFrame>
      <HistoryHead name={workout.name} />
      <View style={{ gap: 10 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
          <Label small color={colors.textSecondary}>
            {t("workouts.rpeEachSession")}
          </Label>
          {workout.targetRpe !== null && (
            <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary }}>
              {t("workouts.dashedTarget", { n: workout.targetRpe })}
            </Text>
          )}
        </View>
        {history.length === 0 ? (
          <HistoryEmpty body={t("workouts.noSessionsBody", { name: workout.name })} />
        ) : (
          <SessionBars
            values={rated.map((item) => item.rpe ?? 0)}
            label={(v) => formatNumber(v)}
            target={workout.targetRpe}
            max={10}
            from={rated[0]?.date}
            to={rated.at(-1)?.date}
            accessibilityLabel={t("workouts.rpeEachSession")}
          />
        )}
      </View>
      {history.length > 0 && (
        <MonthLog
          items={history}
          title={(item) => (item.meta === "" ? item.name : item.meta)}
          onOpen={(open) => router.push({ pathname: "/activity/[id]", params: { id: open } })}
        />
      )}
    </ScreenFrame>
  );
}
