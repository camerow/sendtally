import { router } from "expo-router";
import React from "react";
import { View } from "react-native";
import { toUnit, type WeightUnit } from "@sendtally/core/hang";
import { exerciseItems, useActivities, useWeightUnit } from "@sendtally/features/activities";
import { exerciseLabel, metricText } from "@sendtally/features/exercises";
import { loadChange, shortDate } from "@sendtally/features/hang";
import { formatNumber, t } from "@sendtally/features/i18n";
import {
  exerciseKey,
  useExerciseSeries,
  useExercises,
  type ExerciseSeries,
} from "@sendtally/features/statistics";
import { Headline } from "../../../components/Headline";
import { ScreenFrame } from "../../../components/ScreenFrame";
import { SessionBars } from "../../../components/SessionBars";
import { useApi } from "../../../lib/api";
import { LoadState } from "../data/LoadState";
import { HistoryEmpty } from "../history/HistoryEmpty";
import { HistoryHead } from "../history/HistoryHead";
import { MonthLog } from "../history/MonthLog";

const changeText = (series: ExerciseSeries, by: number, unit: WeightUnit): string =>
  series.metric === "load"
    ? loadChange(by, unit)
    : by === 0
      ? t("summary.same")
      : `${by < 0 ? "−" : "+"}${metricText(Math.abs(by), series.metric, unit, series.grades)}`;

function Body({ series, unit }: { series: ExerciseSeries; unit: WeightUnit }): React.ReactElement {
  const activities = useActivities(useApi()).state;
  const items = exerciseItems(series, activities.status === "ready" ? activities.data : [], unit);
  const first = series.sessions[0];
  const latest = series.sessions.at(-1);
  const best = Math.max(...series.sessions.map((s) => s.value));
  const text = (v: number): string => metricText(v, series.metric, unit, series.grades);
  const load = series.metric === "load";
  return (
    <>
      {series.untracked !== true && first !== undefined && latest !== undefined && (
        <View style={{ gap: 16 }}>
          <Headline
            value={text(best)}
            metric={t("statistics.bestSetWord")}
            {...(series.sessions.length > 1 && {
              line: t("workouts.changeSince", {
                change: changeText(series, latest.value - first.value, unit),
                date: shortDate(first.date),
              }),
            })}
          />
          <SessionBars
            values={series.sessions.map((s) => (load ? toUnit(s.value, unit) : s.value))}
            label={(v) => (load ? formatNumber(v) : String(v))}
            from={shortDate(first.date)}
            to={shortDate(latest.date)}
            goldLast
            accessibilityLabel={t("statistics.exerciseChart", {
              exercise: series.name,
              from: text(first.value),
              to: text(latest.value),
            })}
          />
        </View>
      )}
      <MonthLog
        items={items}
        title={(item) => item.name}
        sub={(item) => (item.meta === "" ? undefined : item.meta)}
        onOpen={(id) => router.push({ pathname: "/activity/[id]", params: { id } })}
      />
    </>
  );
}

/** An exercise's one history view: its best set each session, then every session by month. */
export function ExerciseHistoryScreen({
  id,
  name: typed,
}: {
  id?: string;
  /** The exercise's name as a workout holds it, for one with no page of its own. */
  name?: string;
}): React.ReactElement | null {
  const api = useApi();
  const exercises = useExercises(api);
  const series = useExerciseSeries(api);
  const unit = useWeightUnit(api);
  if (exercises.state.status !== "ready")
    return <LoadState state={exercises.state} onRetry={() => void exercises.reload()} framed />;
  const exercise =
    id === undefined
      ? undefined
      : exercises.state.data.find((e) => e.id === id || e.builtIn === id);
  const key = exerciseKey(exercise?.name ?? typed ?? "");
  if (unit === null || key === "") return null;
  const logged = series.status === "ready" ? series.data.find((s) => s.key === key) : undefined;
  const name = exercise === undefined ? (logged?.name ?? typed ?? "") : exerciseLabel(exercise);
  return (
    <ScreenFrame>
      <HistoryHead name={name} />
      {logged === undefined || logged.sessions.length === 0 ? (
        <HistoryEmpty body={t("workouts.noExerciseSessionsBody", { name })} />
      ) : (
        <Body series={logged} unit={unit} />
      )}
    </ScreenFrame>
  );
}
