import React from "react";
import { Text, View } from "react-native";
import type { CalendarDate } from "@sendtally/core/hang";
import { colors } from "@sendtally/design/tokens";
import { shortDate } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import { occurrenceLine, type Occurrence } from "@sendtally/features/training";
import { Label } from "../components/Label";
import { type } from "../type";

export type AlsoHasProps = { day: CalendarDate; plans: readonly Occurrence[] };

/** What a day picked to reschedule to already holds, so landing there is a choice made seeing it. */
export function AlsoHas({ day, plans }: AlsoHasProps): React.ReactElement | null {
  if (plans.length === 0) return null;
  return (
    <View>
      <Label color={colors.textSecondary} style={{ paddingBottom: 6 }}>
        {t("plan.alsoHas", { day: shortDate(day) })}
      </Label>
      {plans.map((o) => (
        <View
          key={`${o.membership.id}:${o.date}`}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            minHeight: 36,
            borderTopWidth: 1,
            borderTopColor: colors.lineOnLight,
          }}
        >
          <Text
            numberOfLines={1}
            style={[type.body, { flex: 1, fontSize: 15, color: colors.textSecondary }]}
          >
            {o.workout?.name ?? ""}
          </Text>
          <Text style={[type.body, { fontSize: 13, color: colors.textSecondary }]}>
            {occurrenceLine(o)}
          </Text>
        </View>
      ))}
    </View>
  );
}
