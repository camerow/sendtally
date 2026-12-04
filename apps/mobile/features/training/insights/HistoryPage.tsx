import React from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import type { TrendRange } from "@sendtally/features/trends";
import { BackButton } from "../../../components/BackButton";
import { LogName } from "../../sessions/LogName";
import { SessionsLog } from "../../sessions/SessionsLog";
import { Title } from "../components/Title";

/** Every training session logged, newest first, behind the History card on Training > Stats. */
export function HistoryPage({ from }: { from: TrendRange }): React.ReactElement {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }} edges={["top"]}>
      <View style={{ paddingHorizontal: 18, paddingTop: 6, gap: 10, alignItems: "flex-start" }}>
        <BackButton label={t("statistics.training")} />
        <Title size={34}>{t("common.history")}</Title>
      </View>
      <LogName.Provider value={t("common.history")}>
        <SessionsLog scope="training" framed={false} when={from} />
      </LogName.Provider>
    </SafeAreaView>
  );
}
