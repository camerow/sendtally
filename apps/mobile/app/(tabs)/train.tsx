import { useLocalSearchParams } from "expo-router";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "@sendtally/design/tokens";
import { BulkSelectProvider } from "@sendtally/features/training";
import { TrainScreen } from "../../features/training/train/TrainScreen";

export default function Train(): React.ReactElement {
  const { view } = useLocalSearchParams<{ view?: string }>();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gunmetal }} edges={["top"]}>
      <BulkSelectProvider>
        <TrainScreen requested={view ?? null} />
      </BulkSelectProvider>
    </SafeAreaView>
  );
}
