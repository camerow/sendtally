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
import type { TrendRange } from "@sendtally/features/trends";
import { StatTile } from "../../../components/StatTile";
import { useApi } from "../../../lib/api";
import { workloadWeeksStorage } from "../../../lib/workloadWeeksStorage";
import { DashedPanel } from "../components/DashedPanel";
import { useHangData } from "../data/HangDataContext";
import { type } from "../type";
import { DayMarks } from "./DayMarks";
import { MiniBars } from "./MiniBars";
import { MiniMix } from "./MiniMix";
import { StatsSection } from "./StatsSection";
import { WorkloadHero } from "./WorkloadHero";
import { statsPartTitle } from "./statsPartTitle";
import type { StatsPart } from "./types";

export type StatsCardsProps = {
  range: TrendRange;
  /** The range control, drawn under the hero. */
  control: React.ReactNode;
};

/** Training > Stats: workload in the hero, the range, then each part as a tile opening its page. */
export function StatsCards({ range, control }: StatsCardsProps): React.ReactElement {
  const { model } = useHangData();
  const [weeks] = useWorkloadWeeks(workloadWeeksStorage);
  const state = useTrainingInsights(useApi(), range, TRAINED_KINDS, model.gripName, weeks);
  const open = (part: StatsPart) => () =>
    router.push({ pathname: "/train/stats", params: { part, range } });

  if (state.status !== "ready")
    return (
      <StatsSection control={control}>
        {state.status === "loading" ? (
          <ActivityIndicator color={colors.gunmetal} style={{ alignSelf: "flex-start" }} />
        ) : (
          <Text style={[type.body, { fontSize: 14, color: colors.textSecondary }]}>
            {state.message}
          </Text>
        )}
      </StatsSection>
    );
  const { workload, load, points, exercises } = state.data;
  const mix = mixRows(state.data, "category");
  const [top, ...rest] = [...mix].sort((a, b) => b.share - a.share);
  const unit = model.settings.units;
  const rows = exercises.flatMap((group) => group.rows);
  const moved = rows.find((row) => trendChange(row, unit) !== "");
  const share = (n: number): string => `${formatNumber(Math.round(n * 100))}%`;
  return (
    <View>
      <WorkloadHero workload={workload} onOpen={open("workload")} />
      <StatsSection control={control}>
        {state.data.sessions === 0 ? (
          <DashedPanel body={t("statistics.empty")} />
        ) : (
          <View style={{ gap: 10 }}>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <StatTile
                cell
                title={statsPartTitle("load")}
                value={load.headline}
                line={load.sentence ?? load.caption}
                picture={<MiniBars values={load.bars.map((bar) => bar.value)} />}
                onPress={open("load")}
              />
              <StatTile
                cell
                title={statsPartTitle("sessions")}
                value={formatNumber(state.data.sessions)}
                line={state.data.line}
                picture={<DayMarks on={points.map((p) => p.sessions > 0)} />}
                onPress={open("sessions")}
              />
            </View>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <StatTile
                cell
                title={statsPartTitle("trained")}
                value={top === undefined ? "–" : share(top.share)}
                metric={top?.name}
                line={rest
                  .slice(0, 2)
                  .map((row) => `${row.name} ${share(row.share)}`)
                  .join("\n")}
                picture={<MiniMix rows={mix} />}
                onPress={open("trained")}
              />
              <StatTile
                cell
                title={statsPartTitle("exercises")}
                value={moved === undefined ? formatNumber(rows.length) : trendChange(moved, unit)}
                metric={moved === undefined ? t("statistics.tracked") : undefined}
                valueColor={moved !== undefined && moved.change > 0 ? colors.fern : colors.gunmetal}
                line={moved === undefined ? null : t("statistics.bestSetOf", { name: moved.name })}
                picture={moved === undefined ? undefined : <MiniBars values={moved.values} />}
                onPress={open("exercises")}
              />
            </View>
          </View>
        )}
      </StatsSection>
    </View>
  );
}
