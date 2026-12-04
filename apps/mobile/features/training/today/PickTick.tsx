import React from "react";
import { Pressable, View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { press } from "../../../lib/press";
import { HangIcon } from "../components/HangIcon";

export type PickTickProps = { name: string; picked: boolean; onPress: () => void };

/** The tick that picks a run to reschedule with others, at the row's trailing edge. */
export function PickTick({ name, picked, onPress }: PickTickProps): React.ReactElement {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityLabel={name}
      accessibilityState={{ checked: picked }}
      hitSlop={4}
      style={press({
        width: 44,
        height: 44,
        marginRight: -8,
        alignItems: "center",
        justifyContent: "center",
      })}
    >
      <View
        style={{
          width: 26,
          height: 26,
          borderRadius: 13,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: picked ? colors.azureInk : "transparent",
          borderWidth: picked ? 0 : 1.5,
          borderColor: colors.lineOnLightStrong,
        }}
      >
        {picked && <HangIcon name="check" color={colors.white} size={14} strokeWidth={3} />}
      </View>
    </Pressable>
  );
}
