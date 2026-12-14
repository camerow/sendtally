import React from "react";
import { View } from "react-native";
import { t } from "@sendtally/features/i18n";
import { LIVE_HEADER, MinimiseButton } from "../../../components/MinimiseButton";
import { Button } from "../components/Button";
import { IconButton } from "../components/IconButton";
import { useTimerSurface } from "./TimerSurface";

export type TimerHeaderProps = {
  muted: boolean;
  onEnd: () => void;
  onToggleMute: () => void;
};

/** Minimise, which leaves the run going on the live bar, then mute and End. */
export function TimerHeader({ muted, onEnd, onToggleMute }: TimerHeaderProps): React.ReactElement {
  const s = useTimerSurface();
  return (
    <View style={LIVE_HEADER}>
      <MinimiseButton color={s.ink} />
      <View style={{ flex: 1 }} />
      <IconButton
        icon={muted ? "muted" : "sound"}
        label={muted ? t("hang.unmute") : t("hang.mute")}
        onPress={onToggleMute}
        color={s.ink}
        border={s.line}
        iconSize={20}
      />
      <Button
        label={t("hang.end")}
        onPress={onEnd}
        variant={s.dark ? "goldText" : "plain"}
        height={44}
      />
    </View>
  );
}
