import React from "react";
import { Pressable, Text, View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { Lock } from "../../../components/Lock";
import { pressRow } from "../../../lib/press";
import { holdProps } from "../components/holdProps";
import type { LongPress } from "../components/types";
import { type } from "../type";
import { YoursTag } from "./YoursTag";

export type LibraryItemRowProps = {
  name: string;
  /** Its category and length, or what it is. */
  sub?: string | null;
  /** The next planned day, or the best set. */
  value?: string | null;
  yours?: boolean;
  /** The last row of its list draws no rule under it. */
  last?: boolean;
  onPress?: () => void;
  locked?: boolean;
  hold?: LongPress;
};

/** A workout, exercise or block in a list: its name, what it is, and one value at the trailing edge. */
export function LibraryItemRow({
  name,
  sub,
  value,
  yours = false,
  last = false,
  onPress,
  locked = false,
  hold,
}: LibraryItemRowProps): React.ReactElement {
  return (
    <Pressable
      onPress={onPress}
      disabled={onPress === undefined}
      accessibilityRole="button"
      accessibilityLabel={
        locked
          ? t("common.membersOnly", { label: name })
          : [name, sub, value].filter(Boolean).join(", ")
      }
      {...holdProps(hold)}
      style={pressRow({
        minHeight: 60,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 10,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: colors.lineOnLightSoft,
      })}
    >
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Text
            numberOfLines={1}
            style={[
              type.bodyBold,
              { flexShrink: 1, fontSize: 16, color: locked ? colors.textMuted : colors.gunmetal },
            ]}
          >
            {name}
          </Text>
          {yours && <YoursTag />}
        </View>
        {sub !== undefined && sub !== null && sub !== "" && (
          <Text
            numberOfLines={1}
            style={[type.body, { fontSize: 13, color: colors.textSecondary }]}
          >
            {sub}
          </Text>
        )}
      </View>
      {locked ? (
        <Lock />
      ) : (
        value !== undefined &&
        value !== null && (
          <Text style={[type.body, { fontSize: 13, color: colors.textSecondary }]}>{value}</Text>
        )
      )}
    </Pressable>
  );
}
