import React from "react";
import { Pressable, Text, View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { Icon } from "../../../components/Icon";
import { press } from "../../../lib/press";
import { CheckBox } from "../components/CheckBox";
import { type } from "../type";
import { SET_COLUMNS } from "./setColumns";

/** How far a selected row's tint reaches past its columns, so the tick and Remove do not touch its edge. */
const TINT_BLEED = 6;

export type SetRowProps = {
  /** Its place, quietest in the row: "1", "B2", "Lap 3"; "" for a checklist line, which has none. */
  position: string;
  /** A superset member's or a climb's name, on its own line over the row. */
  name?: string;
  /** The row's fields or a kind's content, filling the grid after the position. */
  children: React.ReactNode;
  /** The RPE column, for a block that asks a set RPE: null keeps the column empty. Read mode widens it for a mark. */
  rpe?: React.ReactElement | null;
  /** Edit: the tick, or `trailing` in its place. Read: values as text, nothing trailing. */
  mode?: "edit" | "read";
  ticked?: boolean;
  onToggle?: () => void;
  /** In place of the tick, such as Start lap; null for a row with nothing trailing, such as a hang set. */
  trailing?: React.ReactNode;
  /** Names the set for screen readers: its tick and its select. */
  label: string;
  selected?: boolean;
  /** Pressing the row outside its inputs and tick selects it, and pressing it again unselects it. */
  onSelect?: () => void;
  /** Takes the row out: shown in place of the position while selected. */
  onRemove?: () => void;
  removeLabel?: string;
  testID?: string;
  /**
   * A row of the run or the review that reads as text until it is selected: a set still to come,
   * the one in hand (bolder), or one done (ticked in its position). Selected, it shows its fields.
   */
  state?: "plan" | "current" | "done";
  /** The set as text while it reads: "5 × 15 kg". */
  text?: string;
  /** Its RPE as read in the RPE column, or null for a dash. */
  rpeText?: string | null;
};

/** One row of the set grid, in the run, the review and the finished workout. */
export function SetRow({
  position,
  name,
  children,
  rpe,
  mode = "edit",
  ticked = false,
  onToggle,
  trailing,
  label,
  selected = false,
  onSelect,
  onRemove,
  removeLabel,
  testID,
  state,
  text,
  rpeText,
}: SetRowProps): React.ReactElement {
  const read = mode === "read";
  const reading = state !== undefined && !selected;
  const removing = selected && onRemove !== undefined;
  const place = removing ? (
    <Pressable
      onPress={onRemove}
      accessibilityRole="button"
      accessibilityLabel={removeLabel ?? label}
      hitSlop={{ top: 10, bottom: 10, left: 6 }}
      style={press([SET_COLUMNS.position, { paddingLeft: 3 }])}
    >
      <Icon name="minusCircle" color={colors.watermelonInk} size={24} strokeWidth={1.5} />
    </Pressable>
  ) : (
    <Pressable
      onPress={name === undefined ? onSelect : undefined}
      disabled={name !== undefined || onSelect === undefined}
      accessibilityRole={name === undefined && onSelect !== undefined ? "button" : undefined}
      {...(reading && {
        accessibilityLabel: [label, text, rpeText == null ? null : `RPE ${rpeText}`]
          .filter(Boolean)
          .join(", "),
      })}
      accessibilityState={{ selected }}
      hitSlop={{ top: 12, bottom: 12, left: 6 }}
      style={SET_COLUMNS.position}
    >
      {reading && state === "done" && trailing === null ? (
        <Icon name="check" color={colors.fern} size={14} strokeWidth={2.4} />
      ) : (
        <Text
          style={[
            state === "current" ? type.monoBold : type.mono,
            { fontSize: 12, color: state === "current" ? colors.gunmetal : colors.textMuted },
          ]}
        >
          {position}
        </Text>
      )}
    </Pressable>
  );
  const readRpe =
    state === "plan" ? null : (
      <Text
        style={[
          type.monoBold,
          {
            fontSize: 13,
            textAlign: "right",
            color: rpeText == null ? colors.textMuted : colors.gunmetal,
          },
        ]}
      >
        {rpeText ?? "–"}
      </Text>
    );
  return (
    <Pressable
      testID={testID}
      onPress={onSelect}
      disabled={onSelect === undefined}
      accessible={false}
      style={{
        marginHorizontal: -TINT_BLEED,
        paddingHorizontal: TINT_BLEED,
        borderRadius: 10,
        backgroundColor: selected ? colors.surfaceSoft : undefined,
      }}
    >
      {name !== undefined && (
        <Pressable
          onPress={onSelect}
          disabled={onSelect === undefined}
          accessibilityRole={onSelect === undefined ? undefined : "button"}
          accessibilityLabel={name}
          accessibilityState={{ selected }}
          style={[
            SET_COLUMNS.row,
            { alignItems: removing ? "center" : "baseline", paddingTop: read ? 6 : 11 },
          ]}
        >
          {place}
          <Text style={[type.bodyBold, { flex: 1, fontSize: 15, color: colors.gunmetal }]}>
            {name}
          </Text>
        </Pressable>
      )}
      <View style={[SET_COLUMNS.row, { minHeight: read ? 30 : reading ? 44 : 48 }]}>
        {position !== "" && (name === undefined ? place : <View style={SET_COLUMNS.position} />)}
        <View style={SET_COLUMNS.lead}>
          {reading ? (
            <Text
              numberOfLines={2}
              style={[
                state === "plan" ? type.mono : type.monoBold,
                {
                  flex: 1,
                  fontSize: 15,
                  color: state === "plan" ? colors.textSecondary : colors.gunmetal,
                },
              ]}
            >
              {text}
            </Text>
          ) : (
            children
          )}
        </View>
        {rpe !== undefined && (
          <View style={read ? SET_COLUMNS.rpeRead : SET_COLUMNS.rpe}>
            {reading ? readRpe : rpe}
          </View>
        )}
        {!read &&
          (trailing !== undefined ? (
            trailing
          ) : (
            <Pressable
              onPress={onToggle}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: ticked }}
              accessibilityLabel={label}
              style={press(SET_COLUMNS.tick)}
            >
              <CheckBox checked={ticked} color={colors.fern} />
            </Pressable>
          ))}
      </View>
    </Pressable>
  );
}
