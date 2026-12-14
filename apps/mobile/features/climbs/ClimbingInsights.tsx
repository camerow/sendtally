import { router } from "expo-router";
import React from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { CLIMB_PLACES, climbPlaceLabel, useClimbingInsights } from "@sendtally/features/climbs";
import { t } from "@sendtally/features/i18n";
import { disciplineLabel } from "@sendtally/features/log-session";
import type { TrendRange } from "@sendtally/features/trends";
import { colors, fonts } from "@sendtally/design/tokens";
import { Segmented } from "../../components/Segmented";
import { StatTile } from "../../components/StatTile";
import { useApi } from "../../lib/api";
import { MiniBars } from "../training/insights/MiniBars";
import { DaysClimbing } from "./DaysClimbing";
import { InsightsHero } from "./InsightsHero";
import { SentBar } from "./SentBar";

const GRADES_SHOWN = 4;

function Count({ value, label }: { value: number; label: string }): React.ReactElement {
  return (
    <Text
      style={{ fontFamily: fonts.display, fontSize: 34, lineHeight: 38, color: colors.gunmetal }}
    >
      {value}
      <Text style={{ fontFamily: fonts.sans, fontSize: 14, color: colors.textSecondary }}>
        {` ${label}`}
      </Text>
    </Text>
  );
}

export type ClimbingInsightsProps = {
  range: TrendRange;
  /** The range control, drawn in the hero. */
  control: React.ReactNode;
};

/**
 * Climbing over a range: the hardest send in the hero, then the average RPE, sends by grade and
 * the days climbed, counting the climbs workouts logged on the tally alongside the sessions.
 */
export function ClimbingInsights({ range, control }: ClimbingInsightsProps): React.ReactElement {
  const { state, vm, days, discipline, setDiscipline, place, setPlace } = useClimbingInsights(
    useApi(),
    range
  );
  const [grid, setGrid] = React.useState(false);
  const grades = vm?.byGrade.slice(0, GRADES_SHOWN) ?? [];
  const most = Math.max(1, ...grades.map((g) => g.tried));

  return (
    <View>
      <InsightsHero control={control} hardest={vm?.hardest ?? null} />
      <View style={{ gap: 10, paddingHorizontal: 18, paddingTop: 14 }}>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <View style={{ flex: 2 }}>
            <Segmented
              soft
              label={t("climbs.discipline")}
              segments={(["boulder", "route"] as const).map((d) => ({
                key: d,
                label: disciplineLabel(d),
                on: d === discipline,
                onPress: () => setDiscipline(d),
              }))}
            />
          </View>
          <View style={{ flex: CLIMB_PLACES.length }}>
            <Segmented
              soft
              label={t("climbs.where")}
              segments={CLIMB_PLACES.map((p) => ({
                key: p,
                label: climbPlaceLabel(p),
                on: p === place,
                onPress: () => setPlace(p),
              }))}
            />
          </View>
        </View>
        {vm === null ? (
          state.status === "error" ? (
            <Text style={{ fontFamily: fonts.mono, fontSize: 12, color: colors.watermelonInk }}>
              {t("climbs.loadFailed")}
            </Text>
          ) : (
            <ActivityIndicator color={colors.gunmetal} style={{ alignSelf: "flex-start" }} />
          )
        ) : (
          <>
            <StatTile
              title={t("climbs.effortAverage")}
              value={vm.effort.average === null ? "–" : `RPE ${vm.effort.average}/10`}
              metric={vm.effort.average === null ? undefined : t("climbs.averageWord")}
              picture={
                vm.effort.values.length > 1 ? <MiniBars values={vm.effort.values} /> : undefined
              }
            />
            <StatTile
              title={t("climbs.sendsByGrade")}
              accessibilityLabel={[
                t("climbs.sendsByGrade"),
                ...grades.map(
                  (g) => `${g.gradeLabel} ${t("climbs.sentOf", { sent: g.sent, tried: g.tried })}`
                ),
              ].join(", ")}
              line={grades.length === 0 ? t("climbs.insightsEmpty") : undefined}
              picture={
                grades.length === 0 ? undefined : (
                  <View style={{ gap: 8 }}>
                    {grades.map((g) => (
                      <SentBar
                        key={g.key}
                        gradeLabel={g.gradeLabel}
                        sent={g.sent}
                        tried={g.tried}
                        most={most}
                        short
                      />
                    ))}
                  </View>
                )
              }
              onPress={() =>
                router.push({ pathname: "/climb/grades", params: { range, discipline } })
              }
            />
            <StatTile
              title={t("climbs.daysClimbing")}
              accessibilityLabel={days.label}
              picture={
                <View style={{ gap: 14 }}>
                  <View style={{ flexDirection: "row", gap: 28 }}>
                    <Count value={days.gym} label={t("climbs.inTheGym")} />
                    <Count value={days.outside} label={t("climbs.outside")} />
                  </View>
                  {grid && <DaysClimbing vm={days} bare />}
                </View>
              }
              onPress={() => setGrid(!grid)}
            />
          </>
        )}
      </View>
    </View>
  );
}
