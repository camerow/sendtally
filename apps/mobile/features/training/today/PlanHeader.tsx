import { router } from "expo-router";
import React from "react";
import { Pressable, Text } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { useBulkSelect } from "@sendtally/features/training";
import { AccountButton } from "../../../components/AccountButton";
import { ScreenHeader } from "../../../components/ScreenHeader";
import { press } from "../../../lib/press";
import { IconButton } from "../components/IconButton";
import { type } from "../type";

/** The tab's title with the calendar and account, or while runs are picked to reschedule, Cancel. */
export function PlanHeader({ title }: { title: string }): React.ReactElement {
  const bulk = useBulkSelect();
  return bulk.active ? (
    <ScreenHeader
      title={t("plan.rescheduleWhich")}
      right={
        <Pressable
          onPress={bulk.cancel}
          accessibilityRole="button"
          hitSlop={8}
          style={press({ height: 36, justifyContent: "center" })}
        >
          <Text style={[type.bodyBold, { fontSize: 15, color: colors.azureInk }]}>
            {t("common.cancel")}
          </Text>
        </Pressable>
      }
    />
  ) : (
    <ScreenHeader
      title={title}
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
  );
}
