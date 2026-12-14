import React from "react";
import { Pressable, View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { AddButton } from "../../../components/AddButton";
import { press } from "../../../lib/press";
import { HangIcon } from "../components/HangIcon";
import { Title } from "../components/Title";
import { libraryTitle } from "./libraryTitle";
import { newLabel } from "./newLabel";
import type { LibraryPart } from "./types";

export type LibraryCardProps = {
  part: LibraryPart;
  /** Opens its whole list. */
  onOpen: () => void;
  onAdd: () => void;
  addLocked: boolean;
  /** Its first few, or what it holds. */
  children: React.ReactNode;
};

/** One part of the training library as a soft card: its name opening the list, a plus, and its first rows. */
export function LibraryCard({
  part,
  onOpen,
  onAdd,
  addLocked,
  children,
}: LibraryCardProps): React.ReactElement {
  const title = libraryTitle(part);
  return (
    <View
      style={{
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 12,
        borderRadius: 18,
        backgroundColor: colors.surfaceSoft,
        gap: 4,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Pressable
          onPress={onOpen}
          accessibilityRole="button"
          accessibilityLabel={title}
          style={press({
            flex: 1,
            minHeight: 44,
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
          })}
        >
          <Title size={22} color={colors.gunmetal}>
            {title}
          </Title>
          <HangIcon name="forward" color={colors.gunmetal} size={14} strokeWidth={2.4} />
        </Pressable>
        <AddButton label={newLabel(part)} onPress={onAdd} locked={addLocked} />
      </View>
      {children}
    </View>
  );
}
