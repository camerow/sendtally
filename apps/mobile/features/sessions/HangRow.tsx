import React from "react";
import { Text } from "react-native";
import type { HangHistoryRow } from "@sendtally/api-client";
import {
  hangAt,
  hangEffortLabel,
  hangMetaLabel,
  hangTitle,
  sessionDay,
} from "@sendtally/features/sessions";
import { useWeightUnit } from "@sendtally/features/activities";
import { t } from "@sendtally/features/i18n";
import { useApi } from "../../lib/api";
import { LogRow, rowMeta } from "../../components/LogRow";
import { StravaMark } from "../../components/StravaMark";
import { SESSION_ROW_HEIGHT } from "./SessionRow";

/** A hang session carries no tags, so it is one plain row tall before any block line. */
export const HANG_ROW_HEIGHT = SESSION_ROW_HEIGHT;

export type HangRowProps = {
  hang: HangHistoryRow;
  onPress: () => void;
  inset?: boolean;
  divider?: boolean;
  /** "Winter base · W4" when it ran one of a block's workouts. */
  blockTag?: string;
};

/** A hangboard session in the log, on the log's one row grid. */
export function HangRow({
  hang,
  onPress,
  inset = false,
  divider = true,
  blockTag,
}: HangRowProps): React.ReactElement {
  const { weekday, day } = sessionDay({ start_at: hangAt(hang) });
  const title = hangTitle(hang);
  const meta = hangMetaLabel(hang, useWeightUnit(useApi()));
  const effort = hangEffortLabel(hang);
  const onStrava = hang.stravaActivityId !== null;
  const spoken = [
    title,
    `${weekday} ${day}`,
    meta,
    blockTag ?? null,
    effort,
    onStrava ? t("sessions.postedToStrava") : null,
  ]
    .filter((part) => part !== null)
    .join(", ");

  return (
    <LogRow
      weekday={weekday}
      day={day}
      title={title}
      titleMark={onStrava ? <StravaMark /> : undefined}
      sub={meta}
      rpe={hang.rpe}
      onPress={onPress}
      accessibilityLabel={spoken}
      inset={inset}
      divider={divider}
    >
      {blockTag !== undefined && (
        <Text numberOfLines={1} style={rowMeta}>
          {blockTag}
        </Text>
      )}
    </LogRow>
  );
}
