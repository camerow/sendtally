import React from "react";
import { Text, View } from "react-native";
import { colors, fonts } from "@sendtally/design/tokens";
import { RunDock } from "../../components/RunDock";

export type ClimbDockProps = {
  /** "First climb" or "Next climb" over the grades; none over a climb on now. */
  title?: string;
  /** Right of the title, as the discipline switch. */
  aside?: React.ReactNode;
  children: React.ReactNode;
  tone?: "soft" | "gold";
};

/** The live session's body in the shared dock: a title over the grades, or the climb on now. */
export function ClimbDock({
  title,
  aside,
  children,
  tone = "soft",
}: ClimbDockProps): React.ReactElement {
  return (
    <RunDock tone={tone}>
      <View style={{ flex: 1, minWidth: 0, gap: 12 }}>
        {(title !== undefined || aside !== undefined) && (
          <View
            style={{
              minHeight: 32,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 17, color: colors.gunmetal }}>
              {title}
            </Text>
            {aside}
          </View>
        )}
        {children}
      </View>
    </RunDock>
  );
}
