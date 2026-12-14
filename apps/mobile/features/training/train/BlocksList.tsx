import { router } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { blockLastDay } from "@sendtally/core/hang";
import { colors } from "@sendtally/design/tokens";
import { useExerciseList } from "@sendtally/features/exercises";
import { dayMonth } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import {
  blockGroups,
  blockName,
  ongoingMembers,
  pastMeta,
  planGridRows,
  templateMeta,
  useTrainingLog,
} from "@sendtally/features/training";
import { useApi } from "../../../lib/api";
import { pressRow } from "../../../lib/press";
import { openBlock } from "../blocks/openBlock";
import { PlanCard } from "../blocks/PlanCard";
import { DashedPanel } from "../components/DashedPanel";
import { useHangData } from "../data/HangDataContext";
import { useDayLock } from "../locks";
import { PlanGrid } from "../plan/PlanGrid";
import { openMembership } from "../plan/openMembership";
import { type } from "../type";
import { useLockedBlocks } from "../useLockedRows";
import { BlockProgress } from "./BlockProgress";
import { LibraryItemRow } from "./LibraryItemRow";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <View style={{ gap: 8 }}>
      <Text style={[type.bodyBold, { fontSize: 16, color: colors.gunmetal }]}>{title}</Text>
      <View style={{ gap: 12 }}>{children}</View>
    </View>
  );
}

/** Train > Blocks: the block running now with its weeks, then upcoming blocks, the user's undated ones, and completed ones. */
export function BlocksList(): React.ReactElement {
  const { today, model } = useHangData();
  const exercises = useExerciseList(useApi());
  const { log } = useTrainingLog(useApi());
  const { plan, workout } = log;
  const { current, upcoming, templates, past } = blockGroups(plan.blocks, today);
  const dayLock = useDayLock();
  const ongoing = planGridRows(ongoingMembers(plan, today), workout, model, {
    exercises,
    open: (m) => openMembership(m),
    locked: dayLock,
  });
  const weeks = (n: number): string => t("calendar.weeks", { count: n });
  const locked = useLockedBlocks();
  const back = t("statistics.training");
  const press = (b: { id: string; name: string }) => locked.row(b, () => openBlock(b.id, back));
  const nothing = plan.blocks.length === 0 && ongoing.length === 0;

  return (
    <View style={{ gap: 24 }}>
      {nothing && <DashedPanel body={t("plan.empty")} />}
      {(current.length > 0 || ongoing.length > 0) && (
        <Section title={t("plan.now")}>
          {current.map((block) => {
            const name = blockName(block);
            const { onPress } = press({ id: block.id, name });
            return (
              <Pressable
                key={block.id}
                onPress={onPress}
                accessibilityRole="button"
                accessibilityLabel={t("plan.openBlock", { name })}
                style={pressRow({
                  padding: 16,
                  borderRadius: 18,
                  backgroundColor: colors.surfaceSoft,
                })}
              >
                <BlockProgress block={block} today={today} dated />
              </Pressable>
            );
          })}
          {ongoing.length > 0 && (
            <PlanCard
              title={t("plan.ongoing")}
              subtitle={t("plan.ongoingRepeats")}
              open={{
                label: t("plan.openBlock", { name: t("plan.ongoing") }),
                onPress: () => router.push({ pathname: "/plan/ongoing", params: { back } }),
              }}
            >
              <PlanGrid rows={ongoing} framed={false} />
            </PlanCard>
          )}
        </Section>
      )}
      {upcoming.length > 0 && (
        <Section title={t("plan.upcoming")}>
          <View>
            {upcoming.map((b, i) => (
              <LibraryItemRow
                key={b.id}
                name={blockName(b)}
                sub={weeks(b.weeks)}
                value={t("plan.startsOn", { date: dayMonth(b.start) })}
                last={i === upcoming.length - 1}
                {...press({ id: b.id, name: blockName(b) })}
              />
            ))}
          </View>
        </Section>
      )}
      {templates.length > 0 && (
        <Section title={t("plan.templates")}>
          <View>
            {templates.map((b, i) => (
              <LibraryItemRow
                key={b.id}
                name={blockName(b)}
                sub={templateMeta(log, b)}
                last={i === templates.length - 1}
                {...press({ id: b.id, name: blockName(b) })}
              />
            ))}
          </View>
        </Section>
      )}
      {past.length > 0 && (
        <Section title={t("plan.completed")}>
          <View>
            {past.map((b, i) => (
              <LibraryItemRow
                key={b.id}
                name={blockName(b)}
                sub={pastMeta(log, b, today)}
                value={t("plan.endedOn", { date: dayMonth(blockLastDay(b)) })}
                last={i === past.length - 1}
                {...press({ id: b.id, name: blockName(b) })}
              />
            ))}
          </View>
        </Section>
      )}
      {locked.sheet}
    </View>
  );
}
