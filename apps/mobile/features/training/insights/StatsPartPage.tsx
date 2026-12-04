import React from "react";
import { t } from "@sendtally/features/i18n";
import type { TrendRange } from "@sendtally/features/trends";
import { RangeChips } from "../../../components/RangeChips";
import { ScreenFrame } from "../../../components/ScreenFrame";
import { useStatsYears } from "../../stats/useStatsYears";
import { Title } from "../components/Title";
import { HangDataProvider } from "../data/HangDataProvider";
import { StatsPartBody } from "./StatsPartBody";
import { statsPartTitle } from "./statsPartTitle";
import type { StatsPart } from "./types";

/** The full chart behind one Stats card, over the range the card showed, back to Train. */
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
    <ScreenFrame backLabel={t("statistics.training")}>
      <Title size={34}>{statsPartTitle(part)}</Title>
      <RangeChips shown={range} onPick={setRange} years={years} />
      <HangDataProvider>
        <StatsPartBody part={part} range={range} />
      </HangDataProvider>
    </ScreenFrame>
  );
}
