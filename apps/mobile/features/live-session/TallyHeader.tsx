import React from "react";
import { Pressable, Text, View } from "react-native";
import { t } from "@sendtally/features/i18n";
import { colors, fonts } from "@sendtally/design/tokens";
import { LIVE_HEADER, MinimiseButton } from "../../components/MinimiseButton";
import { LiveClock } from "../../components/LiveClock";
import { press } from "../../lib/press";

export type TallyHeaderProps = {
  gym: string;
  discipline: string;
  onGym: () => void;
  /** Seconds since the start; none hides the clock, as before the session is picked up. */
  elapsed?: (now: Date) => number;
  /** Finish once a climb is logged; Cancel before. */
  end: { label: string; onPress: () => void };
};

/** The live session's bar: where and what, the running clock, and Finish or Cancel. */
export function TallyHeader({
  gym,
  discipline,
  onGym,
  elapsed,
  end,
}: TallyHeaderProps): React.ReactElement {
  return (
    <View
      style={[
        LIVE_HEADER,
        { height: 60, borderBottomWidth: 1, borderBottomColor: colors.lineOnLight },
      ]}
    >
      <MinimiseButton color={colors.gunmetal} />
      <Pressable
        onPress={onGym}
        accessibilityRole="button"
        accessibilityLabel={`${t("gyms.gym")}, ${gym}, ${discipline}`}
        style={press({ flex: 1, minHeight: 44, justifyContent: "center" })}
      >
        <Text
          numberOfLines={1}
          style={{ fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.gunmetal }}
        >
          {gym}
        </Text>
        <Text
          numberOfLines={1}
          style={{ fontFamily: fonts.sansMedium, fontSize: 12.5, color: colors.textSecondary }}
        >
          {discipline}
        </Text>
      </Pressable>
      {elapsed !== undefined && (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingRight: 6 }}>
          <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: colors.fern }} />
          <LiveClock
            elapsed={elapsed}
            style={{ fontFamily: fonts.display, fontSize: 21, color: colors.gunmetal }}
          />
        </View>
      )}
      <Pressable
        onPress={end.onPress}
        accessibilityRole="button"
        style={press({
          height: 40,
          paddingHorizontal: 14,
          borderRadius: 10,
          borderWidth: 1.5,
          borderColor: colors.gunmetal,
          justifyContent: "center",
        })}
      >
        <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 14.5, color: colors.gunmetal }}>
          {end.label}
        </Text>
      </Pressable>
    </View>
  );
}
