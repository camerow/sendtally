import React from "react";
import { View } from "react-native";
import { colors, radius } from "@sendtally/design/tokens";
import { shortDate } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import { HeroBand } from "../../../components/HeroBand";
import { Skeleton } from "../../../components/Skeleton";
import { Label } from "../components/Label";
import { useToday } from "../data/useToday";

const DAYS = [0, 1, 2, 3, 4, 5, 6];
const ROWS = [0.42, 0.36, 0.3];

/** The Week tab while it loads: the hero, the strip and the list as grey shapes. */
export function WeekLoading(): React.ReactElement {
  const today = useToday();
  return (
    <View accessibilityLabel={t("common.loading")} accessible>
      <HeroBand>
        <Label color={colors.textOnDarkSecondary} style={{ marginTop: 18 }}>
          {`${t("training.today")} · ${shortDate(today)}`}
        </Label>
        <View style={{ gap: 12, marginTop: 14 }}>
          <Skeleton width="58%" height={44} onDark />
          <Skeleton width="36%" height={12} onDark />
          <Skeleton width="28%" height={12} onDark />
          <View style={{ marginTop: 10 }}>
            <Skeleton width="100%" height={52} onDark />
          </View>
        </View>
      </HeroBand>
      <View style={{ padding: 18, gap: 18 }}>
        <View
          style={{
            gap: 14,
            padding: 14,
            borderRadius: radius.cardLg,
            backgroundColor: colors.surfaceSoft,
          }}
        >
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            {DAYS.map((d) => (
              <Skeleton key={d} width={30} height={30} round />
            ))}
          </View>
          <Skeleton width="60%" height={12} />
        </View>
        {ROWS.map((w) => (
          <View key={w} style={{ flexDirection: "row", gap: 16, alignItems: "center" }}>
            <Skeleton width={44} height={12} />
            <Skeleton width={`${w * 100}%`} height={12} />
          </View>
        ))}
      </View>
    </View>
  );
}
