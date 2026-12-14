import { router } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { kindLabel } from "@sendtally/features/activities";
import { exerciseShelves } from "@sendtally/features/exercises";
import { t } from "@sendtally/features/i18n";
import { useExercises } from "@sendtally/features/statistics";
import {
  blockGroups,
  blockName,
  pastMeta,
  templateMeta,
  useTrainingLog,
} from "@sendtally/features/training";
import { browseLibrary } from "@sendtally/features/workouts";
import { useApi } from "../../../lib/api";
import { press } from "../../../lib/press";
import { openBlock } from "../blocks/openBlock";
import { useHangData } from "../data/HangDataContext";
import { openExercise } from "../exercises/openExercise";
import { useExerciseBests } from "../exercises/useExerciseBests";
import { useLibrary } from "../library/useLibrary";
import { type } from "../type";
import { useLockedBlocks, useLockedExercises, useLockedWorkouts } from "../useLockedRows";
import { BlockProgress } from "./BlockProgress";
import { LibraryCard } from "./LibraryCard";
import { LibraryItemRow } from "./LibraryItemRow";
import { madeByUser } from "./libraryFilters";
import { useLibraryCreate } from "./useLibraryCreate";
import { useNextPlanned } from "./useNextPlanned";
import { workoutSub } from "./workoutSub";

const ROWS = 3;

function Empty({ text }: { text: string }): React.ReactElement {
  return (
    <Text style={[type.body, { fontSize: 14, lineHeight: 20, color: colors.textSecondary }]}>
      {text}
    </Text>
  );
}

const openWorkout = (id: string): void =>
  router.push({ pathname: "/workout/[id]", params: { id } });

/** Train > Library: blocks, workouts and exercises as three soft cards, each with its first few and a plus. */
export function LibraryCards(): React.ReactElement {
  const api = useApi();
  const { today, model } = useHangData();
  const { log } = useTrainingLog(api);
  const { plan } = log;
  const library = useLibrary().state;
  const exercises = useExercises(api).state;
  const next = useNextPlanned();
  const best = useExerciseBests();
  const { create, locked, sheet } = useLibraryCreate();
  const { current, upcoming, templates, past } = blockGroups(plan.blocks, today);
  const running = current[0];
  const firstBlocks = [
    ...upcoming.map((b) => ({ block: b, sub: t("calendar.weeks", { count: b.weeks }) })),
    ...templates.map((b) => ({ block: b, sub: templateMeta(log, b) })),
    ...past.map((b) => ({ block: b, sub: pastMeta(log, b, today) })),
  ].slice(0, ROWS);
  const lockedWorkouts = useLockedWorkouts();
  const lockedExercises = useLockedExercises();
  const lockedBlocks = useLockedBlocks();
  const back = t("statistics.training");
  const workouts =
    library.status === "ready"
      ? browseLibrary(library.data.workouts, { text: "" }, library.data.usage)
      : [];
  const planned = [...workouts].sort(
    (a, b) => Number(next(b.id) !== null) - Number(next(a.id) !== null)
  );
  const shelved =
    exercises.status === "ready"
      ? exerciseShelves({ exercises: exercises.data, grips: model.grips, workouts }).flatMap(
          (s) => s.entries
        )
      : [];
  const firstExercises = [...shelved]
    .sort((a, b) => Number(best(b.name) !== null) - Number(best(a.name) !== null))
    .slice(0, ROWS);
  const card = (part: "blocks" | "workouts" | "exercises", path: string) => ({
    part,
    onOpen: () => router.push(path),
    onAdd: () => create(part),
    addLocked: locked,
  });
  return (
    <View style={{ gap: 12 }}>
      <LibraryCard {...card("blocks", "/train/blocks")}>
        {running !== undefined ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("plan.openBlock", { name: blockName(running) })}
            onPress={
              lockedBlocks.row({ id: running.id, name: blockName(running) }, () =>
                openBlock(running.id, back)
              ).onPress
            }
            style={press({ paddingTop: 4, paddingBottom: 4 })}
          >
            <BlockProgress block={running} today={today} />
          </Pressable>
        ) : firstBlocks.length > 0 ? (
          firstBlocks.map(({ block, sub }, i) => (
            <LibraryItemRow
              key={block.id}
              name={blockName(block)}
              sub={sub}
              last={i === firstBlocks.length - 1}
              {...lockedBlocks.row({ id: block.id, name: blockName(block) }, () =>
                openBlock(block.id, back)
              )}
            />
          ))
        ) : (
          <Empty text={t("plan.empty")} />
        )}
      </LibraryCard>
      <LibraryCard {...card("workouts", "/train/workouts")}>
        {planned.slice(0, ROWS).map((w, i, shown) => (
          <LibraryItemRow
            key={w.id}
            name={w.name}
            sub={workoutSub(w)}
            value={next(w.id)}
            yours={w.source === "mine"}
            last={i === shown.length - 1}
            {...lockedWorkouts.row(w, () => openWorkout(w.id))}
          />
        ))}
      </LibraryCard>
      <LibraryCard {...card("exercises", "/train/exercises")}>
        {firstExercises.map((c, i) => (
          <LibraryItemRow
            key={c.key}
            name={c.name}
            sub={kindLabel(c.kind)}
            value={best(c.name)}
            yours={madeByUser(c.source)}
            last={i === firstExercises.length - 1}
            {...lockedExercises.row(c, () => openExercise(c.source))}
          />
        ))}
      </LibraryCard>
      {sheet}
      {lockedWorkouts.sheet}
      {lockedExercises.sheet}
      {lockedBlocks.sheet}
    </View>
  );
}
