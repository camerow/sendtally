import React from "react";
import { Text, View } from "react-native";
import { colors, fonts } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";

/** No sessions yet: the empty chart frame, then what will fill it. */
export function HistoryEmpty({ body }: { body: string }): React.ReactElement {
  return (
    <View style={{ gap: 6 }}>
      <View
        style={{
          height: 110,
          borderTopWidth: 1.5,
          borderStyle: "dashed",
          borderColor: colors.gunmetal,
          borderBottomWidth: 0,
          marginTop: 30,
        }}
      />
      <View
        style={{ borderTopWidth: 1, borderColor: colors.lineOnLightStrong, paddingTop: 20, gap: 6 }}
      >
        <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 17, color: colors.gunmetal }}>
          {t("workouts.noSessionsYet")}
        </Text>
        <Text
          style={{
            fontFamily: fonts.sans,
            fontSize: 14.5,
            lineHeight: 21,
            color: colors.textSecondary,
          }}
        >
          {body}
        </Text>
      </View>
    </View>
  );
}
