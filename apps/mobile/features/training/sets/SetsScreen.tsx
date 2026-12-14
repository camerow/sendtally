import { router } from "expo-router";
import { WithWeightUnit } from "../data/WithWeightUnit";
import { useHangData } from "../data/HangDataContext";
import type { SetDone, WeightUnit } from "@sendtally/core/hang";
import React from "react";
import { restAfterItem } from "@sendtally/core/hang";
import { Alert, Pressable, Text, View } from "react-native";
import { KeyboardAvoider } from "../../../components/KeyboardAvoider";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "@sendtally/design/tokens";
import {
  climbingDoseLine,
  foldedLine,
  useActivities,
  withRpe,
} from "@sendtally/features/activities";
import { elapsedClock } from "@sendtally/features/sessions";
import { RunDock } from "../../../components/RunDock";
import { RunOptionsSheet } from "./RunOptionsSheet";
import { SetDoneFields } from "./SetDoneFields";
import { exerciseAbout } from "@sendtally/features/exercises";
import { useGrips } from "@sendtally/features/hang";
import { formatNumber, t } from "@sendtally/features/i18n";
import { useLiveSession } from "@sendtally/features/log-session";
import { useExercises } from "@sendtally/features/statistics";
import {
  climbRows,
  heldSeconds,
  gripTimerLabel,
  setKey,
  useSetsPlayer,
  type SetAt,
  type WorkoutRun,
  checklistLine,
  discardRunBody,
  supersetMembers,
  supersetRoundsTitle,
  type RunGroup,
} from "@sendtally/features/workouts";
import { KeypadScrollView } from "../../../components/KeypadScrollView";
import { Toast } from "../../../components/Toast";
import { useApi } from "../../../lib/api";
import { exerciseTallyStorage } from "../../../lib/exerciseTallyStorage";
import { GymSheet } from "../../live-session/GymSheet";
import { LiveClimbEditor } from "../../live-session/LiveClimbEditor";
import { liveRun } from "../../live-session/liveRun";
import { confirmDestructive } from "../../../lib/confirmDestructive";
import { goBack } from "../../../lib/goBack";
import { ClimbCard } from "../climbing/ClimbCard";
import { GradePicker } from "../climbing/GradePicker";
import { LapsCard } from "../climbing/LapsCard";
import { useWorkoutTally } from "../climbing/useWorkoutTally";
import { PlayerHeader } from "../components/PlayerHeader";
import { logRun } from "../data/workoutRunParams";
import { HoldButton } from "../hold/HoldButton";
import { HoldRow } from "../hold/HoldRow";
import { RestRow } from "../rest/RestRow";
import { type } from "../type";
import type { DetailMenuRow } from "../components/types";
import { ChecklistCard } from "./ChecklistCard";
import { openExerciseHistory } from "../exercises/openExerciseHistory";
import { SupersetCard } from "./SupersetCard";
import { FoldedSetsCard } from "./FoldedSetsCard";
import { SET_COLUMNS } from "./setColumns";
import { SetsCard, type GripCardProps } from "./SetsCard";
import { SessionTargetContext } from "./sessionTarget";
import { useRunWorkout } from "../library/useLibrary";

/**
 * A workout as a set table on a clock from Start: tick each set as it is done, rest in line
 * after it, then log what was done. A climbing exercise's sets take a row per climb on the
 * workout's tally; its climbs come back as its sets.
 */
export function SetsScreen(props: { run: WorkoutRun; end?: boolean }): React.ReactElement {
  return <WithWeightUnit>{(unit) => <SetsScreenBody {...props} unit={unit} />}</WithWeightUnit>;
}

