import React from "react";
import { Text, View } from "react-native";
import type { WorkoutKind } from "@sendtally/core/hang";
import { colors } from "@sendtally/design/tokens";
import { kindLabel } from "@sendtally/features/activities";
import { exerciseShelves } from "@sendtally/features/exercises";
import { t } from "@sendtally/features/i18n";
import { useExercises } from "@sendtally/features/statistics";
import { useApi } from "../../../lib/api";
import { Button } from "../components/Button";
import { useHangData } from "../data/HangDataContext";
import { LoadState } from "../data/LoadState";
import { ExerciseCategorySheet } from "../exercises/ExerciseCategorySheet";
import { openExercise } from "../exercises/openExercise";
import { openExerciseEditor } from "../exercises/openExerciseEditor";
import { useExerciseBests } from "../exercises/useExerciseBests";
import { useLibrary } from "../library/useLibrary";
import { openMembershipPage, useLocks } from "../locks";
import { type } from "../type";
import { useLockedExercises } from "../useLockedRows";
import { LibraryFilter } from "./LibraryFilter";
import { LibraryItemRow } from "./LibraryItemRow";
import { libraryFilters, madeByUser, passes, type LibraryFilterValue } from "./libraryFilters";

/**
 * Train > Exercises: every exercise in one list, to search and narrow by category, each with
 * its best set. A search that finds nothing offers to make the exercise it names.
 */
export function ExerciseShelves(): React.ReactElement {
  const api = useApi();
  const { model } = useHangData();
  const exercises = useExercises(api);
  const library = useLibrary().state;
  const locked = useLockedExercises();
  const create = useLocks().create;
  const best = useExerciseBests();
  const [text, setText] = React.useState("");
  const [filter, setFilter] = React.useState<LibraryFilterValue>("all");
  const [naming, setNaming] = React.useState<string | null>(null);
  if (exercises.state.status !== "ready")
    return <LoadState state={exercises.state} onRetry={() => void exercises.reload()} />;

  const typed = text.trim();
  const found = exerciseShelves({
    exercises: exercises.state.data,
    grips: model.grips,
    workouts: library.status === "ready" ? library.data.workouts : [],
  })
    .flatMap((s) => s.entries)
    .filter(
      (c) =>
        passes(filter, c.kind, madeByUser(c.source)) &&
        c.name.toLowerCase().includes(typed.toLowerCase())
    );
  const make = (kind: WorkoutKind): void => openExerciseEditor(kind, typed);
  const createTyped = (): void => {
    if (create) openMembershipPage("create");
    else if (filter === "all" || filter === "yours") setNaming(typed);
    else make(filter);
  };
  return (
    <View style={{ gap: 8 }}>
      <LibraryFilter
        text={text}
        onText={setText}
        placeholder={t("workouts.searchExercises")}
        filters={libraryFilters()}
        filter={filter}
        onFilter={setFilter}
      />
      {found.length === 0 && typed !== "" && (
        <View style={{ gap: 6, paddingTop: 16 }}>
          <Text style={[type.bodyBold, { fontSize: 16, color: colors.gunmetal }]}>
            {t("workouts.noExerciseCalled", { name: `"${typed}"` })}
          </Text>
          <Text style={[type.body, { fontSize: 14, color: colors.textSecondary }]}>
            {t("workouts.checkSpelling")}
          </Text>
          <View style={{ paddingTop: 16 }}>
            <Button
              variant="primary"
              label={t("workouts.createNamed", { name: typed })}
              onPress={createTyped}
            />
          </View>
        </View>
      )}
      {found.some((c) => best(c.name) !== null) && (
        <Text
          style={[type.label, { alignSelf: "flex-end", fontSize: 10, color: colors.textSecondary }]}
        >
          {t("statistics.bestSet")}
        </Text>
      )}
      <View>
        {found.map((c, i) => (
          <LibraryItemRow
            key={c.key}
            name={c.name}
            sub={kindLabel(c.kind)}
            value={best(c.name)}
            yours={madeByUser(c.source)}
            last={i === found.length - 1}
            {...locked.row(c, () => openExercise(c.source))}
          />
        ))}
      </View>
      {naming !== null && <ExerciseCategorySheet onPick={make} onClose={() => setNaming(null)} />}
      {locked.sheet}
    </View>
  );
}
