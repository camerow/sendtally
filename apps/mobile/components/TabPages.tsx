import React from "react";
import { View } from "react-native";
import { useSharedValue } from "react-native-reanimated";
import { SegmentPager } from "./SegmentPager";
import { SegmentTabs, type SegmentTab } from "./SegmentTabs";

export type TabPagesProps<T extends string> = {
  options: readonly SegmentTab<T>[];
  value: T;
  onChange: (value: T) => void;
  renderPage: (value: T) => React.ReactNode;
};

/** A tab's segments under its header: underlined words over pages that swipe between them. */
export function TabPages<T extends string>({
  options,
  value,
  onChange,
  renderPage,
}: TabPagesProps<T>): React.ReactElement {
  const progress = useSharedValue(
    Math.max(
      0,
      options.findIndex((o) => o.value === value)
    )
  );
  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 18 }}>
        <SegmentTabs options={options} value={value} onChange={onChange} progress={progress} />
      </View>
      <SegmentPager
        options={options}
        value={value}
        onChange={onChange}
        progress={progress}
        renderPage={renderPage}
      />
    </View>
  );
}
