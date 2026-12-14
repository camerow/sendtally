import React from "react";
import { Pressable, Text, View } from "react-native";
import { weekday, type CalendarDate } from "@sendtally/core/hang";
import { colors, radius } from "@sendtally/design/tokens";
import { weekdayLong } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import type { Occurrence } from "@sendtally/features/training";
import { Icon } from "../../../components/Icon";
import { WeekStrip } from "../../../components/WeekStrip";
import type { StripDay } from "../../../components/types";
import { press, pressRow } from "../../../lib/press";
import { type } from "../type";

export type WeekCardBlock = { id: string; name: string; week: string };

export type WeekCardProps = {
  days: readonly StripDay[];
  heading: string;
  onStep: (by: -1 | 1) => void;
  onDay: (date: CalendarDate) => void;
  missed: readonly Occurrence[];
  onReschedule: (o: Occurrence) => void;
  onOpenMissed: (o: Occurrence) => void;
  blocks: readonly WeekCardBlock[];
  onBlock: (id: string) => void;
  /** Said under the strip while the phone is offline. */
  offline: boolean;
};

/** The week at a glance: the strip, what was missed and needs rescheduling, and the block running. */
export function WeekCard({
  days,
  heading,
  onStep,
  onDay,
  missed,
  onReschedule,
  onOpenMissed,
  blocks,
  onBlock,
  offline,
}: WeekCardProps): React.ReactElement {
  return (
    <View
      style={{
        borderRadius: radius.cardLg,
        overflow: "hidden",
        backgroundColor: colors.surfaceSoft,
      }}
    >
      <View
        style={{ paddingHorizontal: 10, paddingTop: 6, paddingBottom: missed.length > 0 ? 0 : 10 }}
      >
        <WeekStrip
          days={days}
          heading={heading}
          onStep={onStep}
          onPress={onDay}
          pointAt={missed[0]?.date ?? null}
        />
      </View>
      {offline && (
        <View
          style={{
            flexDirection: "row",
            gap: 10,
            paddingHorizontal: 14,
            paddingVertical: 12,
            borderTopWidth: 1,
            borderTopColor: colors.lineOnLight,
          }}
        >
          <Icon name="alert" size={16} strokeWidth={2} color={colors.gunmetal} />
          <Text
            style={[type.body, { flex: 1, fontSize: 14, lineHeight: 20, color: colors.gunmetal }]}
          >
            {t("common.offlineSaved")}
          </Text>
        </View>
      )}
      {missed.map((o) => (
        <View
          key={`${o.membership.id}:${o.date}`}
          style={{
            flexDirection: "row",
            alignItems: "center",
            minHeight: 48,
            backgroundColor: colors.amberFill,
          }}
        >
          <Pressable
            onPress={() => onOpenMissed(o)}
            accessibilityRole="button"
            style={press({ flex: 1, minHeight: 48, justifyContent: "center", paddingLeft: 14 })}
          >
            <Text numberOfLines={1} style={[type.body, { fontSize: 15, color: colors.amberInk }]}>
              {t("plan.missedRow", {
                workout: o.workout?.name ?? "",
                day: weekdayLong(weekday(o.date)),
              })}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => onReschedule(o)}
            accessibilityRole="button"
            accessibilityLabel={t("plan.rescheduleName", { name: o.workout?.name ?? "" })}
            style={press({ minHeight: 48, justifyContent: "center", paddingHorizontal: 14 })}
          >
            <Text style={[type.bodyBold, { fontSize: 15, color: colors.amberInk }]}>
              {t("plan.move")}
            </Text>
          </Pressable>
        </View>
      ))}
      {blocks.map((b) => (
        <Pressable
          key={b.id}
          onPress={() => onBlock(b.id)}
          accessibilityRole="button"
          style={pressRow({
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            minHeight: 48,
            paddingHorizontal: 14,
            borderTopWidth: missed.length > 0 ? 0 : 1,
            borderTopColor: colors.lineOnLight,
          })}
        >
          <Text
            numberOfLines={1}
            style={[type.bodyBold, { flex: 1, fontSize: 15, color: colors.gunmetal }]}
          >
            {b.name}
          </Text>
          <Text style={[type.body, { fontSize: 14, color: colors.textSecondary }]}>{b.week}</Text>
          <Icon name="chevron" size={14} strokeWidth={2} color={colors.textSecondary} />
        </Pressable>
      ))}
    </View>
  );
}
