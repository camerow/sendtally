import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { AccountButton } from "../../components/AccountButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { IconButton } from "../../features/training/components/IconButton";
import { TrainScreen } from "../../features/training/train/TrainScreen";

export default function Train(): React.ReactElement {
  const { view } = useLocalSearchParams<{ view?: string }>();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }} edges={["top"]}>
      <ScreenHeader
        title={t("training.train")}
        right={
          <>
            <IconButton
              icon="schedule"
              label={t("calendar.open")}
              onPress={() => router.push("/plan/calendar")}
              color={colors.gunmetal}
              iconSize={22}
            />
            <AccountButton />
          </>
        }
      />
      <TrainScreen requested={view ?? null} />
    </SafeAreaView>
  );
}
