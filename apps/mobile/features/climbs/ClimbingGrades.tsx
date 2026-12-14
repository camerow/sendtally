import React from "react";
import { ActivityIndicator, Text } from "react-native";
import { colors, fonts } from "@sendtally/design/tokens";
import { useClimbingInsights } from "@sendtally/features/climbs";
import { t } from "@sendtally/features/i18n";
import { disciplineLabel, type Discipline } from "@sendtally/features/log-session";
import type { TrendRange } from "@sendtally/features/trends";
import { RangeChips } from "../../components/RangeChips";
import { ScreenFrame } from "../../components/ScreenFrame";
import { Segmented } from "../../components/Segmented";
import { useApi } from "../../lib/api";
import { useStatsYears } from "../stats/useStatsYears";
import { Title } from "../training/components/Title";
import { ClimbsByGrade } from "./ClimbsByGrade";

export type ClimbingGradesProps = { from: TrendRange; discipline: Discipline | null };

/** Every grade tried in range, sent of attempted, and the climbs under them, behind Sends by grade. */
export function ClimbingGrades({
  from,
  discipline: first,
}: ClimbingGradesProps): React.ReactElement {
  const [range, setRange] = React.useState<TrendRange>(from);
  const years = useStatsYears();
  const { state, vm, discipline, setDiscipline } = useClimbingInsights(useApi(), range);
  React.useEffect(() => {
    if (first !== null) setDiscipline(first);
  }, [first, setDiscipline]);
  return (
    <ScreenFrame
      backLabel={t("statistics.tab")}
      band={
        <>
          <Title size={34} color={colors.white}>
            {t("climbs.grades")}
          </Title>
          <RangeChips shown={range} onPick={setRange} years={years} />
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
        </>
      }
    >
      {vm === null ? (
        state.status === "error" ? (
          <Text style={{ fontFamily: fonts.mono, fontSize: 12, color: colors.watermelonInk }}>
            {t("climbs.loadFailed")}
          </Text>
        ) : (
          <ActivityIndicator color={colors.gunmetal} style={{ alignSelf: "flex-start" }} />
        )
      ) : vm.byGrade.length === 0 ? (
        <Text style={{ fontFamily: fonts.sans, fontSize: 14, color: colors.textSecondary }}>
          {t("climbs.insightsEmpty")}
        </Text>
      ) : (
        <ClimbsByGrade grades={vm.byGrade} total={vm.byGradeTotal} />
      )}
    </ScreenFrame>
  );
}
