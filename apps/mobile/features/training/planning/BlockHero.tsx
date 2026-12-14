import React from "react";
import { Text, View } from "react-native";
import {
  blockLastDay,
  blockWeekOn,
  type CalendarDate,
  type DatedBlock,
} from "@sendtally/core/hang";
import { colors, fonts } from "@sendtally/design/tokens";
import { dayMonth } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import { blockName, blockWeekDates, type DoneCount } from "@sendtally/features/training";
import { WorkoutHero } from "../library-detail/WorkoutHero";
import { BlockWeeks } from "../train/BlockWeeks";

export type BlockHeroProps = {
  block: DatedBlock;
  today: CalendarDate;
  /** The week shown below. */
  week: number;
  onPickWeek: (week: number) => void;
  done: DoneCount;
};

/** A scheduled block on the dark band: its name and dates, the week shown, how many workouts are done, and a segment a week. */
export function BlockHero({
  block,
  today,
  week,
  onPickWeek,
  done,
}: BlockHeroProps): React.ReactElement {
  const dates = blockWeekDates(block, week);
  const first = dates?.[0];
  const last = dates?.at(-1);
  const line = { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.white } as const;
  return (
    <WorkoutHero
      kicker={t("plan.blockKickerDates", {
        from: dayMonth(block.start),
        to: dayMonth(blockLastDay(block)),
      })}
      name={blockName(block)}
      targetRpe={null}
      description={block.description}
    >
      <View style={{ gap: 10, paddingTop: 8 }}>
        <View style={{ flexDirection: "row", alignItems: "baseline", gap: 12 }}>
          <Text style={[line, { flex: 1 }]}>
            {first === undefined || last === undefined
              ? t("plan.blockWeek", { at: week, of: block.weeks })
              : t("plan.weekDates", { n: week, from: dayMonth(first), to: dayMonth(last) })}
          </Text>
          {done.planned > 0 && (
            <Text
              style={{ fontFamily: fonts.sans, fontSize: 13, color: colors.textOnDarkSecondary }}
            >
              {t("plan.workoutsDoneOf", done)}
            </Text>
          )}
        </View>
        <BlockWeeks
          weeks={block.weeks}
          at={blockWeekOn(block, today)}
          label={blockName(block)}
          dark
          picked={week}
          onPick={onPickWeek}
        />
      </View>
    </WorkoutHero>
  );
}
