import React from "react";
import { Text, View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { elapsedClock } from "@sendtally/features/sessions";
import { Button } from "../components/Button";
import { IconButton } from "../components/IconButton";
import { RowFill } from "../components/RowFill";
import { type } from "../type";
import { ON_DARK_MUTED, ON_DARK_TRACK, restRowVM, type Rest } from "@sendtally/features/workouts";
import { Label } from "../components/Label";

export type RestRowProps =
  | {
      rest: Rest;
      left: number;
      onMore: () => void;
      onSkip: () => void;
      /** A dark band over the run's dock, its clock large. */
      dock?: boolean;
    }
  /** A rest still to start, which waits for play. */
  | { rest: null; seconds: number; onStart: () => void };

/**
 * A rest counting down inline, one height everywhere: a gold fill drains with it, and it takes
 * more time or a skip. A row of the set table between sets, and between the cards.
 */
export function RestRow(props: RestRowProps): React.ReactElement {
  if (props.rest === null) return <IdleRest seconds={props.seconds} onStart={props.onStart} />;
  const { rest, left, onMore, onSkip, dock = false } = props;
  const vm = restRowVM(rest, left);
  if (dock)
    return (
      <DockRest
        clock={vm.clock}
        share={vm.share}
        label={vm.label}
        onMore={onMore}
        onSkip={onSkip}
      />
    );
  return (
    <View
      accessibilityLabel={vm.label}
      style={{
        minHeight: 48,
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingLeft: 12,
        paddingRight: 6,
        borderRadius: 10,
        overflow: "hidden",
        backgroundColor: colors.surfaceSoft,
      }}
    >
      <RowFill share={vm.share} color={colors.gold} opacity={0.55} />
      <View style={{ flex: 1, gap: 2 }}>
        <View style={{ flexDirection: "row", alignItems: "baseline", gap: 8 }}>
          <Text style={[type.bodyBold, { fontSize: 13, color: colors.gunmetal }]}>
            {t("hang.rest")}
          </Text>
          <Text style={[type.monoBold, { fontSize: 20, color: colors.gunmetal }]}>{vm.clock}</Text>
        </View>
      </View>
      <Button label={t("activities.restMore")} onPress={onMore} variant="link" height={40} />
      <Button label={t("activities.restSkip")} onPress={onSkip} variant="link" height={40} />
    </View>
  );
}

function IdleRest({
  seconds,
  onStart,
}: {
  seconds: number;
  onStart: () => void;
}): React.ReactElement {
  return (
    <View
      style={{
        minHeight: 48,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingLeft: 12,
        paddingRight: 4,
        borderRadius: 10,
        backgroundColor: colors.surfaceSoft,
      }}
    >
      <Text style={[type.bodyBold, { fontSize: 13, color: colors.gunmetal }]}>
        {t("hang.rest")}
      </Text>
      <Text style={[type.monoBold, { flex: 1, fontSize: 20, color: colors.gunmetal }]}>
        {elapsedClock(seconds)}
      </Text>
      <IconButton
        icon="play"
        label={t("tally.startRest")}
        onPress={onStart}
        color={colors.gunmetal}
        size={40}
        iconSize={16}
      />
    </View>
  );
}

function DockRest({
  clock,
  share,
  label,
  onMore,
  onSkip,
}: {
  clock: string;
  share: number;
  label: string;
  onMore: () => void;
  onSkip: () => void;
}): React.ReactElement {
  return (
    <View
      accessibilityLabel={label}
      style={{
        gap: 6,
        paddingTop: 12,
        paddingBottom: 24,
        paddingHorizontal: 18,
        borderTopLeftRadius: 22,
        borderTopRightRadius: 22,
        backgroundColor: colors.gunmetal,
        marginBottom: -14,
      }}
    >
      <Label small color={ON_DARK_MUTED}>
        {t("hang.rest")}
      </Label>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Text
          style={[type.display, { flex: 1, fontSize: 56, lineHeight: 62, color: colors.white }]}
        >
          {clock}
        </Text>
        <Button
          label={t("activities.restMore")}
          onPress={onMore}
          variant="outlineDark"
          height={44}
        />
        <Button
          label={t("activities.restSkip")}
          onPress={onSkip}
          variant="outlineDark"
          height={44}
        />
      </View>
      <View
        style={{ height: 4, borderRadius: 2, backgroundColor: ON_DARK_TRACK, overflow: "hidden" }}
      >
        <View
          style={{ width: `${Math.round(share * 100)}%`, height: 4, backgroundColor: colors.white }}
        />
      </View>
    </View>
  );
}
