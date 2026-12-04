import { router } from "expo-router";
import React from "react";
import { ScrollView, View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { Fab } from "../../../components/Fab";
import type { IconName } from "../../../components/Icon";
import { Sheet } from "../../../components/Sheet";
import { MenuRow } from "../../live-session/MenuRow";
import { TabPages } from "../../../components/TabPages";
import { StatsScreen } from "../../stats/StatsScreen";
import { Label } from "../components/Label";
import { TodayScreen } from "../today/TodayScreen";
import { HangDataProvider } from "../data/HangDataProvider";
import { openExerciseEditor } from "../exercises/openExerciseEditor";
import { ExerciseCategorySheet } from "../exercises/ExerciseCategorySheet";
import { WorkoutLibrary } from "../library/WorkoutLibrary";
import { openMembershipPage, useLocks } from "../locks";
import { useNewBlock } from "../planning/useNewBlock";
import { BlocksList } from "./BlocksList";
import { ExerciseShelves } from "./ExerciseShelves";

type TrainPage = "week" | "library" | "stats";

type TrainView = "blocks" | "workouts" | "exercises";

const VIEWS: readonly TrainView[] = ["blocks", "workouts", "exercises"];

const PAGES: readonly TrainPage[] = ["week", "library", "stats"];

const pageFor = (requested: string | null): TrainPage | undefined =>
  PAGES.find((p) => p === requested) ??
  (VIEWS.some((v) => v === requested) ? "library" : undefined);

function Shelf({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <View style={{ gap: 8 }}>
      <View
        style={{
          minHeight: 36,
          justifyContent: "center",
          borderBottomWidth: 1,
          borderBottomColor: colors.lineOnLight,
        }}
      >
        <Label color={colors.textSecondary}>{title}</Label>
      </View>
      {children}
    </View>
  );
}

function Library(): React.ReactElement {
  return (
    <ScrollView
      contentContainerStyle={{ gap: 36, paddingHorizontal: 18, paddingTop: 16, paddingBottom: 96 }}
    >
      <HangDataProvider>
        <Shelf title={t("plan.tabBlocks")}>
          <BlocksList />
        </Shelf>
      </HangDataProvider>
      <Shelf title={t("plan.tabWorkouts")}>
        <WorkoutLibrary />
      </Shelf>
      <HangDataProvider>
        <Shelf title={t("plan.tabExercises")}>
          <ExerciseShelves />
        </Shelf>
      </HangDataProvider>
    </ScrollView>
  );
}

const icon: Record<TrainView, IconName> = {
  blocks: "today",
  workouts: "train",
  exercises: "pencil",
};

const label = (v: TrainView): string =>
  v === "blocks"
    ? t("plan.createBlock")
    : v === "workouts"
      ? t("workouts.createWorkout")
      : t("workouts.createExercise");

/**
 * The Train tab: the week as planned, the library of blocks, workouts and exercises, and
 * training stats. Create, on the library, opens a sheet to make any of them; an exercise asks
 * its category first.
 */
export function TrainScreen({
  requested = null,
}: {
  /** A link's `view` param, opened once and then cleared. */
  requested?: string | null;
}): React.ReactElement {
  const [page, setPage] = React.useState<TrainPage>(() => pageFor(requested) ?? "week");
  const asked = pageFor(requested);
  if (asked !== undefined && asked !== page) setPage(asked);
  React.useEffect(() => {
    if (asked !== undefined) router.setParams({ view: undefined });
  }, [asked]);
  const [adding, setAdding] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const picked = React.useRef<TrainView | null>(null);
  const newBlock = useNewBlock(t("training.train"));
  const locked = useLocks().create;
  const create = (v: TrainView): void => {
    if (locked) openMembershipPage("create");
    else if (v === "blocks") newBlock();
    else if (v === "workouts") router.push("/workout/edit");
    else setAdding(true);
  };
  const pages = [
    { value: "week" as const, label: t("plan.tabWeek") },
    { value: "library" as const, label: t("plan.tabLibrary") },
    { value: "stats" as const, label: t("statistics.tab") },
  ];
  return (
    <View style={{ flex: 1 }}>
      <TabPages<TrainPage>
        options={pages}
        value={page}
        onChange={setPage}
        renderPage={(p) =>
          p === "week" ? (
            <View style={{ flex: 1, paddingTop: 12 }}>
              <HangDataProvider>
                <TodayScreen />
              </HangDataProvider>
            </View>
          ) : p === "library" ? (
            <Library />
          ) : (
            <StatsScreen side="training" />
          )
        }
      />
      {page === "library" && <Fab label={t("plan.create")} onPress={() => setMenuOpen(true)} />}
      <Sheet
        visible={menuOpen}
        onClose={() => {
          setMenuOpen(false);
          if (picked.current !== null) create(picked.current);
          picked.current = null;
        }}
        closeLabel={t("common.cancel")}
      >
        <View style={{ gap: 4, paddingTop: 4, paddingHorizontal: 12, paddingBottom: 4 }}>
          {VIEWS.map((v) => (
            <MenuRow
              key={v}
              icon={icon[v]}
              title={label(v)}
              locked={locked}
              onPress={() => {
                picked.current = v;
                setMenuOpen(false);
              }}
            />
          ))}
        </View>
      </Sheet>
      {adding && (
        <ExerciseCategorySheet onPick={openExerciseEditor} onClose={() => setAdding(false)} />
      )}
    </View>
  );
}
