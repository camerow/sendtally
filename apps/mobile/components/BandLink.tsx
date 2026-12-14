import React from "react";
import { Pressable, Text } from "react-native";
import { colors, fonts } from "@sendtally/design/tokens";
import { pressRow } from "../lib/press";
import { Icon } from "./Icon";

export type BandLinkProps = { label: string; detail?: string; onPress: () => void };

/** A row at the foot of a dark hero that opens what the hero sums up. */
export function BandLink({ label, detail, onPress }: BandLinkProps): React.ReactElement {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[label, detail].filter(Boolean).join(", ")}
      style={pressRow({
        minHeight: 44,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginTop: 2,
        paddingVertical: 10,
        borderTopWidth: 1,
        borderTopColor: colors.lineOnDark,
      })}
    >
      <Text
        numberOfLines={3}
        style={{
          flex: 1,
          fontFamily: fonts.sansSemiBold,
          fontSize: 14,
          lineHeight: 19,
          color: colors.white,
        }}
      >
        {label}
      </Text>
      {detail !== undefined && (
        <Text
          style={{
            fontFamily: fonts.sansSemiBold,
            fontSize: 14,
            color: colors.textOnDarkSecondary,
          }}
        >
          {detail}
        </Text>
      )}
      <Icon name="chevron" size={14} strokeWidth={2} color={colors.white} />
    </Pressable>
  );
}
