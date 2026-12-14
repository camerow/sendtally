import React from "react";
import { View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { Icon } from "../../components/Icon";

export type ClimbMarkKind = "sent" | "tried" | "current" | "empty";

/** The circle at a climb row's start: a tick once sent, a ring while tried, gold for the one on now, dashed for none yet. */
export function ClimbMark({ kind }: { kind: ClimbMarkKind }): React.ReactElement {
  if (kind === "sent")
    return (
      <View
        style={{
          width: 20,
          height: 20,
          borderRadius: 10,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.fern,
        }}
      >
        <Icon name="check" size={12} strokeWidth={3} color={colors.white} />
      </View>
    );
  return (
    <View
      style={{
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: kind === "current" ? 3 : 1.5,
        borderStyle: kind === "empty" ? "dashed" : "solid",
        borderColor:
          kind === "current"
            ? colors.gold
            : kind === "empty"
              ? colors.lineOnLightStrong
              : "rgba(64,63,76,0.5)",
      }}
    />
  );
}
