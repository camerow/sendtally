import { router } from "expo-router";
import React from "react";
import { View } from "react-native";
import { t } from "@sendtally/features/i18n";
import { browseLibrary, type LibraryWorkout } from "@sendtally/features/workouts";
import { DashedPanel } from "../components/DashedPanel";
import { HangDataProvider } from "../data/HangDataProvider";
import { LoadState } from "../data/LoadState";
import { useLockedWorkouts } from "../useLockedRows";
import { LibraryFilter } from "../train/LibraryFilter";
import { LibraryItemRow } from "../train/LibraryItemRow";
import { libraryFilters, passes, type LibraryFilterValue } from "../train/libraryFilters";
import { useNextPlanned } from "../train/useNextPlanned";
import { workoutSub } from "../train/workoutSub";
import { useLibrary } from "./useLibrary";

const open = (w: LibraryWorkout): void =>
  router.push({ pathname: "/workout/[id]", params: { id: w.id } });

function Library(): React.ReactElement {
  const { state, reload } = useLibrary();
  const locked = useLockedWorkouts();
  const next = useNextPlanned();
  const [text, setText] = React.useState("");
  const [filter, setFilter] = React.useState<LibraryFilterValue>("all");
  if (state.status !== "ready") return <LoadState state={state} onRetry={() => void reload()} />;
  const found = browseLibrary(state.data.workouts, { text }, state.data.usage).filter((w) =>
    passes(filter, w.kind, w.source === "mine")
  );
  return (
    <View style={{ gap: 8 }}>
      <LibraryFilter
        text={text}
        onText={setText}
        placeholder={t("workouts.search")}
        filters={libraryFilters()}
        filter={filter}
        onFilter={setFilter}
      />
      {found.length === 0 && (
        <DashedPanel title={t("workouts.noResultsTitle")} body={t("workouts.noResults")} />
      )}
      <View>
        {found.map((w, i) => (
          <LibraryItemRow
            key={w.id}
            name={w.name}
            sub={workoutSub(w)}
            value={next(w.id)}
            yours={w.source === "mine"}
            last={i === found.length - 1}
            {...locked.row(w, () => open(w))}
          />
        ))}
      </View>
      {locked.sheet}
    </View>
  );
}

/**
 * Every workout, built in and the user's own, in one list to search and narrow by category,
 * the user's own first, each with its next planned day. It lays out as a plain column for the
 * host screen's own scroll view and loads its own data.
 */
export function WorkoutLibrary(): React.ReactElement {
  return (
    <HangDataProvider>
      <Library />
    </HangDataProvider>
  );
}
