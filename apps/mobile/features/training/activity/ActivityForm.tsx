import { useGrips } from "@sendtally/features/hang";
import { WithWeightUnit } from "../data/WithWeightUnit";
import type { WeightUnit } from "@sendtally/core/hang";
import { tallyMeasuresOf } from "@sendtally/features/exercises";
import { useExercises } from "@sendtally/features/statistics";
import { randomUUID } from "expo-crypto";
import { router } from "expo-router";
import React from "react";
import { Alert, Text, View } from "react-native";
import { KeyboardAvoider } from "../../../components/KeyboardAvoider";
import { StatusBanner } from "../../../components/StatusBanner";
import { StatusBar } from "expo-status-bar";
import { useIsFocused } from "expo-router/react-navigation";
import { DoneHero } from "../components/DoneHero";
import { TextInput } from "../../../components/TextInput";
import type { ActivityRecord } from "@sendtally/api-client";
import { colors, fonts, radius } from "@sendtally/design/tokens";
import { defaultExerciseRestS, type SessionItem } from "@sendtally/core/hang";
import {
  activityFromDraft,
  justLogged,
  kindLabel,
  useActivityActions,
  type ActivityDraft,
  plannedDoses,
  topSetText,
  workoutItemsOfDone,
} from "@sendtally/features/activities";
import { shortDate, timeOfDay } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import { durationLabel, minutesOf } from "@sendtally/features/sessions";
import {
  discardRunBody,
  idleNote,
  useWorkoutActions,
  type IdleEnd,
  type PartForm,
} from "@sendtally/features/workouts";
import { DateTimeField } from "../../../components/DateTimeField";
import { KeypadScrollView } from "../../../components/KeypadScrollView";
import { Toast } from "../../../components/Toast";
import { TimeField } from "../../../components/TimeField";
import { keypadFieldLabel } from "../../../components/KeypadField";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { confirmDestructive } from "../../../lib/confirmDestructive";
import { goBack } from "../../../lib/goBack";
import { landOnTabRoot } from "../../../lib/landOnTabRoot";
import { useApi } from "../../../lib/api";
import { Button } from "../components/Button";
import { EditorHeader } from "../components/EditorHeader";
import { EffortField } from "../../../components/EffortField";
import { FocusField } from "../components/FocusField";
import { Label } from "../components/Label";
import { SheetSection } from "../components/SheetSection";
import { Title } from "../components/Title";
import { KIND_LOOK } from "@sendtally/features/training";
import { liveRun, reopenLiveRun } from "../../live-session/liveRun";
import { DoneDetails } from "./DoneDetails";
import { PartSets } from "./PartSets";
import { AMBER } from "../components/tints";
import { openMembershipPage, useLocks } from "../locks";
import { type } from "../type";
import { ReadRow } from "./ReadRow";
import { KindChips } from "./KindChips";
import { SessionTargetContext } from "../sets/sessionTarget";

export type ActivityFormProps = {
  id: string;
  initial: ActivityDraft;
  /** The activity as logged; null while logging a new one. */
  logged: ActivityRecord | null;
  /**
   * A player ran it: its date, start and length read as measured, each typed over by a tap,
   * and its focus is the workout's. A hangboard run's start and length only read.
   */
  timed?: boolean;
  /** It came with a kind, from a workout; a logged activity always has one. */
  kindSet?: boolean;
  /** It reviews the workout running live, which saving or discarding ends. */
  live?: boolean;
  /** Where the review cut a run left open, said in amber under the duration until it is changed. */
  idleEnd?: IdleEnd | null;
  /** What the workout prescribes this session, which each exercise's head states as its target. */
  planned?: readonly SessionItem[];
  /** The workout's Target RPE, beside the RPE field. */
  targetRpe?: number;
  /** A hangboard workout, which saves as a hang session with its setup and no notes or times. */
  hang?: { setup: React.ReactNode; loadKg: number; save: (draft: ActivityDraft) => void };
  /** A mix's fingerboard part, its grips inline in hang mode; it saves with the activity. */
  part?: PartForm;
  gripName?: (id: string) => string;
};

const input = {
  fontFamily: fonts.sans,
  fontSize: 15,
  color: colors.gunmetal,
  backgroundColor: colors.white,
  borderWidth: 1,
  borderColor: "rgba(64,63,76,0.15)",
  borderRadius: radius.control,
  paddingHorizontal: 13,
  paddingVertical: 12,
} as const;

const reportFailure = (): void => Alert.alert(t("activities.saveFailed"));

/**
 * Log or edit one activity: kind, title, when, how long, how hard, its focus, and a chip per set
 * to tick. A workout's review says how the run went first. Save sits in the header.
 */
export function ActivityForm(props: ActivityFormProps): React.ReactElement {
  return <WithWeightUnit>{(unit) => <ActivityFormBody {...props} unit={unit} />}</WithWeightUnit>;
}

