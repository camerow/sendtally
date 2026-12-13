import React from "react";
import { Text } from "react-native";
import type { SessionRow as SessionRowData } from "@sendtally/api-client";
import {
  isUnscored,
  sessionDay,
  sessionTallyLabel,
  topSendLabel,
} from "@sendtally/features/sessions";
import { t } from "@sendtally/features/i18n";
import { LogRow, rowMeta } from "../../components/LogRow";
import { StravaMark } from "../../components/StravaMark";
import { RowTags, ROW_TAGS_HEIGHT } from "./RowTags";
import { useDisplayScales } from "@sendtally/features/settings";

export const SESSION_ROW_HEIGHT = 59;

/** The extra line naming the block and week a session of a block's workouts ran in. */
export const BLOCK_TAG_HEIGHT = 17;

export function sessionRowHeight(session: SessionRowData): number {
  return SESSION_ROW_HEIGHT + (session.tags.length > 0 ? ROW_TAGS_HEIGHT : 0);
}

export type SessionRowProps = {
  session: SessionRowData;
  title: string;
  onPress: () => void;
  /** The last cell is the caller's: a chevron in the log, a remove control in the composer. */
  trailing?: React.ReactNode;
  /** Inside a group that already sets the row in from the screen edge. */
  inset?: boolean;
  /** The hairline under the row, dropped on the last row of a group that has its own edge. */
  divider?: boolean;
  /** "Winter base · W4" when it ran one of a block's workouts. */
  blockTag?: string;
};

export function SessionRow({
  session,
  title,
  onPress,
  trailing,
  inset = false,
  divider = true,
  blockTag,
}: SessionRowProps): React.ReactElement {
  const { weekday, day } = sessionDay(session);
  const scales = useDisplayScales();
  const meta = sessionTallyLabel(session, scales);
  const sub = sessionTallyLabel(session, scales, false);
  const top = topSendLabel(session, scales);
  const rpe = isUnscored(session) ? null : session.rpe;
  const onStrava = session.strava_activity_id !== null;
  const spoken = [
    title,
    `${weekday} ${day}`,
    meta,
    blockTag ?? null,
    rpe === null ? null : t("common.effortValue", { n: rpe }),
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
      sub={sub}
      value={top}
      rpe={rpe}
      onPress={onPress}
      accessibilityLabel={spoken}
      trailing={trailing}
      inset={inset}
      divider={divider}
    >
      {blockTag !== undefined && (
        <Text numberOfLines={1} style={rowMeta}>
          {blockTag}
        </Text>
      )}
      <RowTags tags={session.tags} />
    </LogRow>
  );
}

export { rowMeta, rowTitle } from "../../components/LogRow";
