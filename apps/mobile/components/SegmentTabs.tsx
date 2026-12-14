import React from "react";
import { Pressable, Text, View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { colors, fonts } from "@sendtally/design/tokens";

export type SegmentTab<T extends string> = { value: T; label: string };

export type SegmentTabsProps<T extends string> = {
  options: readonly SegmentTab<T>[];
  value: T;
  onChange: (value: T) => void;
  /** The page in view as a fractional index, as a SegmentPager drags it. */
  progress: SharedValue<number>;
  /** In a tab's hero: words from the leading edge, the one in view underlined in white. */
  onDark?: boolean;
};

const HEIGHT = 40;
const LINE = 2;

/** A page's segments as words on a hairline; the underline follows the page as it slides. */
export function SegmentTabs<T extends string>({
  options,
  value,
  onChange,
  progress,
  onDark = false,
}: SegmentTabsProps<T>): React.ReactElement {
  const underline = useAnimatedStyle(() => ({
    transform: [{ translateX: `${progress.get() * 100}%` }],
  }));
  if (onDark)
    return (
      <View accessibilityRole="tablist" style={{ flexDirection: "row", gap: 22 }}>
        {options.map((o) => {
          const on = o.value === value;
          return (
            <Pressable
              key={o.value}
              onPress={() => onChange(o.value)}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              style={{
                height: 46,
                justifyContent: "center",
                borderBottomWidth: LINE,
                borderBottomColor: on ? colors.white : "transparent",
              }}
            >
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: on ? fonts.sansSemiBold : fonts.sans,
                  fontSize: 15,
                  color: on ? colors.white : colors.textOnDarkSecondary,
                }}
              >
                {o.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    );
  return (
    <View
      accessibilityRole="tablist"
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
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: "absolute",
            left: 0,
            bottom: -1,
            width: `${100 / options.length}%`,
            alignItems: "center",
          },
          underline,
        ]}
      >
        <View
          style={{
            width: "60%",
            height: LINE,
            borderRadius: 1,
            backgroundColor: colors.gunmetal,
          }}
        />
      </Animated.View>
    </View>
  );
}
