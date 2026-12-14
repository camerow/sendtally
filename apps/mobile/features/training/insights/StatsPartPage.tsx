import React from "react";
import { View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import type { TrendRange } from "@sendtally/features/trends";
import { RangeChips } from "../../../components/RangeChips";
import { ScreenFrame } from "../../../components/ScreenFrame";
import { useStatsYears } from "../../stats/useStatsYears";
import { Label } from "../components/Label";
import { Title } from "../components/Title";
import { HangDataProvider } from "../data/HangDataProvider";
import { StatsPartBody } from "./StatsPartBody";
import { statsPartTitle } from "./statsPartTitle";
import type { StatsPart } from "./types";

/** The full page behind one Stats tile, over the range the tile showed, back to Stats. */
export function StatsPartPage({
  part,
  from,
}: {
  part: StatsPart;
  from: TrendRange;
}): React.ReactElement {
  const [range, setRange] = React.useState<TrendRange>(from);
  const years = useStatsYears();
  return (
    <ScreenFrame backLabel={t("statistics.tab")}>
      <View style={{ gap: 2 }}>
        <Label color={colors.textSecondary}>{t("statistics.tab")}</Label>
        <Title size={34}>{statsPartTitle(part)}</Title>
      </View>
      {part !== "workload" && <RangeChips shown={range} onPick={setRange} years={years} />}
      <HangDataProvider>
        <StatsPartBody part={part} range={range} />
      </HangDataProvider>
    </ScreenFrame>
  );
}
