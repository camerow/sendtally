import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import type { TallyChip } from "@sendtally/features/log-session";
import { colors, fonts } from "@sendtally/design/tokens";
import { press } from "../../lib/press";

export type GradeGridProps = {
  chips: readonly TallyChip[];
  /** The climber's usual grade, drawn raised with the grades either side of it. */
  usual: number;
  onPick: (key: string) => void;
};

const COLUMNS = 6;
const CHIP = 52;
const GAP = 8;
const SPREAD = 2;

/** The dock's grades six to a row, two rows in view, opened at the row with the usual grade. */
export function GradeGrid({ chips, usual, onPick }: GradeGridProps): React.ReactElement {
  const scroller = React.useRef<ScrollView>(null);
  const first = chips[0]?.key;
  const open = React.useEffectEvent(() => {
    const row = Math.max(0, Math.floor((usual - SPREAD) / COLUMNS));
    scroller.current?.scrollTo({ y: row * (CHIP + GAP), animated: false });
  });
  React.useEffect(() => open(), [first]);
  const rows = Array.from({ length: Math.ceil(chips.length / COLUMNS) }, (_, r) =>
    chips.slice(r * COLUMNS, r * COLUMNS + COLUMNS)
  );
  return (
    <ScrollView
      ref={scroller}
      style={{ maxHeight: CHIP * 2 + GAP }}
      contentContainerStyle={{ gap: GAP }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {rows.map((row, r) => (
        <View key={r} style={{ flexDirection: "row", gap: GAP }}>
          {row.map((chip, c) => {
            const near = Math.abs(r * COLUMNS + c - usual) <= SPREAD;
            return (
              <Pressable
                key={chip.key}
                onPress={() => onPick(chip.key)}
                accessibilityRole="button"
                accessibilityLabel={chip.label}
                style={press({
                  flex: 1,
                  height: CHIP,
                  borderRadius: 12,
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 1,
                  borderColor: colors.lineOnLightStrong,
                  backgroundColor: chip.colour ?? (near ? colors.white : "transparent"),
                })}
              >
                {chip.colour === undefined && (
                  <Text
                    numberOfLines={1}
                    style={{
                      fontFamily: near ? fonts.sansSemiBold : fonts.sans,
                      fontSize: 17,
                      color: colors.gunmetal,
                    }}
                  >
                    {chip.label}
                  </Text>
                )}
              </Pressable>
            );
          })}
          {Array.from({ length: COLUMNS - row.length }, (_, i) => (
            <View key={`gap-${i}`} style={{ flex: 1 }} />
          ))}
        </View>
      ))}
    </ScrollView>
  );
}
