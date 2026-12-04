import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "@sendtally/design/tokens";
import { BulkSelectProvider } from "@sendtally/features/training";
import { HangDataProvider } from "../../features/training/data/HangDataProvider";
import { PlanHeader } from "../../features/training/today/PlanHeader";
import { TodayScreen } from "../../features/training/today/TodayScreen";

export default function Plan(): React.ReactElement {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }} edges={["top"]}>
      <BulkSelectProvider>
        <PlanHeader />
        <HangDataProvider>
          <TodayScreen />
        </HangDataProvider>
      </BulkSelectProvider>
    </SafeAreaView>
  );
}
