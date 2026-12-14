import React from "react";
import { Pressable, Text, View } from "react-native";
import { colors, fonts } from "@sendtally/design/tokens";
import { press } from "../../lib/press";
import type { LogEmptyLink } from "./types";

export type LogEmptyProps = {
  title: string;
  body: string;
  links: readonly LogEmptyLink[];
};

/** An empty log: what will show here, then the ways in as plain links. */
export function LogEmpty({ title, body, links }: LogEmptyProps): React.ReactElement {
  return (
    <View style={{ paddingHorizontal: 18, paddingTop: 36, gap: 8 }}>
      <Text
        accessibilityRole="header"
        style={{ fontFamily: fonts.sansSemiBold, fontSize: 17, color: colors.gunmetal }}
      >
        {title}
      </Text>
      <Text
        style={{
          fontFamily: fonts.sans,
          fontSize: 15,
          lineHeight: 21,
          color: colors.textSecondary,
        }}
      >
        {body}
      </Text>
      <View style={{ marginTop: 20, gap: 4 }}>
        {links.map((link) => (
          <Pressable
            key={link.key}
            onPress={link.onPress}
            accessibilityRole="button"
            style={press({ minHeight: 48, justifyContent: "center", alignSelf: "flex-start" })}
          >
            <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.azureInk }}>
              {link.title}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
