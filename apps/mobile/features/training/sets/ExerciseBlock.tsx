import React from "react";
import { Pressable, View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { Button } from "../components/Button";

export type ExerciseBlockProps = {
  /** Its `ExerciseHead`, or a superset's head and member list. */
  head: React.ReactNode;
  children?: React.ReactNode;
  /** Add set or Add round, a link under its rows. */
  add?: { label: string; accessibilityLabel?: string; onPress: () => void };
  /** The block's timer, beside Add set and filling the rest of its line. */
  action?: { label: string; onPress: () => void };
  /** A press on the block outside its controls, such as a climbing card taking the grade picker. */
  onPress?: () => void;
};

/** One exercise, or one superset, on every screen and for every kind: flat, a head, its rows, a rule under it. */
export function ExerciseBlock({
  head,
  children,
  add,
  action,
  onPress,
}: ExerciseBlockProps): React.ReactElement {
  return (
    <Pressable
      accessible={false}
      disabled={onPress === undefined}
      onPress={onPress}
      style={{
        gap: 4,
        paddingTop: 12,
        paddingBottom: add === undefined ? 12 : 4,
        borderBottomWidth: 1,
        borderBottomColor: colors.lineOnLight,
      }}
    >
      {head}
      {children}
      {add !== undefined && (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            minHeight: 44,
            marginLeft: -13,
          }}
        >
          <Button
            label={add.label}
            {...(add.accessibilityLabel !== undefined && {
              accessibilityLabel: add.accessibilityLabel,
            })}
            onPress={add.onPress}
            variant="link"
            icon="plus"
            height={44}
          />
          {action !== undefined && (
            <Button
              label={action.label}
              onPress={action.onPress}
              variant="primary"
              icon="play"
              height={44}
              style={{ flex: 1 }}
            />
          )}
        </View>
      )}
    </Pressable>
  );
}
