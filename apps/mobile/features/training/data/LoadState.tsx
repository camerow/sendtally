import React from "react";
import { View } from "react-native";
import type { QueryState } from "@sendtally/features/query";
import { t } from "@sendtally/features/i18n";
import { ScreenFrame } from "../../../components/ScreenFrame";
import { Skeleton } from "../../../components/Skeleton";
import { StatusBanner } from "../../../components/StatusBanner";

export type LoadStateProps = {
  state: QueryState<unknown>;
  onRetry: () => void;
  /** What failed to load, said in the banner; the training by default. */
  title?: string;
  /** Inside a detail screen's frame, so Back stays put while it loads or fails. */
  framed?: boolean;
  /** The shapes to hold while it loads, in place of the default rows. */
  skeleton?: React.ReactNode;
};

function Rows(): React.ReactElement {
  return (
    <View style={{ gap: 18, padding: 18 }}>
      <Skeleton width="60%" height={34} />
      <Skeleton width="40%" height={14} />
      <View style={{ gap: 22, paddingTop: 12 }}>
        {[0.62, 0.48, 0.55, 0.4].map((w) => (
          <View key={w} style={{ flexDirection: "row", gap: 16, alignItems: "center" }}>
            <Skeleton width={28} height={12} />
            <Skeleton width={`${w * 100}%`} height={12} />
          </View>
        ))}
      </View>
    </View>
  );
}

/** Grey shapes while something loads; if it fails, the amber banner with Retry. */
export function LoadState({
  state,
  onRetry,
  title,
  framed = false,
  skeleton,
}: LoadStateProps): React.ReactElement {
  const body: React.ReactNode =
    state.status === "error" ? (
      <View style={{ padding: 18 }}>
        <StatusBanner
          tone="amber"
          text={title ?? t("common.couldntLoad")}
          action={{ label: t("common.retry"), onPress: onRetry }}
        />
      </View>
    ) : (
      (skeleton ?? <Rows />)
    );
  return framed ? <ScreenFrame>{body}</ScreenFrame> : <>{body}</>;
}
