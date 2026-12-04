import { useLocalSearchParams } from "expo-router";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { AccountButton } from "../../components/AccountButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { ClimbScreen } from "../../features/climb/ClimbScreen";

export default function Climb(): React.ReactElement {
  const { view, workout, status } = useLocalSearchParams<{
    view?: string;
    workout?: string;
    status?: string;
  }>();
  const link = new URLSearchParams({
    ...(workout === undefined ? {} : { workout }),
    ...(status === undefined ? {} : { status }),
  }).toString();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }} edges={["top"]}>
      <ScreenHeader title={t("statistics.climbing")} right={<AccountButton />} />
      <ClimbScreen requested={view ?? null} link={link === "" ? null : link} />
    </SafeAreaView>
  );
}
