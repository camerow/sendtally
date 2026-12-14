import React from "react";
import { View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { colors } from "@sendtally/design/tokens";
import { AccountButton } from "./AccountButton";
import { OfflinePill } from "./OfflinePill";

export type HeroBandProps = {
  /** The tab's segments; the offline pill and the account button sit at their trailing edge. */
  tabs?: React.ReactNode;
  /** More at the tabs' trailing edge, before the account button. */
  trailing?: React.ReactNode;
  /** What the page leads with, under the tabs or on its own as a page's top. */
  children?: React.ReactNode;
};

function Rings(): React.ReactElement {
  return (
    <Svg
      width={260}
      height={260}
      viewBox="0 0 260 260"
      fill="none"
      stroke={colors.white}
      strokeOpacity={0.07}
      strokeWidth={1.5}
      style={{ position: "absolute", right: -70, top: -20 }}
      accessibilityElementsHidden
    >
      <Path d="M130 20c50 0 100 35 105 95s-40 120-105 125S20 190 22 130 80 20 130 20z" />
      <Path d="M130 48c38 0 76 28 80 72s-30 92-80 96-84-38-82-84 44-84 82-84z" />
      <Path d="M132 76c26 0 50 20 53 50s-20 62-53 64-56-26-55-58 29-56 55-56z" />
      <Path d="M133 104c13 0 26 10 27 26s-10 32-27 33-28-13-28-30 14-29 28-29z" />
    </Svg>
  );
}

/** The gunmetal top of a tab: its segments and the account, then the page's lead. */
export function HeroBand({ tabs, trailing, children }: HeroBandProps): React.ReactElement {
  return (
    <View
      style={{
        overflow: "hidden",
        paddingHorizontal: 18,
        paddingBottom: children === undefined ? 0 : 20,
        backgroundColor: colors.gunmetal,
      }}
    >
      {children !== undefined && <Rings />}
      {tabs !== undefined && (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, height: 48 }}>
          <View style={{ flex: 1 }}>{tabs}</View>
          <OfflinePill onDark />
          {trailing}
          <AccountButton onDark />
        </View>
      )}
      {children}
    </View>
  );
}
