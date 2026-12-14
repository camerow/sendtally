import React from "react";
import { View, type DimensionValue } from "react-native";
import { colors, radius } from "@sendtally/design/tokens";

export type SkeletonProps = {
  width: DimensionValue;
  height: number;
  /** A disc, as a week strip's day. */
  round?: boolean;
  onDark?: boolean;
};

/** A grey shape where something is still loading, sized like what will land there. */
export function Skeleton({
  width,
  height,
  round = false,
  onDark = false,
}: SkeletonProps): React.ReactElement {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width,
        height,
        borderRadius: round ? height / 2 : Math.min(radius.control, height / 2),
        backgroundColor: onDark ? colors.lineOnDark : colors.lineOnLight,
      }}
    />
  );
}
