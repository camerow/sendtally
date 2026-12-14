import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { colors, fonts } from "@sendtally/design/tokens";
import { press } from "../lib/press";

export type GradeChip = { key: string; label: string; colour?: string };

export type GradeChipsProps = {
  chips: readonly GradeChip[];
  /** The grade picked, filled in a row; a grid adds a climb on each press and holds none. */
  active?: string | null;
  /** The user's usual grade: a row opens at it, and a grid opens at its row and raises the grades either side. */
  startIndex: number;
  /** One line that scrolls sideways, as a form has, or six to a row with two rows in view, as a dock has. */
  layout?: "row" | "grid";
  /** In a row, space before the first chip and after the last: the screen's gutter, or none inside a card. */
  inset?: number;
  onPick: (key: string) => void;
};

const ROW = { chip: 56, height: 44, gap: 8 } as const;
const GRID = { columns: 6, height: 52, gap: 8, spread: 2 } as const;

/** The one grade picker: grades, or a gym's circuit colours, to press. */
export function GradeChips({
  chips,
  active = null,
  startIndex,
  layout = "row",
  inset = 18,
  onPick,
}: GradeChipsProps): React.ReactElement {
  const scroller = React.useRef<ScrollView>(null);
  const first = chips[0]?.key;
  const grid = layout === "grid";
  const open = React.useEffectEvent(() => {
    scroller.current?.scrollTo(
      grid
        ? {
            y:
              Math.max(0, Math.floor((startIndex - GRID.spread) / GRID.columns)) *
              (GRID.height + GRID.gap),
            animated: false,
          }
        : { x: Math.max(0, startIndex - 1) * (ROW.chip + ROW.gap), animated: false }
    );
  });
  React.useEffect(() => open(), [first]);
  const chip = (c: GradeChip, index: number): React.ReactElement => {
    const on = c.key === active;
    const plain = c.colour === undefined;
    const near = Math.abs(index - startIndex) <= GRID.spread;
    return (
      <Pressable
        key={c.key}
        onPress={() => onPick(c.key)}
        accessibilityRole="button"
        accessibilityState={{ selected: on }}
        accessibilityLabel={c.label}
        style={press([
          { borderRadius: 12, alignItems: "center", justifyContent: "center" },
          grid
            ? {
                flex: 1,
                height: GRID.height,
                borderWidth: 1,
                borderColor: colors.lineOnLightStrong,
                backgroundColor: c.colour ?? (near ? colors.white : "transparent"),
              }
            : {
                minWidth: ROW.chip,
                height: ROW.height,
                flexDirection: "row",
                gap: 5,
                paddingHorizontal: 10,
                backgroundColor: on ? colors.gunmetal : colors.surfaceSoft,
              },
        ])}
      >
        {!grid && !plain && (
          <View
            style={{
              width: 10,
              height: 10,
              borderRadius: 5,
              backgroundColor: c.colour,
              borderWidth: 1,
              borderColor: colors.lineOnLightStrong,
            }}
          />
        )}
        {(!grid || plain) && (
          <Text
            numberOfLines={1}
            style={
              grid
                ? {
                    fontFamily: near ? fonts.sansSemiBold : fonts.sans,
                    fontSize: 17,
                    color: colors.gunmetal,
                  }
                : {
                    fontFamily: fonts.monoSemiBold,
                    fontSize: 14,
                    color: on ? colors.white : colors.gunmetal,
                  }
            }
          >
            {c.label}
          </Text>
        )}
      </Pressable>
    );
  };
  if (!grid)
    return (
      <ScrollView
        ref={scroller}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ gap: ROW.gap, paddingHorizontal: inset }}
      >
        {chips.map(chip)}
      </ScrollView>
    );
  const rows = Array.from({ length: Math.ceil(chips.length / GRID.columns) }, (_, r) =>
    chips.slice(r * GRID.columns, r * GRID.columns + GRID.columns)
  );
  return (
    <ScrollView
      ref={scroller}
      style={{ maxHeight: GRID.height * 2 + GRID.gap }}
      contentContainerStyle={{ gap: GRID.gap }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {rows.map((row, r) => (
        <View key={r} style={{ flexDirection: "row", gap: GRID.gap }}>
          {row.map((c, i) => chip(c, r * GRID.columns + i))}
          {Array.from({ length: GRID.columns - row.length }, (_, i) => (
            <View key={`gap-${i}`} style={{ flex: 1 }} />
          ))}
        </View>
      ))}
    </ScrollView>
  );
}
