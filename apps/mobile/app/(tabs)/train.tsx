import { useLocalSearchParams } from "expo-router";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { BulkSelectProvider } from "@sendtally/features/training";
import { PlanHeader } from "../../features/training/today/PlanHeader";
import { TrainScreen } from "../../features/training/train/TrainScreen";

export default function Train(): React.ReactElement {
  const { view } = useLocalSearchParams<{ view?: string }>();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }} edges={["top"]}>
      <BulkSelectProvider>
        <PlanHeader title={t("statistics.training")} />
        <TrainScreen requested={view ?? null} />
      </BulkSelectProvider>
    </SafeAreaView>
  );
}
