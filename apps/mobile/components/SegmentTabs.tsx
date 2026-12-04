import React from "react";
import { Pressable, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from "react-native-reanimated";
import { colors, fonts } from "@sendtally/design/tokens";

export type SegmentTab<T extends string> = { value: T; label: string };

export type SegmentTabsProps<T extends string> = {
  options: readonly SegmentTab<T>[];
  value: T;
  onChange: (value: T) => void;
  /** The page in view as a fractional index, as a SegmentPager drags it. */
  progress: SharedValue<number>;
};

const HEIGHT = 40;
const LINE = 2;

/** A page's segments as words on a hairline; the underline follows the page as it slides. */
export function SegmentTabs<T extends string>({
  options,
  value,
  onChange,
  progress,
}: SegmentTabsProps<T>): React.ReactElement {
  const [slot, setSlot] = React.useState(0);
  const width = useSharedValue(0);
  const underline = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.get() * width.get() }],
  }));
  return (
    <View
      accessibilityRole="tablist"
      onLayout={(e) => {
        const next = e.nativeEvent.layout.width / options.length;
        setSlot(next);
        width.set(next);
      }}
      style={{
        flexDirection: "row",
        borderBottomWidth: 1,
        borderBottomColor: colors.lineOnLight,
      }}
    >
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            style={{ flex: 1, height: HEIGHT, alignItems: "center", justifyContent: "center" }}
          >
            <Text
              numberOfLines={1}
              style={{
                fontFamily: on ? fonts.sansSemiBold : fonts.sansMedium,
                fontSize: 14,
                color: on ? colors.gunmetal : colors.textSecondary,
              }}
            >
              {o.label}
            </Text>
          </Pressable>
        );
      })}
      {slot > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: "absolute",
              left: slot * 0.2,
              bottom: -1,
              width: slot * 0.6,
              height: LINE,
              borderRadius: 1,
              backgroundColor: colors.gunmetal,
            },
            underline,
          ]}
        />
      )}
    </View>
  );
}
