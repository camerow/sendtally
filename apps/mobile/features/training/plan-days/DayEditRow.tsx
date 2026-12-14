import React from "react";
import { Pressable, Text, View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { Icon } from "../../../components/Icon";
import { Lock } from "../../../components/Lock";
import { press, pressRow } from "../../../lib/press";
import { type } from "../type";

export type DayEditRowProps = {
  name: string;
  meta: string;
  /** Done: a tick at the lead. */
  done?: boolean;
  /** Faded, such as a run skipped this week. */
  quiet?: boolean;
  locked?: boolean;
  selected?: boolean;
  onPress: () => void;
  /** On the selected row: Remove takes the lead, the action the trailing edge. */
  onRemove?: () => void;
  action?: { label: string; accessibilityLabel?: string; onPress: () => void };
};

const LEAD = 64;

/** One workout of a day in the day sheet, selected to remove or reschedule it. */
export function DayEditRow({
  name,
  meta,
  done = false,
  quiet = false,
  locked = false,
  selected = false,
  onPress,
  onRemove,
  action,
}: DayEditRowProps): React.ReactElement {
  const ink = quiet || done || locked ? colors.textSecondary : colors.gunmetal;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={locked ? t("common.membersOnly", { label: name }) : name}
      style={pressRow({
        flexDirection: "row",
        alignItems: "center",
        minHeight: 56,
        marginHorizontal: -18,
        paddingRight: 18,
        borderTopWidth: 1,
        borderTopColor: colors.lineOnLight,
        backgroundColor: selected ? colors.surfaceSoft : colors.white,
      })}
    >
      <View style={{ minWidth: LEAD, paddingLeft: 18, paddingRight: 12 }}>
        {selected && onRemove !== undefined ? (
          <Pressable
            onPress={onRemove}
            accessibilityRole="button"
            accessibilityLabel={t("plan.remove", { title: name })}
            hitSlop={8}
            style={press({ minHeight: 44, justifyContent: "center" })}
          >
            <Text
              numberOfLines={1}
              style={[type.bodyBold, { fontSize: 14, color: colors.watermelonInk }]}
            >
              {t("plan.removeAction")}
            </Text>
          </Pressable>
        ) : done ? (
          <View
            style={{
              width: 22,
              height: 22,
              borderRadius: 11,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: colors.fern,
            }}
          >
            <Icon name="check" size={13} strokeWidth={3} color={colors.white} />
          </View>
        ) : null}
      </View>
      <Text numberOfLines={1} style={[type.bodyBold, { flex: 1, fontSize: 15, color: ink }]}>
        {name}
      </Text>
      {locked && <Lock />}
      {selected && action !== undefined ? (
        <Pressable
          onPress={action.onPress}
          accessibilityRole="button"
          {...(action.accessibilityLabel !== undefined && {
            accessibilityLabel: action.accessibilityLabel,
          })}
          hitSlop={8}
          style={press({ minHeight: 44, paddingLeft: 12, justifyContent: "center" })}
        >
          <Text style={[type.bodyBold, { fontSize: 15, color: colors.azureInk }]}>
            {action.label}
          </Text>
        </Pressable>
      ) : (
        <Text style={[type.body, { fontSize: 13, paddingLeft: 12, color: colors.textSecondary }]}>
          {meta}
        </Text>
      )}
    </Pressable>
  );
}
