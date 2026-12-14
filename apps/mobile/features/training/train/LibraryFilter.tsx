import React from "react";
import { ScrollView, View } from "react-native";
import { Chip } from "../../../components/Chip";
import { LibrarySearch } from "../library/LibrarySearch";

export type LibraryFilterProps<F extends string> = {
  text: string;
  onText: (text: string) => void;
  placeholder: string;
  filters: readonly { value: F; label: string }[];
  filter: F;
  onFilter: (filter: F) => void;
};

/** A list's search field over one row of category chips. */
export function LibraryFilter<F extends string>({
  text,
  onText,
  placeholder,
  filters,
  filter,
  onFilter,
}: LibraryFilterProps<F>): React.ReactElement {
  return (
    <View style={{ gap: 12 }}>
      <LibrarySearch value={text} onChange={onText} placeholder={placeholder} />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginHorizontal: -18 }}
        contentContainerStyle={{ gap: 8, paddingHorizontal: 18 }}
      >
        {filters.map((f) => (
          <Chip
            key={f.value}
            label={f.label}
            uppercase={false}
            active={f.value === filter}
            onPress={() => onFilter(f.value)}
          />
        ))}
      </ScrollView>
    </View>
  );
}
