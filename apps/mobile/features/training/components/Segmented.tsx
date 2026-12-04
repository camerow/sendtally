import React from "react";
import { Pressable, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { colors } from "@sendtally/design/tokens";
import { SEGMENT_MS } from "../../../components/SegmentPager";
import { type } from "../type";

export type SegmentedOption<T extends string> = { value: T; label: string };

export type SegmentedProps<T extends string> = {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  height?: number;
  /** A fractional index the underline follows, as a SegmentPager drags it; else it slides on change. */
  progress?: SharedValue<number>;
};

const LINE = 2;

/** Tabs on a hairline, the chosen one underlined; the underline slides as the choice changes. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  height = 44,
  progress,
}: SegmentedProps<T>): React.ReactElement {
  const index = options.findIndex((o) => o.value === value);
  const own = useSharedValue(index);
  React.useEffect(() => {
    own.set(withTiming(index, { duration: SEGMENT_MS }));
  }, [index, own]);
  const at = progress ?? own;
  const [inner, setInner] = React.useState(0);
  const slot = inner / options.length;
  const width = useSharedValue(0);
  const underline = useAnimatedStyle(() => ({
    transform: [{ translateX: at.get() * width.get() }],
  }));

  return (
    <View
      accessibilityRole="tablist"
      onLayout={(e) => {
        const next = e.nativeEvent.layout.width;
        setInner(next);
        width.set(next / options.length);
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
            style={{
              flex: 1,
              height,
              alignItems: "center",
              justifyContent: "center",
              borderBottomWidth: on && inner === 0 ? LINE : 0,
              borderBottomColor: colors.gunmetal,
            }}
          >
            <Text
              numberOfLines={1}
              style={[
                type.bodyBold,
                { fontSize: 14, color: on ? colors.gunmetal : colors.textSecondary },
              ]}
            >
              {o.label}
            </Text>
          </Pressable>
        );
      })}
      {inner > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: "absolute",
              left: 0,
              bottom: -1,
              width: slot,
              height: LINE,
              backgroundColor: colors.gunmetal,
            },
            underline,
          ]}
        />
      )}
    </View>
  );
}
