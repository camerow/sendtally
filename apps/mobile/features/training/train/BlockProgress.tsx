import React from "react";
import { Text, View } from "react-native";
import {
  blockLastDay,
  blockWeekOn,
  type CalendarDate,
  type DatedBlock,
} from "@sendtally/core/hang";
import { colors } from "@sendtally/design/tokens";
import { dayMonth } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import { blockName } from "@sendtally/features/training";
import { type } from "../type";
import { BlockWeeks } from "./BlockWeeks";

export type BlockProgressProps = {
  block: DatedBlock;
  today: CalendarDate;
  /** Its dates under the name; left out, the week sits beside the name. */
  dated?: boolean;
};

/** A running block: its name, the week it is on, and a segment a week. */
export function BlockProgress({
  block,
  today,
  dated = false,
}: BlockProgressProps): React.ReactElement {
  const at = blockWeekOn(block, today);
  const week = at === null ? null : t("plan.blockWeek", { at, of: block.weeks });
  const span = t("plan.dateSpan", {
    from: dayMonth(block.start),
    to: dayMonth(blockLastDay(block)),
  });
  return (
    <View style={{ gap: 12 }}>
      <View style={{ gap: 2 }}>
        <View style={{ flexDirection: "row", alignItems: "baseline", gap: 12 }}>
          <Text
            numberOfLines={1}
            style={[type.bodyBold, { flex: 1, fontSize: 17, color: colors.gunmetal }]}
          >
            {blockName(block)}
          </Text>
          {!dated && week !== null && (
            <Text style={[type.body, { fontSize: 13, color: colors.textSecondary }]}>{week}</Text>
          )}
        </View>
        {dated && (
          <Text style={[type.body, { fontSize: 13, color: colors.textSecondary }]}>
            {[week, span].filter(Boolean).join(" · ")}
          </Text>
        )}
      </View>
      <BlockWeeks weeks={block.weeks} at={at} label={week ?? blockName(block)} />
    </View>
  );
}
