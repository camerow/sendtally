import React from "react";
import { Text, View } from "react-native";
import { colors, fonts } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { workloadBands, type WorkloadVM } from "@sendtally/features/statistics";
import { BandLink } from "../../../components/BandLink";
import { DarkBand } from "../../../components/DarkBand";
import { Label } from "../components/Label";
import { WorkloadGauge } from "./WorkloadGauge";

export type WorkloadHeroProps = { workload: WorkloadVM; onOpen: () => void };

/** Stats' hero: the last 7 days against the average week, its zone on a gauge, and the line that opens it. */
export function WorkloadHero({ workload: w, onOpen }: WorkloadHeroProps): React.ReactElement {
  const band = w.zone === null ? undefined : workloadBands().find((b) => b.zone === w.zone);
  const early = w.state === "early";
  return (
    <DarkBand>
      <Label color={colors.textOnDarkSecondary}>{t("statistics.workloadHeroLabel")}</Label>
      {w.ratio !== null ? (
        <View
          accessible
          accessibilityLabel={[`${w.ratio}×`, t("statistics.workloadYourAverage"), band?.label]
            .filter(Boolean)
            .join(", ")}
          style={{ flexDirection: "row", alignItems: "flex-end", gap: 14 }}
        >
          <Text
            style={{
              fontFamily: fonts.display,
              fontSize: 76,
              lineHeight: 72,
              letterSpacing: -2,
              color: colors.white,
            }}
          >
            {w.ratio}
            <Text style={{ fontSize: 34, letterSpacing: 0 }}>×</Text>
          </Text>
          <View style={{ flex: 1, paddingBottom: 6, gap: 2 }}>
            <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 17, color: colors.white }}>
              {t("statistics.workloadYourAverage")}
            </Text>
            {band !== undefined && (
              <Text
                style={{ fontFamily: fonts.sans, fontSize: 14, color: colors.textOnDarkSecondary }}
              >
                {t("statistics.workloadZoneRange", { zone: band.label, range: band.range })}
              </Text>
            )}
          </View>
        </View>
      ) : (
        <View style={{ gap: 4 }}>
          <Text
            accessibilityRole="header"
            style={{
              fontFamily: fonts.display,
              fontSize: 32,
              lineHeight: 35,
              letterSpacing: -0.8,
              color: colors.white,
            }}
          >
            {early ? t("statistics.workloadNeeds") : w.headline}
          </Text>
          <Text style={{ fontFamily: fonts.sans, fontSize: 14, color: colors.textOnDarkSecondary }}>
            {w.sentence}
          </Text>
        </View>
      )}
      <WorkloadGauge ratio={w.ratioValue} />
      <BandLink
        label={w.ratio === null ? t("statistics.howWorkloadWorks") : w.sentence}
        onPress={onOpen}
      />
    </DarkBand>
  );
}
