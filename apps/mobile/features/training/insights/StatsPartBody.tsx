import React from "react";
import { ActivityIndicator, Text } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import {
  TRAINED_KINDS,
  mixRows,
  pickedWorkouts,
  useTrainingInsights,
  useWorkloadWeeks,
  type TrainedBy,
} from "@sendtally/features/statistics";
import { rangeLabel, type TrendRange } from "@sendtally/features/trends";
import { formatNumber } from "@sendtally/features/i18n";
import { Headline } from "../../../components/Headline";
import { useApi } from "../../../lib/api";
import { workloadWeeksStorage } from "../../../lib/workloadWeeksStorage";
import { DashedPanel } from "../components/DashedPanel";
import { useHangData } from "../data/HangDataContext";
import { type } from "../type";
import { CurrentBlockRow } from "./CurrentBlockRow";
import { ExerciseGroups } from "./ExerciseGroups";
import { InsightsChart } from "./InsightsChart";
import { LoadCard } from "./LoadCard";
import { TrainedMix } from "./TrainedMix";
import { WorkoutsDone } from "./WorkoutsDone";
import { WorkloadCard } from "./WorkloadCard";
import type { StatsPart } from "./types";

/** One part of training stats in full, as the page behind its card. */
export function StatsPartBody({
  part,
  range,
}: {
  part: StatsPart;
  range: TrendRange;
}): React.ReactElement {
  const api = useApi();
  const { model } = useHangData();
  const [weeks, setWeeks] = useWorkloadWeeks(workloadWeeksStorage);
  const state = useTrainingInsights(api, range, TRAINED_KINDS, model.gripName, weeks);
  const [by, setBy] = React.useState<TrainedBy>("category");
  const [pick, setPick] = React.useState<string | null>(null);

  if (state.status === "loading")
    return <ActivityIndicator color={colors.gunmetal} style={{ alignSelf: "flex-start" }} />;
  if (state.status === "error")
    return (
      <Text style={[type.body, { fontSize: 14, color: colors.textSecondary }]}>
        {state.message}
      </Text>
    );
  const w = state.data.workload;
  if (part === "workload")
    return (
      <>
        <Headline
          value={w.ratio === null ? w.headline : `${w.ratio}×`}
          metric={w.ratio === null ? "" : t("statistics.workloadYourAverage")}
          line={w.sentence}
          faint={w.ratio === null}
        />
        <WorkloadCard workload={w} weeks={weeks} onWeeks={setWeeks} headless />
      </>
    );
  if (state.data.sessions === 0) return <DashedPanel body={t("statistics.empty")} />;
  if (part === "load") return <LoadCard key={range} load={state.data.load} />;
  if (part === "exercises") return <ExerciseGroups groups={state.data.exercises} />;
  if (part === "sessions")
    return (
      <>
        <Headline
          value={formatNumber(state.data.sessions)}
          metric={t("statistics.metricSessions", { count: state.data.sessions })}
          line={`${rangeLabel(range)} · ${state.data.line}`}
        />
        <InsightsChart points={state.data.points} />
      </>
    );
  const picked = mixRows(state.data, by).find((r) => r.key === pick) ?? null;
  return (
    <>
      <Headline
        value={state.data.time === "" ? formatNumber(state.data.sessions) : state.data.time}
        metric={
          state.data.time === ""
            ? t("statistics.metricSessions", { count: state.data.sessions })
            : t("statistics.metricTrained")
        }
        line={rangeLabel(range)}
      />
      <TrainedMix
        trained={state.data.trained}
        byFocus={state.data.byFocus}
        by={by}
        onBy={(next) => {
          setBy(next);
          setPick(null);
        }}
        picked={picked?.key ?? null}
        onPick={setPick}
      />
      <CurrentBlockRow />
      <WorkoutsDone
        groups={pickedWorkouts(state.data.workouts[by], picked?.key ?? null)}
        picked={picked?.name ?? null}
        onClear={() => setPick(null)}
      />
    </>
  );
}
