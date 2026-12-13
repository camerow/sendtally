import { router } from "expo-router";
import React from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { formatNumber, t } from "@sendtally/features/i18n";
import {
  TRAINED_KINDS,
  mixRows,
  trendChange,
  useTrainingInsights,
  useWorkloadWeeks,
} from "@sendtally/features/statistics";
import { trendRangeLabel, type TrendRange } from "@sendtally/features/trends";
import { useApi } from "../../../lib/api";
import { workloadWeeksStorage } from "../../../lib/workloadWeeksStorage";
import { DashedPanel } from "../components/DashedPanel";
import { useHangData } from "../data/HangDataContext";
import { type } from "../type";
import { MiniBars } from "./MiniBars";
import { MiniMix } from "./MiniMix";
import { StatTile } from "../../../components/StatTile";
import { statsPartTitle } from "./statsPartTitle";
import type { StatsPart } from "./types";

/** Train > Stats: each part of training stats as a card with its one number, opening its page. */
export function StatsCards({ range }: { range: TrendRange }): React.ReactElement {
  const { model } = useHangData();
  const [weeks] = useWorkloadWeeks(workloadWeeksStorage);
  const state = useTrainingInsights(useApi(), range, TRAINED_KINDS, model.gripName, weeks);

  if (state.status === "loading")
    return <ActivityIndicator color={colors.gunmetal} style={{ alignSelf: "flex-start" }} />;
  if (state.status === "error")
    return (
      <Text style={[type.body, { fontSize: 14, color: colors.textSecondary }]}>
        {state.message}
      </Text>
    );
  const { workload, load, points, exercises } = state.data;
  const empty = state.data.sessions === 0;
  const mix = mixRows(state.data, "category");
  const top = mix.reduce<(typeof mix)[number] | null>(
    (best, row) => (best === null || row.share > best.share ? row : best),
    null
  );
  const rows = exercises.flatMap((group) => group.rows);
  const moved = rows.find((row) => trendChange(row, model.settings.units) !== "");
  const open = (part: StatsPart) => () =>
    router.push({ pathname: "/train/stats", params: { part, range } });
  return (
    <View style={{ gap: 10 }}>
      <StatTile
        title={t("common.history")}
        value={formatNumber(state.data.sessions)}
        metric={`${t("common.sessions")} · ${trendRangeLabel(range)}`}
        onPress={() => router.push({ pathname: "/train/history", params: { range } })}
      />
      <StatTile
        title={statsPartTitle("workload")}
        value={workload.ratio ?? workload.headline}
        metric={
          workload.ratio === null ? t("statistics.workloadCaption") : t("statistics.workloadRatio")
        }
        line={workload.sentence}
        picture={<MiniBars values={workload.points.map((p) => p ?? 0)} />}
        onPress={open("workload")}
      />
      {empty ? (
        <DashedPanel body={t("statistics.empty")} />
      ) : (
        <>
          <StatTile
            title={statsPartTitle("load")}
            value={load.headline}
            metric={load.unit}
            line={load.sentence ?? load.caption}
            picture={<MiniBars values={load.bars.map((bar) => bar.value)} />}
            onPress={open("load")}
          />
          <StatTile
            title={statsPartTitle("sessions")}
            value={formatNumber(state.data.sessions)}
            metric={trendRangeLabel(range)}
            line={state.data.line}
            picture={<MiniBars values={points.map((p) => p.sessions)} />}
            onPress={open("sessions")}
          />
          {top !== null && (
            <StatTile
              title={statsPartTitle("trained")}
              value={`${formatNumber(Math.round(top.share * 100))}%`}
              metric={top.name}
              line={state.data.total}
              picture={<MiniMix rows={mix} />}
              onPress={open("trained")}
            />
          )}
          {rows.length > 0 && (
            <StatTile
              title={statsPartTitle("exercises")}
              value={formatNumber(rows.length)}
              metric={t("statistics.tracked")}
              line={
                moved === undefined
                  ? null
                  : `${moved.name} ${trendChange(moved, model.settings.units)}`
              }
              onPress={open("exercises")}
            />
          )}
        </>
      )}
    </View>
  );
}