function ActivityFormBody({
  unit,
  id,
  initial,
  logged,
  timed = false,
  kindSet = false,
  live = false,
  planned = [],
  targetRpe,
  idleEnd = null,
  hang,
  part,
  gripName = (id) => id,
}: ActivityFormProps & { unit: WeightUnit }): React.ReactElement {
  const api = useApi();
  const { isGrip } = useGrips(api);
  const reviewing = logged === null && initial.workoutId !== null;
  const [failed, setFailed] = React.useState(false);
  const actions = useActivityActions(api, reviewing ? () => undefined : reportFailure);
  const [draft, setDraft] = React.useState(initial);
  const [removed, setRemoved] = React.useState<{ message: string; undo: () => void } | null>(null);
  const update = (patch: Partial<ActivityDraft>): void => setDraft((d) => ({ ...d, ...patch }));
  const [grips, setGrips] = React.useState(() => part && { done: part.done, setup: part.setup });
  const workouts = useWorkoutActions(api, reportFailure);
  const items = workoutItemsOfDone(draft.done);
  const note = idleNote(idleEnd, draft.minutes);
  const createLocked = useLocks().create;

  const saveAsWorkout = (): void => {
    if (items.length === 0) return;
    const workoutId = randomUUID();
    void workouts.saveWorkout(workoutId, {
      kind: draft.kind,
      name: draft.title.trim() || kindLabel(draft.kind),
      description: "",
      minutes: draft.minutes,
      targetRpe: draft.rpe,
      items,
      exerciseRestS: defaultExerciseRestS(draft.kind),
      focus: draft.focus,
    });
    router.push({ pathname: "/workout/[id]", params: { id: workoutId } });
  };
  const [saving, setSaving] = React.useState(false);
  /** Leaves only once the server holds it, so a failed save keeps the form and what is in it. */
  const save = async (): Promise<void> => {
    if (hang !== undefined) {
      hang.save(draft);
      if (live) liveRun.clear();
      return;
    }
    setSaving(true);
    setFailed(false);
    const fingerboard = part && grips && part.body(grips.done, grips.setup);
    const saved = await actions.saveActivity({
      ...activityFromDraft(id, draft),
      ...(fingerboard != null && { fingerboard }),
    });
    setSaving(false);
    setFailed(!saved);
    if (!saved) return;
    if (live) liveRun.clear();
    if (logged !== null) return goBack();
    justLogged.tell({ id, name: draft.title.trim() || kindLabel(draft.kind) });
    landOnTabRoot();
  };
  const discard = (): void =>
    confirmDestructive({
      title: t("hang.discardRunTitle"),
      body: discardRunBody(liveRun.read()),
      action: t("hang.discard"),
      onConfirm: () => {
        goBack();
        liveRun.clear();
      },
    });
  const name = draft.title.trim() || kindLabel(draft.kind);
  const look = hang === undefined ? draft.kind : "hangboard";
  const doses = plannedDoses(planned, draft.done);
  const [opened, setOpened] = React.useState<"date" | "start" | "duration" | null>(null);
  const [editing, setEditing] = React.useState(note !== null);
  const [noting, setNoting] = React.useState(false);
  const [keypad, setKeypad] = React.useState(false);
  const focused = useIsFocused();
  const { top } = useSafeAreaInsets();
  const dateField = (
    <SheetSection label={t("activities.date")}>
      <DateTimeField
        testID="activity-date"
        mode="date"
        value={draft.date}
        label={t("activities.date")}
        onChange={(date) => update({ date })}
      />
    </SheetSection>
  );
  // A measured start can be moved, never emptied.
  const startLabel = timed ? t("activities.started") : t("activities.startTime");
  const startPicker = (
    <DateTimeField
      testID="activity-time"
      mode="time"
      value={draft.startTime}
      label={startLabel}
      placeholder={t("activities.anyTime")}
      onChange={(startTime) => update({ startTime })}
      onClear={timed ? undefined : () => update({ startTime: "" })}
    />
  );
  const startField = <SheetSection label={startLabel}>{startPicker}</SheetSection>;
  const exercises = useExercises(api).state;
  const measureOf = tallyMeasuresOf(
    exercises.status === "ready" ? exercises.data : [],
    draft.kind,
    isGrip
  );
  const durationField = (
    <TimeField
      label={t("common.duration")}
      value={draft.minutes * 60}
      min={60}
      onChange={(seconds) => update({ minutes: minutesOf(seconds) })}
    />
  );

  const effortField = (
    <EffortField
      title={t("tally.howHard")}
      value={draft.rpe}
      {...(targetRpe !== undefined && { target: targetRpe })}
      onChange={(rpe) => update({ rpe })}
    />
  );
  const partField = part !== undefined && grips !== undefined && (
    <View style={{ gap: 8 }}>
      <Label color={KIND_LOOK.hangboard.ink}>{t("workouts.fingerboard")}</Label>
      <PartSets
        done={grips.done}
        planned={part.planned}
        setup={grips.setup}
        kind={part.kind}
        unit={unit}
        gripName={gripName}
        onSetup={(setup) => setGrips({ ...grips, setup })}
        onChange={(done) => setGrips({ ...grips, done })}
        onRemoved={(message, undo) => setRemoved({ message, undo })}
      />
    </View>
  );
  const notesField = (
    <SheetSection label={t("common.notes")}>
      <TextInput
        testID="activity-notes"
        value={draft.notes}
        multiline
        maxLength={2000}
        placeholder={t("common.notesPlaceholder")}
        placeholderTextColor={colors.textFaint}
        accessibilityLabel={t("common.notes")}
        onChangeText={(notes) => update({ notes })}
        style={{ ...input, minHeight: 96, lineHeight: 22, textAlignVertical: "top" }}
      />
    </SheetSection>
  );
  const toast = removed !== null && (
    <Toast
      message={removed.message}
      action={{ label: t("tally.undo"), onPress: removed.undo }}
      onHide={() => setRemoved(null)}
    />
  );

  if (reviewing) {
    const meta = [
      shortDate(draft.date),
      ...(draft.startTime === "" || hang !== undefined ? [] : [timeOfDay(draft.startTime)]),
      ...(hang !== undefined ? [] : [durationLabel(draft.minutes)]),
    ].join(" · ");
    const choice = idleEnd !== null && note !== null ? idleEnd : null;
    return (
      <KeyboardAvoider>
        {focused && <StatusBar style="light" />}
        <KeypadScrollView onKeypadChange={setKeypad} contentContainerStyle={{ paddingBottom: 32 }}>
          <DoneHero
            title={t("workouts.doneTitle", { title: name })}
            meta={editing ? shortDate(draft.date) : meta}
            compact={editing}
            back={{
              label: live ? t("workouts.backToWorkout") : t("common.back"),
              onPress: () => {
                if (!live || !reopenLiveRun()) goBack();
              },
            }}
            {...(timed && hang === undefined && { onEdit: () => setEditing(true) })}
            headline={topSetText(draft.done, unit)}
          />
          <View style={{ paddingHorizontal: 18, paddingTop: 18, gap: 18 }}>
            {effortField}
            {editing && hang === undefined && (
              <View style={{ gap: 10 }}>
                <View style={{ flexDirection: "row", gap: 10 }}>
                  <View style={{ flex: 1, gap: 8 }}>
                    <Text numberOfLines={1} style={keypadFieldLabel}>
                      {startLabel}
                    </Text>
                    {startPicker}
                  </View>
                  <View style={{ flex: 1 }}>
                    <TimeField
                      label={t("climbs.took")}
                      value={draft.minutes * 60}
                      min={60}
                      onChange={(seconds) => update({ minutes: minutesOf(seconds) })}
                    />
                  </View>
                </View>
                {choice !== null && (
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                      padding: 14,
                      borderRadius: radius.card,
                      backgroundColor: colors.surfaceSoft,
                    }}
                  >
                    <Text
                      style={[
                        type.body,
                        { flex: 1, fontSize: 14, lineHeight: 20, color: colors.gunmetal },
                      ]}
                    >
                      {choice.choice}
                    </Text>
                    <Button
                      label={t("workouts.useTimerTime", {
                        time: durationLabel(choice.timerMinutes),
                      })}
                      onPress={() => update({ minutes: choice.timerMinutes })}
                      variant="link"
                      height={40}
                    />
                  </View>
                )}
              </View>
            )}
            {partField}
            {draft.done.length > 0 && (
              <View style={{ gap: 4 }}>
                <Text style={[type.bodyBold, { fontSize: 17, color: colors.gunmetal }]}>
                  {t("workouts.whatYouDid")}
                </Text>
                <SessionTargetContext.Provider value={targetRpe ?? null}>
                  <DoneDetails
                    done={draft.done}
                    off={draft.off}
                    planned={doses}
                    unit={unit}
                    kind={draft.kind}
                    hangs={hang !== undefined}
                    measure={measureOf}
                    setup={hang?.setup}
                    fold={live && hang === undefined}
                    {...(hang !== undefined && { hangLoadKg: hang.loadKg })}
                    onRemoved={(message, undo) => setRemoved({ message, undo })}
                    onChange={(done, off) => update({ done, off })}
                  />
                </SessionTargetContext.Provider>
              </View>
            )}
            {hang === undefined && (noting || draft.notes !== "") && notesField}
            {live && (
              <Button
                label={t("workouts.discardWorkout")}
                onPress={discard}
                variant="dangerOutline"
                height={52}
              />
            )}
          </View>
        </KeypadScrollView>
        <View
          pointerEvents="none"
          testID="status-bar-band"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: top,
            backgroundColor: colors.gunmetal,
          }}
        />
        {!keypad && (
          <View
            style={{
              gap: 10,
              paddingTop: 12,
              paddingHorizontal: 18,
              paddingBottom: 10,
              borderTopWidth: 1,
              borderTopColor: colors.lineOnLight,
            }}
          >
            {failed && <StatusBanner tone="red" text={t("workouts.saveFailedBanner")} />}
            <View style={{ flexDirection: "row", gap: 10 }}>
              {hang === undefined && !noting && draft.notes === "" && (
                <Button
                  label={t("climbs.addNote")}
                  onPress={() => setNoting(true)}
                  variant="outline"
                  height={54}
                />
              )}
              <Button
                label={failed ? t("common.tryAgain") : t("common.save")}
                onPress={() => void save()}
                disabled={saving}
                variant="primary"
                height={54}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        )}
        {toast}
      </KeyboardAvoider>
    );
  }

  return (
    <KeyboardAvoider>
      <EditorHeader
        title={
          logged !== null
            ? t("summary.editWorkout")
            : reviewing
              ? t("activities.logWorkout")
              : t("activities.logActivity")
        }
        cancelLabel={logged === null ? t("hang.discard") : t("common.cancel")}
        cancelDestructive={live}
        onCancel={live ? discard : () => goBack()}
        onSave={() => void save()}
        saveDisabled={saving}
      />
      <KeypadScrollView
        contentContainerStyle={{
          paddingHorizontal: 18,
          paddingTop: 4,
          paddingBottom: 32,
          gap: 18,
        }}
      >
        {logged === null && !kindSet && (
          <KindChips value={draft.kind} onChange={(kind) => update({ kind })} />
        )}

        {draft.workoutId !== null ? (
          <View style={{ gap: 10 }}>
            <View style={{ gap: 4 }}>
              {reviewing && <Label color={KIND_LOOK[look].ink}>{kindLabel(look)}</Label>}
              <Title size={28}>{name}</Title>
            </View>
          </View>
        ) : (
          <SheetSection label={t("activities.title")}>
            <TextInput
              testID="activity-title"
              value={draft.title}
              maxLength={80}
              placeholder={kindLabel(draft.kind)}
              placeholderTextColor={colors.textFaint}
              accessibilityLabel={t("activities.title")}
              onChangeText={(title) => update({ title })}
              style={input}
            />
          </SheetSection>
        )}

        {timed ? (
          <View>
            {opened === "date" ? (
              dateField
            ) : (
              <ReadRow
                label={t("activities.date")}
                value={shortDate(draft.date)}
                onEdit={() => setOpened("date")}
              />
            )}
            {hang === undefined &&
              (opened === "start" ? (
                startField
              ) : (
                <ReadRow
                  label={t("activities.started")}
                  value={draft.startTime === "" ? "-" : timeOfDay(draft.startTime)}
                  onEdit={() => setOpened("start")}
                />
              ))}
            {hang === undefined &&
              (opened === "duration" ? (
                durationField
              ) : (
                <ReadRow
                  label={t("common.duration")}
                  value={durationLabel(draft.minutes)}
                  onEdit={() => setOpened("duration")}
                />
              ))}
            {note !== null && (
              <Text style={[type.mono, { fontSize: 12, color: AMBER, paddingVertical: 8 }]}>
                {note}
              </Text>
            )}
          </View>
        ) : (
          <>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <View style={{ flex: 1 }}>{dateField}</View>
              {hang === undefined && <View style={{ flex: 1 }}>{startField}</View>}
            </View>
            {hang === undefined && durationField}
          </>
        )}

        {effortField}

        {draft.workoutId === null && (
          <FocusField value={draft.focus} onChange={(focus) => update({ focus })} />
        )}

        {partField}

        {draft.done.length > 0 && (
          <SessionTargetContext.Provider value={targetRpe ?? null}>
            <DoneDetails
              done={draft.done}
              off={draft.off}
              planned={doses}
              unit={unit}
              kind={draft.kind}
              hangs={hang !== undefined}
              measure={measureOf}
              setup={hang?.setup}
              {...(hang !== undefined && { hangLoadKg: hang.loadKg })}
              onRemoved={(message, undo) => setRemoved({ message, undo })}
              onChange={(done, off) => update({ done, off })}
            />
          </SessionTargetContext.Provider>
        )}

        {hang === undefined && notesField}

        {logged !== null && items.length > 0 && (
          <Button
            label={t("workouts.saveAsWorkout")}
            onPress={createLocked ? () => openMembershipPage("create") : saveAsWorkout}
            locked={createLocked}
            variant="link"
          />
        )}
      </KeypadScrollView>
      {toast}
    </KeyboardAvoider>
  );
}
