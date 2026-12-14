import React from "react";
import { Pressable, Text, View } from "react-native";
import { weekday } from "@sendtally/core/hang";
import { colors } from "@sendtally/design/tokens";
import { weekdayShort } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import { occurrenceLine, type Occurrence } from "@sendtally/features/training";
import { Icon } from "../../../components/Icon";
import { Lock } from "../../../components/Lock";
import { press, pressRow } from "../../../lib/press";
import { type } from "../type";

export type ComingUpProps = {
  runs: readonly Occurrence[];
  isLocked: (o: Occurrence) => boolean;
  onOpen: (o: Occurrence) => void;
  onSchedule: () => void;
};

/** The workouts planned after today, each day dated once, with Schedule to add more. */
export function ComingUp({
  runs,
  isLocked,
  onOpen,
  onSchedule,
}: ComingUpProps): React.ReactElement {
  return (
    <View>
      <View style={{ flexDirection: "row", alignItems: "center", minHeight: 44 }}>
        <Text
          accessibilityRole="header"
          style={[type.bodyBold, { flex: 1, fontSize: 17, color: colors.gunmetal }]}
        >
          {t("plan.comingUp")}
        </Text>
        <Pressable
          onPress={onSchedule}
          accessibilityRole="button"
          style={press({ flexDirection: "row", alignItems: "center", gap: 4, minHeight: 44 })}
        >
          <Icon name="plus" size={15} strokeWidth={2.2} color={colors.azureInk} />
          <Text style={[type.bodyBold, { fontSize: 15, color: colors.azureInk }]}>
            {t("plan.schedule")}
          </Text>
        </Pressable>
      </View>
      {runs.length === 0 ? (
        <Text
          style={[
            type.body,
            {
              fontSize: 14,
              paddingVertical: 12,
              color: colors.textSecondary,
              borderTopWidth: 1,
              borderTopColor: colors.lineOnLight,
            },
          ]}
        >
          {t("plan.nothingElseThisWeek")}
        </Text>
      ) : (
        runs.map((o, i) => {
          const dated = runs[i - 1]?.date !== o.date;
          const locked = isLocked(o);
          return (
            <Pressable
              key={`${o.membership.id}:${o.date}`}
              onPress={() => onOpen(o)}
              accessibilityRole="button"
              accessibilityLabel={
                locked ? t("common.membersOnly", { label: o.workout?.name ?? "" }) : undefined
              }
              style={pressRow({
                flexDirection: "row",
                alignItems: "center",
                minHeight: 50,
                borderTopWidth: dated ? 1 : 0,
                borderTopColor: colors.lineOnLight,
              })}
            >
              <Text style={[type.label, { width: 62, fontSize: 11, color: colors.textSecondary }]}>
                {dated ? `${weekdayShort(weekday(o.date))} ${Number(o.date.slice(8))}` : ""}
              </Text>
              <Text
                numberOfLines={1}
                style={[
                  type.bodyBold,
                  { flex: 1, fontSize: 15, color: locked ? colors.textMuted : colors.gunmetal },
                ]}
              >
                {o.workout?.name ?? ""}
              </Text>
              {locked ? (
                <Lock />
              ) : (
                <Text style={[type.body, { fontSize: 13, color: colors.textSecondary }]}>
                  {occurrenceLine(o)}
                </Text>
              )}
            </Pressable>
          );
        })
      )}
    </View>
  );
}
