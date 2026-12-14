import React from "react";
import { View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { useSharedValue } from "react-native-reanimated";
import { HeroBand } from "./HeroBand";
import { SegmentPager } from "./SegmentPager";
import { SegmentTabs, type SegmentTab } from "./SegmentTabs";

export type TabPagesProps<T extends string> = {
  options: readonly SegmentTab<T>[];
  value: T;
  onChange: (value: T) => void;
  renderPage: (value: T) => React.ReactNode;
  /** The segments in the tab's dark hero, with the account; each page leads with its own HeroBand. */
  hero?: boolean;
  /** In the hero, before the account button. */
  trailing?: React.ReactNode;
};

/** A tab's segments under its header: underlined words over pages that swipe between them. */
export function TabPages<T extends string>({
  options,
  value,
  onChange,
  renderPage,
  hero = false,
  trailing,
}: TabPagesProps<T>): React.ReactElement {
  const progress = useSharedValue(
    Math.max(
      0,
      options.findIndex((o) => o.value === value)
    )
  );
  return (
    <View style={{ flex: 1, backgroundColor: colors.white }}>
      {hero ? (
        <HeroBand
          tabs={
            <SegmentTabs
              options={options}
              value={value}
              onChange={onChange}
              progress={progress}
              onDark
            />
          }
          trailing={trailing}
        />
      ) : (
        <View style={{ paddingHorizontal: 18 }}>
          <SegmentTabs options={options} value={value} onChange={onChange} progress={progress} />
        </View>
      )}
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