function SetsScreenBody({
  unit,
  run,
  end = false,
}: {
  run: WorkoutRun;
  /** Finishes the running workout as it opens, straight to its review. */
  end?: boolean;
} & { unit: WeightUnit }): React.ReactElement {
  const api = useApi();
  const { state: activities } = useActivities(api);
  const exercises = useExercises(api).state;
  const mine = exercises.status === "ready" ? exercises.data : null;
  const tally = useLiveSession(exerciseTallyStorage);
  const [keypad, setKeypad] = React.useState(false);
  const grips = useGrips(api);
  const { model } = useHangData();
  const [removed, setRemoved] = React.useState<{ message: string; undo: () => void } | null>(null);
  const runWorkout = useRunWorkout(run.workoutId);
  const player = useSetsPlayer({
    run,
    store: liveRun,
    tally,
    activities: activities.status === "ready" ? activities.data : null,
    exercises: mine,
    isGrip: grips.isGrip,
    gripSetup: (g) => model.setup(g.workout, g.workout.grip, g.dose),
  });
  const { part } = player;
  const { shown, ticked, rest, hold, nameOf, items, order } = player;
  const climbs = useWorkoutTally(tally, rest);
  const [editing, setEditing] = React.useState<string | null>(null);
  const [pickingGym, setPickingGym] = React.useState(false);
  const [lapRemoved, setLapRemoved] = React.useState<{
    item: number;
    name: string;
    lap: number;
  } | null>(null);
  const draft = climbs.draft;
  const editingClimb = draft?.climbs.find((c) => c.key === editing) ?? null;
  const climbing = items.some((_, i) => player.tallyOf(i) !== null);

  const holdRow = (at: SetAt): React.ReactNode =>
    hold.hold?.at === setKey(at) && (
      <HoldRow
        hold={hold.hold}
        now={hold.now}
        lead={
          <Text
            style={[type.mono, SET_COLUMNS.position, { fontSize: 12, color: colors.textMuted }]}
          >
            {formatNumber(at.set + 1)}
          </Text>
        }
        onPause={hold.pause}
        onResume={hold.resume}
        onDone={() => {
          if (hold.hold !== null) player.endHold(hold.hold, heldSeconds(hold.hold, Date.now()));
        }}
      />
    );
  const go = (at: SetAt): React.ReactNode => {
    const targetS = player.holdTarget(at);
    return (
      targetS !== null && (
        <HoldButton
          name={nameOf(at.item)}
          targetS={targetS}
          disabled={hold.hold !== null}
          onPress={() => player.startHold(at)}
        />
      )
    );
  };
  const restAt = (key: string): React.ReactNode =>
    rest.rest?.at === key && (
      <RestRow rest={rest.rest} left={rest.left} onMore={rest.more} onSkip={rest.skip} />
    );
  const restLabel = (item: number): string | undefined => {
    const seconds = restAfterItem(items, item, run.exerciseRestS);
    return seconds > 0 ? t("activities.restPreview", { time: elapsedClock(seconds) }) : undefined;
  };
  const gripOf = (i: number): GripCardProps | undefined => {
    const k = part?.places.indexOf(i) ?? -1;
    const planned = part?.planned.items[k];
    if (part === null || planned === undefined) return undefined;
    const setup = part.setup(i) ?? model.setup(planned.workout, planned.workout.grip, planned.dose);
    const timer = part.timer(i);
    return {
      name: grips.gripName(planned.workout.grip),
      edgeMm: setup.edgeMm,
      loadKg: setup.loadKg,
      timer:
        timer === null
          ? null
          : {
              label: gripTimerLabel(timer),
              onPress: () => {
                if (!timer.resume) rest.skip();
                router.push({
                  pathname: "/workout/timer",
                  params: {
                    workoutId: run.workoutId,
                    gripId: planned.workout.grip,
                    part: "1",
                    ...(!timer.resume && { item: String(i), set: String(timer.set) }),
                  },
                });
              },
            },
    };
  };
  const titleOf = (i: number): string => gripOf(i)?.name ?? nameOf(i);
  const finish = (): void => {
    const { done, off, lastTickAt } = player.finished();
    logRun(run, done, player.startedAt, off, lastTickAt);
  };
  const ending = React.useRef(end);
  const loaded = exercises.status !== "loading" && activities.status !== "loading";
  React.useEffect(() => {
    if (!ending.current || !loaded) return;
    ending.current = false;
    finish();
  });
  const removeRow = (i: number, title: string): DetailMenuRow => ({
    icon: "trash",
    title,
    danger: true,
    onPress: () =>
      Alert.alert(
        t("workouts.removeExercise", { name: nameOf(i) }),
        t("workouts.removeFromRunBody"),
        [
          { text: t("common.cancel"), style: "cancel" },
          {
            text: t("workouts.removeShort"),
            style: "destructive",
            onPress: () => player.remove(i),
          },
        ]
      ),
  });
  // A superset's menu works on one member: the one left after it goes plays as a plain exercise.
  const groupMenu = (g: RunGroup): DetailMenuRow[] => [
    ...(player.canMove(g.members[0] ?? -1, -1)
      ? [
          {
            icon: "moveUp" as const,
            title: t("workouts.moveUpShort"),
            onPress: () => player.move(g.members[0] ?? -1, -1),
          },
        ]
      : []),
    ...(player.canMove(g.members[0] ?? -1, 1)
      ? [
          {
            icon: "moveDown" as const,
            title: t("workouts.moveDownShort"),
            onPress: () => player.move(g.members[0] ?? -1, 1),
          },
        ]
      : []),
    ...g.members.map((m): DetailMenuRow => ({
      icon: "skip",
      title: t("workouts.skipMemberForNow", { name: nameOf(m) }),
      onPress: () => player.skip(m),
    })),
    ...g.members.map((m) => removeRow(m, t("workouts.removeExercise", { name: nameOf(m) }))),
  ];
  const menu = (i: number): DetailMenuRow[] => [
    ...(player.canMove(i, -1)
      ? [
          {
            icon: "moveUp" as const,
            title: t("workouts.moveUpShort"),
            onPress: () => player.move(i, -1),
          },
        ]
      : []),
    ...(player.canMove(i, 1)
      ? [
          {
            icon: "moveDown" as const,
            title: t("workouts.moveDownShort"),
            onPress: () => player.move(i, 1),
          },
        ]
      : []),
    removeRow(i, t("workouts.removeShort")),
  ];

  const { current } = player;
  const setsOfItem = (m: number): number => shown.find((d) => d.item === m)?.sets.length ?? 0;
  const tickedOf = (m: number): number =>
    Array.from({ length: setsOfItem(m) }, (_, set) => setKey({ item: m, set })).filter((k) =>
      ticked.has(k)
    ).length;
  const shareOf = (members: readonly number[]): number => {
    const all = members.reduce((n, m) => n + setsOfItem(m), 0);
    return all === 0 ? 0 : members.reduce((n, m) => n + tickedOf(m), 0) / all;
  };
  const allSets = order.reduce((n, m) => n + setsOfItem(m), 0);
  const progress = allSets === 0 ? 0 : order.reduce((n, m) => n + tickedOf(m), 0) / allSets;
  const restProp = (item: number): { rest?: string } => {
    const label = restLabel(item);
    return label === undefined ? {} : { rest: label };
  };
  const [options, setOptions] = React.useState(false);
  const inlineRest =
    rest.rest !== null &&
    items.some((_, k) => player.tallyOf(k) !== null && rest.rest?.at.startsWith(`${k}:`));
  const bandRest =
    rest.rest === null || inlineRest ? null : (
      <RestRow rest={rest.rest} left={rest.left} onMore={rest.more} onSkip={rest.skip} dock />
    );
  const climbDockAt =
    current === null &&
    !player.allDone &&
    player.climbAt !== null &&
    player.tallyOf(player.climbAt) !== "laps"
      ? player.climbAt
      : null;
  const dock =
    current !== null ? dockFor(current) : climbDockAt !== null ? climbDock(climbDockAt) : null;
  function climbDock(i: number): React.ComponentProps<typeof RunDock> | null {
    const item = items[i];
    if (item === undefined) return null;
    const picked = climbRows(draft, i, player.climbPlan(i), climbs.now).find((r) => r.picked);
    const history = openExerciseHistory(mine, item.exercise);
    return {
      set: {
        name: nameOf(i),
        line: t("tally.setLabel", { set: picked?.set ?? 1 }),
        ...(history !== undefined && { onHistory: history }),
      },
      children: (
        <View style={{ flex: 1, minWidth: 0 }}>
          <GradePicker tally={climbs} />
        </View>
      ),
    };
  }
  function dockFor(c: SetAt): React.ComponentProps<typeof RunDock> | null {
    const item = items[c.item];
    const set = shown.find((d) => d.item === c.item)?.sets[c.set];
    if (item === undefined || set === undefined) return null;
    const lines = player.checklist(c.item);
    if (lines !== null) return null;
    const group = player.groups.find((x) => x.members.includes(c.item));
    const rounds = group === undefined ? 0 : Math.max(...group.members.map(setsOfItem));
    const name = titleOf(c.item);
    const line =
      group !== undefined
        ? t("activities.roundOf", { round: c.set + 1, rounds })
        : t("hang.setOf", { set: c.set + 1, sets: setsOfItem(c.item) });
    const cue = exerciseAbout(mine, item.exercise, nameOf(c.item))
      ?.description.split("\n")[0]
      ?.trim();
    const grip = gripOf(c.item);
    const label = t("activities.setOf", { exercise: name, n: c.set + 1 });
    const rated = item.dose.targetRpe !== undefined || grip !== undefined;
    const history =
      grip !== undefined
        ? () => router.push({ pathname: "/grip/[id]", params: { id: item.exercise } })
        : openExerciseHistory(mine, item.exercise);
    const change = (value: SetDone): void => player.change(c.item, c.set, value);
    const body =
      player.holdTarget(c) !== null ? (
        go(c)
      ) : (
        <SetDoneFields
          set={set}
          lifting={player.lifting(c.item)}
          unit={unit}
          label={label}
          big
          {...(grip !== undefined && { hangs: true, defaultLoadKg: grip.loadKg })}
          onChange={change}
        />
      );
    return {
      set: {
        name,
        line,
        ...(cue !== undefined && { cue }),
        ...(history !== undefined && { onHistory: history }),
      },
      children: body,
      tick: { label, onPress: () => player.toggle(c) },
      ...(rated && {
        rpe: {
          value: set.rpe ?? null,
          ...((item.dose.targetRpe ?? runWorkout?.targetRpe) != null && {
            target: item.dose.targetRpe ?? runWorkout?.targetRpe ?? undefined,
          }),
          onChange: (n: number | null) => change(withRpe(set, n ?? 0)),
        },
      }),
    };
  }

  return (
    <SafeAreaView edges={["top", "bottom"]} style={{ flex: 1, backgroundColor: colors.white }}>
      <KeyboardAvoider>
        <View style={{ flex: 1 }}>
          <KeypadScrollView
            onKeypadChange={setKeypad}
            contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 24 }}
          >
            <SessionTargetContext.Provider value={runWorkout?.targetRpe ?? null}>
              <Pressable
                accessible={false}
                testID="run-body"
                onPress={() => {
                  if (player.selected !== null) player.select(player.selected);
                }}
                style={{ gap: 10 }}
              >
                <PlayerHeader
                  title={run.title}
                  workoutId={run.workoutId}
                  startedAt={player.startedAt}
                  progress={progress}
                  bare={run.items.length === 0}
                  onOptions={() => setOptions(true)}
                  gym={
                    climbing
                      ? { name: climbs.gym?.name, onPick: () => setPickingGym(true) }
                      : undefined
                  }
                />
                {order.map((i) => {
                  const item = items[i];
                  const d = shown.find((x) => x.item === i);
                  if (item === undefined || d === undefined) return null;
                  const g = player.groups.find((x) => x.members.includes(i));
                  if (g !== undefined) {
                    if (g.members[0] !== i) return null;
                    const last = g.members[g.members.length - 1] ?? i;
                    const names = g.members.map((m) => nameOf(m));
                    const allDone = g.members.every((m) =>
                      (shown.find((x) => x.item === m)?.sets ?? []).every((_, set) =>
                        ticked.has(setKey({ item: m, set }))
                      )
                    );
                    return (
                      <React.Fragment key={i}>
                        {g.members.every((m) => player.folded(m)) ? (
                          <FoldedSetsCard
                            name={supersetMembers(names)}
                            line={supersetRoundsTitle(
                              Math.max(...g.members.map((m) => player.live[m]?.dose.sets ?? 0))
                            )}
                            done={allDone}
                            progress={shareOf(g.members)}
                            {...restProp(last)}
                            onOpen={() => g.members.forEach((m) => player.open(m))}
                          />
                        ) : (
                          <SupersetCard
                            group={g}
                            items={player.live}
                            done={shown}
                            lifting={player.lifting}
                            ticked={ticked}
                            current={
                              current !== null && g.members.includes(current.item) ? current : null
                            }
                            selected={player.selected}
                            unit={unit}
                            onChange={(a, value) => player.change(a.item, a.set, value)}
                            onToggle={player.toggle}
                            holdRow={holdRow}
                            {...restProp(last)}
                            onSelect={player.select}
                            onRemoveSet={player.removeSet}
                            onAddRound={() => player.addSet(i)}
                            onFold={() => g.members.forEach((m) => player.fold(m))}
                            onSkip={() => g.members.forEach((m) => player.skip(m))}
                            menu={groupMenu(g)}
                            onHistory={(m) => openExerciseHistory(mine, items[m]?.exercise ?? "")}
                          />
                        )}
                      </React.Fragment>
                    );
                  }
                  const climbItem = player.climbing(i);
                  const skipped = player.skipped(i);
                  if (climbItem !== null) {
                    const about = exerciseAbout(mine, item.exercise, nameOf(i));
                    const card = player.folded(i) ? (
                      <FoldedSetsCard
                        name={nameOf(i)}
                        line={
                          skipped
                            ? t("plan.skipped")
                            : (climbItem.logged ?? climbingDoseLine(item.dose, climbItem.measure))
                        }
                        done={!skipped && climbItem.logged !== null}
                        progress={0}
                        {...restProp(i)}
                        onOpen={() => player.open(i)}
                      />
                    ) : climbItem.measure === "laps" ? (
                      <LapsCard
                        item={i}
                        at={item}
                        planned={player.setsPlanned(i)}
                        draft={draft}
                        on={() => player.draftOn(i)}
                        live={tally}
                        rest={rest}
                        now={climbs.now}
                        unit={unit}
                        about={about}
                        onHistory={openExerciseHistory(mine, item.exercise)}
                        onFold={() => player.fold(i)}
                        onSkip={() => player.skip(i)}
                        menu={menu(i)}
                        onLapRemoved={(lap) => setLapRemoved({ item: i, name: nameOf(i), lap })}
                      />
                    ) : (
                      <ClimbCard
                        item={item}
                        plan={player.climbPlan(i)}
                        rows={climbRows(draft, i, player.climbPlan(i), climbs.now)}
                        unit={unit}
                        tally={climbs}
                        picking={player.climbAt === i}
                        pickerInDock={climbDockAt === i && !keypad}
                        onPress={() => player.climbOn(i)}
                        onPressSet={(set) => player.pressSet(i, set)}
                        onAddSet={() => player.addSet(i)}
                        onRemoved={(c, grade) =>
                          setRemoved({
                            message: `${nameOf(i)} · ${t("tally.climbRemoved", { grade })}`,
                            undo: player.climbRemoved(c),
                          })
                        }
                        restUnder={(set) => restAt(setKey({ item: i, set }))}
                        about={about}
                        onHistory={openExerciseHistory(mine, item.exercise)}
                        onFold={() => player.fold(i)}
                        onSkip={() => player.skip(i)}
                        menu={menu(i)}
                        onEdit={setEditing}
                        onWallTime={(set, onS) => climbs.setWallTime(i, set, onS)}
                      />
                    );
                    return <React.Fragment key={i}>{card}</React.Fragment>;
                  }
                  const lines = player.checklist(i);
                  const tickedLine = (set: number): boolean => ticked.has(setKey({ item: i, set }));
                  if (lines !== null)
                    return (
                      <React.Fragment key={i}>
                        {player.folded(i) ? (
                          <FoldedSetsCard
                            name={t("workouts.checklist")}
                            line={
                              skipped
                                ? t("plan.skipped")
                                : checklistLine(
                                    lines.filter((_, n) => tickedLine(n)).length,
                                    lines.length
                                  )
                            }
                            done={!skipped && lines.every((_, n) => tickedLine(n))}
                            progress={
                              lines.length === 0
                                ? 0
                                : lines.filter((_, n) => tickedLine(n)).length / lines.length
                            }
                            onOpen={() => player.open(i)}
                          />
                        ) : (
                          <ChecklistCard
                            lines={lines}
                            ticked={tickedLine}
                            onToggle={(set) => player.toggle({ item: i, set })}
                            onFold={() => player.fold(i)}
                            onSkip={() => player.skip(i)}
                            menu={menu(i)}
                          />
                        )}
                      </React.Fragment>
                    );
                  const grip = gripOf(i);
                  return (
                    <React.Fragment key={i}>
                      {player.folded(i) ? (
                        <FoldedSetsCard
                          name={titleOf(i)}
                          line={
                            skipped
                              ? t("plan.skipped")
                              : foldedLine(d.sets, unit, grip ? "hangboard" : "strength")
                          }
                          done={
                            !skipped &&
                            d.sets.length > 0 &&
                            d.sets.every((_, set) => ticked.has(setKey({ item: i, set })))
                          }
                          progress={shareOf([i])}
                          {...restProp(i)}
                          onOpen={() => player.open(i)}
                        />
                      ) : (
                        <SetsCard
                          item={item}
                          done={d}
                          lifting={player.lifting(i)}
                          eachSide={player.sided(item.exercise)}
                          ticked={ticked}
                          current={current?.item === i ? current.set : null}
                          selected={player.selected}
                          unit={unit}
                          onChange={(set, value) => player.change(i, set, value)}
                          onToggle={(set) => player.toggle({ item: i, set })}
                          holdRow={(set) => holdRow({ item: i, set })}
                          {...restProp(i)}
                          about={exerciseAbout(mine, item.exercise, nameOf(i))}
                          onSelect={(set) => player.select({ item: i, set })}
                          onRemoveSet={(set) => player.removeSet({ item: i, set })}
                          onAddSet={() => player.addSet(i)}
                          onFold={() => player.fold(i)}
                          onSkip={() => player.skip(i)}
                          menu={menu(i)}
                          {...(grip === undefined
                            ? { onHistory: openExerciseHistory(mine, item.exercise) }
                            : {
                                grip,
                                onHistory: () =>
                                  router.push({
                                    pathname: "/grip/[id]",
                                    params: { id: item.exercise },
                                  }),
                              })}
                        />
                      )}
                    </React.Fragment>
                  );
                })}
              </Pressable>
            </SessionTargetContext.Provider>
          </KeypadScrollView>
          {lapRemoved !== null && (
            <Toast
              message={`${lapRemoved.name} · ${t("tally.lapRemoved", { lap: lapRemoved.lap })}`}
              action={{
                label: t("tally.undo"),
                onPress: () => player.lapBack(lapRemoved.item),
              }}
              onHide={() => setLapRemoved(null)}
              bottom={12}
            />
          )}
          {player.removed !== null && (
            <Toast
              message={`${player.removed.exercise} · ${t("activities.setRemoved", { n: player.removed.set })}`}
              action={{ label: t("tally.undo"), onPress: player.undoRemove }}
              onHide={player.dismissRemoved}
              bottom={12}
            />
          )}
          {removed !== null && (
            <Toast
              message={removed.message}
              action={{ label: t("tally.undo"), onPress: removed.undo }}
              onHide={() => setRemoved(null)}
              bottom={12}
            />
          )}
        </View>
        <LiveClimbEditor
          climb={editingClimb}
          index={editingClimb === null || draft === null ? 0 : draft.climbs.indexOf(editingClimb)}
          count={draft?.climbs.length ?? 0}
          prefs={climbs.scales}
          vocabulary={climbs.vocabulary}
          gyms={climbs.circuitGym === null ? [] : [climbs.circuitGym]}
          onChange={(c) => tally.updateClimb(c.key, () => c, climbs.gyms)}
          onRemove={() => {
            if (editing !== null && draft !== null)
              tally.replace({ ...draft, climbs: draft.climbs.filter((c) => c.key !== editing) });
            setEditing(null);
          }}
          onClose={() => setEditing(null)}
        />
        {climbing && (
          <GymSheet
            visible={pickingGym}
            gyms={climbs.gyms}
            gymId={draft?.gymId}
            onPick={(gymId) => {
              climbs.pickGym(gymId);
              setPickingGym(false);
            }}
            onClose={() => setPickingGym(false)}
          />
        )}
        {!keypad && (dock !== null || player.allDone || bandRest !== null) && (
          <RunDock
            {...(dock ?? {})}
            {...(player.allDone && { finish: { label: t("activities.finish"), onPress: finish } })}
            rest={bandRest}
          />
        )}
        <RunOptionsSheet
          visible={options}
          onClose={() => setOptions(false)}
          onFinishEarly={finish}
          onDiscard={() =>
            confirmDestructive({
              title: t("hang.discardRunTitle"),
              body: discardRunBody(liveRun.read()),
              action: t("hang.discard"),
              onConfirm: () => {
                goBack();
                liveRun.clear();
              },
            })
          }
        />
      </KeyboardAvoider>
    </SafeAreaView>
  );
}
