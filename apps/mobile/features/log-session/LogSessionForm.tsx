import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import { AppState, Pressable, ScrollView, Text, View } from "react-native";
import { KeyboardAvoider } from "../../components/KeyboardAvoider";
import { useKeepFocusedAboveKeys } from "../../components/useKeepFocusedAboveKeys";
import { TextInput } from "../../components/TextInput";
import type { ClimbSummary } from "@sendtally/api-client";
import { climbFormFromDraft, withAreaClimb, type ClimbFormValues } from "@sendtally/features/areas";
import { findClimb, useClimbVocabulary } from "@sendtally/features/climbs";
import {
  draftProblem,
  draftSummary,
  disciplineOf,
  emptySessionDraft,
  circuitGyms,
  isFormProject,
  nextFormClimb,
  readClimbKind,
  toLogSessionInput,
  useDraftAutosave,
  withClimb,
  withClimbArea,
  withClimbScale,
  withGym,
  withLocation,
  withProjectToggled,
  withSessionPrefill,
  withSuggestedClimb,
  withTypedClimbName,
  type ClimbArea,
  type ClimbDraft,
  type LogSessionDraft,
  draftLength,
  lengthOf,
  MAX_LENGTH_SECONDS,
  withLength,
  unbrokenParts,
} from "@sendtally/features/log-session";
import { SESSION_NOTE_MAX } from "@sendtally/features/sessions";
import { useGradeScalePrefs } from "@sendtally/features/settings";
import { formatDate, t } from "@sendtally/features/i18n";
import { colors, effortColor, fonts, radius } from "@sendtally/design/tokens";
import { useApi } from "../../lib/api";
import { useSessions } from "../../lib/useSessions";
import { climbKindStorage } from "../../lib/climbKindStorage";
import { sessionDraftStorage } from "../../lib/sessionDraftStorage";
import { confirmDiscardDraft } from "../../lib/confirmDiscardDraft";
import { Button } from "../training/components/Button";
import { DraftBanner } from "./DraftBanner";
import { gymOfDraft, useGyms, type Gym } from "@sendtally/features/gyms";
import { OptionRow } from "../../components/OptionRow";
import { SelectRow } from "../../components/SelectRow";
import { AddClimbSheet } from "../areas/AddClimbSheet";
import { AddCragSheet } from "../areas/AddCragSheet";
import { readPlanLink } from "@sendtally/features/training";
import { ClimbEditorSheet } from "./ClimbEditorSheet";
import { NewGymSheet } from "../gyms/NewGymSheet";
import { Icon } from "../../components/Icon";
import { ClimbLedgerRow } from "./ClimbLedgerRow";
import { DateTimeField } from "../../components/DateTimeField";
import { TimeField } from "../../components/TimeField";
import { keypadFieldLabel } from "../../components/KeypadField";
import { press, tap } from "../../lib/press";
import { BackButton } from "../../components/BackButton";
import { goBack } from "../../lib/goBack";

const firstParam = (v: string | string[] | undefined): string | undefined =>
  Array.isArray(v) ? v[0] : v;

function LabelText({ children }: { children: React.ReactNode }): React.ReactElement {
  return <Text style={keypadFieldLabel}>{children}</Text>;
}

function Chip({
  label,
  active,
  activeColor = colors.gold,
  activeText = colors.gunmetal,
  onPress,
}: {
  label: string;
  active: boolean;
  activeColor?: string;
  activeText?: string;
  onPress: () => void;
}): React.ReactElement {
  return (
    <Pressable
      onPress={tap(onPress)}
      style={press({
        paddingHorizontal: 14,
        minHeight: 40,
        justifyContent: "center",
        borderRadius: radius.pill,
        backgroundColor: active ? activeColor : "transparent",
        borderWidth: 1,
        borderColor: active ? activeColor : "rgba(64,63,76,0.18)",
      })}
    >
      <Text
        style={{
          fontFamily: fonts.monoMedium,
          fontSize: 10,
          letterSpacing: 0.6,
          textTransform: "uppercase",
          color: active ? activeText : "rgba(64,63,76,0.65)",
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const inputStyle = {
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

export function LogSessionForm({
  editing,
}: {
  editing?: { fingerprint: string; draft: LogSessionDraft };
}): React.ReactElement {
  const api = useApi();
  const sessions = useSessions();
  const params = useLocalSearchParams();
  const [plan] = React.useState(() => readPlanLink(params));
  const { scales: gradePrefs, ready: prefsReady } = useGradeScalePrefs(api);
  const [draft, setDraft] = React.useState<LogSessionDraft>(
    () =>
      editing?.draft ??
      withSessionPrefill(
        {
          ...emptySessionDraft(new Date(), gradePrefs),
          climbs: [],
          ...(plan.membershipId === null ? {} : { plan }),
        },
        { name: firstParam(params.name), date: firstParam(params.date) }
      )
  );
  const [error, setError] = React.useState<string | null>(null);
  const [durationOpen, setDurationOpen] = React.useState(params.field === "duration");

  const vocabulary = useClimbVocabulary(api);
  const gyms = useGyms(api);
  const circuitChoices = draft.location === "indoor" ? circuitGyms(gyms.gyms) : [];
  const setGym = (next: Gym | null): void => setDraft(withGym(draft, next));
  const [addingGym, setAddingGym] = React.useState(false);
  const [editingKey, setEditingKey] = React.useState<string | null>(null);
  const [addedKey, setAddedKey] = React.useState<string | null>(null);
  const editingIndex = draft.climbs.findIndex((c) => c.key === editingKey);
  const editingClimb = editingIndex < 0 ? null : draft.climbs[editingIndex]!;
  const outdoor = draft.location === "outdoor";
  const [addingCrag, setAddingCrag] = React.useState<{ key: string; name: string } | null>(null);
  const [addingClimb, setAddingClimb] = React.useState<{
    key: string;
    initial: ClimbFormValues;
  } | null>(null);

  // The preference query resolves after the first render, so a new draft adopts the user's
  // scale once, per discipline and only where no grade has been typed yet. A draft picked
  // back up, and anything already graded, keeps the scale it was written in.
  const adopted = React.useRef(editing !== undefined);
  const { scrollProps } = useKeepFocusedAboveKeys();
  const resumeDraft = React.useCallback((resumed: LogSessionDraft) => {
    adopted.current = true;
    setDraft(resumed);
  }, []);
  const autosave = useDraftAutosave(
    editing === undefined ? sessionDraftStorage : null,
    draft,
    resumeDraft
  );

  React.useEffect(() => {
    if (adopted.current || !prefsReady) return;
    adopted.current = true;
    const next = {
      ...draft,
      climbs: draft.climbs.map((c) =>
        c.grade === "" ? withClimbScale(c, gradePrefs[disciplineOf(c.scale)]) : c
      ),
    };
    autosave.rebase(next);
    setDraft(next);
  }, [prefsReady, gradePrefs, draft, autosave]);
  // iOS gives a backgrounded app no unmount, so the pending write goes out as it leaves.
  const flush = autosave.flush;
  React.useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") flush();
    });
    return () => subscription.remove();
  }, [flush]);

  function updateClimb(key: string, patch: (climb: ClimbDraft) => ClimbDraft): void {
    setDraft((d) => withClimb(d, key, patch));
  }

  function updateClimbName(key: string, name: string): void {
    updateClimb(key, (c) => withTypedClimbName(c, name, vocabulary.climbs));
  }

  function pickClimb(key: string, known: ClimbSummary): void {
    updateClimb(key, (c) => withSuggestedClimb(c, known, outdoor));
  }

  function setClimbArea(key: string, area: ClimbArea | null): void {
    updateClimb(key, (c) => withClimbArea(c, area));
  }

  function removeClimb(key: string): void {
    setDraft((d) => ({ ...d, climbs: d.climbs.filter((c) => c.key !== key) }));
    setEditingKey(null);
  }

  function addClimb(): void {
    const kind = readClimbKind(climbKindStorage, circuitChoices);
    const climb = nextFormClimb(draft, kind, gradePrefs, circuitChoices);
    setDraft({ ...draft, climbs: [...draft.climbs, climb] });
    setAddedKey(climb.key);
    setEditingKey(climb.key);
  }

  const openClimb = React.useCallback((key: string): void => {
    setAddedKey(null);
    setEditingKey(key);
  }, []);

  const isProject = (climb: ClimbDraft): boolean => isFormProject(climb, vocabulary.isProject);

  function toggleProject(climb: ClimbDraft): void {
    updateClimb(climb.key, (c) => withProjectToggled(c, vocabulary.isProject));
  }

  /** Cancel abandons the draft, so it only leaves one behind after a confirmation. */
  function cancel(): void {
    if (autosave.savedAt === null) {
      goBack();
      return;
    }
    confirmDiscardDraft({ draft, savedAt: autosave.savedAt }, () => {
      autosave.clear();
      goBack();
    });
  }

  function save(): void {
    const problem = draftProblem(draft);
    if (problem !== null) {
      setError(problem);
      return;
    }
    const fingerprint = sessions.save(
      toLogSessionInput(draft),
      editing?.fingerprint,
      draft.climbs.flatMap((c) => c.area ?? [])
    );
    autosave.clear();
    router.replace(`/session/${encodeURIComponent(fingerprint)}`);
  }

  return (
    <KeyboardAvoider>
      <ScrollView
        {...scrollProps}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 8, paddingBottom: 24, gap: 14 }}
      >
        <BackButton
          label={editing === undefined ? t("journal.log") : t("sessionDetail.backSession")}
        />
        <View style={{ gap: 4 }}>
          <Text
            style={{
              fontFamily: fonts.display,
              fontSize: 32,
              letterSpacing: -1,
              color: colors.gunmetal,
            }}
          >
            {editing !== undefined ? t("logSession.editTitle") : t("common.logASession")}
          </Text>
          {editing !== undefined && (
            <Text
              style={{
                fontFamily: fonts.monoMedium,
                fontSize: 10,
                letterSpacing: 0.8,
                textTransform: "uppercase",
                color: colors.textMuted,
              }}
            >
              {unbrokenParts(draftSummary(draft, gradePrefs))}
            </Text>
          )}
        </View>

        {autosave.offered !== null && (
          <DraftBanner
            stored={autosave.offered}
            onResume={autosave.resume}
            onStartFresh={autosave.startFresh}
          />
        )}

        <View style={{ gap: 7 }}>
          <LabelText>{t("logSession.sessionNameOptional")}</LabelText>
          <TextInput
            autoCorrect={false}
            spellCheck={false}
            autoComplete="off"
            value={draft.name}
            placeholder={t("logSession.sessionNamePlaceholder")}
            placeholderTextColor={colors.textFaint}
            onChangeText={(name) => setDraft({ ...draft, name })}
            style={inputStyle}
          />
        </View>

        <View style={{ flexDirection: "row", gap: 8 }}>
          <View style={{ flex: 1, gap: 8 }}>
            <LabelText>{t("logSession.date")}</LabelText>
            <DateTimeField
              mode="date"
              value={draft.date}
              label={t("logSession.date")}
              onChange={(date) => setDraft({ ...draft, date })}
            />
          </View>
          <View style={{ flex: 1 }}>
            <TimeField
              label={t("logSession.durationOptional")}
              accessibilityLabel={t("common.duration")}
              value={(draftLength(draft) ?? 0) * 60}
              max={MAX_LENGTH_SECONDS}
              placeholder="–"
              open={durationOpen}
              onOpen={() => setDurationOpen(true)}
              onClose={() => setDurationOpen(false)}
              onChange={(seconds) => setDraft(withLength(draft, lengthOf(seconds)))}
            />
          </View>
        </View>

        <View style={{ gap: 7 }}>
          <LabelText>{t("logSession.location")}</LabelText>
          <View style={{ flexDirection: "row", gap: 7 }}>
            <Chip
              label={t("common.indoor")}
              active={draft.location === "indoor"}
              onPress={() => setDraft(withLocation(draft, "indoor"))}
            />
            <Chip
              label={t("common.outdoor")}
              active={draft.location === "outdoor"}
              onPress={() => setDraft(withLocation(draft, "outdoor"))}
            />
          </View>
        </View>

        {draft.location === "indoor" && (!gyms.ready || gyms.gyms.length > 0) && (
          <View style={{ gap: 7 }}>
            <LabelText>{t("gyms.gym")}</LabelText>
            <SelectRow
              label={t("gyms.gym")}
              value={
                gyms.ready
                  ? (gymOfDraft(gyms.gyms, draft.gymId)?.name ?? t("gyms.noGym"))
                  : t("common.loading")
              }
            >
              {(close) =>
                [null, ...gyms.gyms].map((g) => (
                  <OptionRow
                    key={g === null ? "-" : g.id}
                    label={g === null ? t("gyms.noGym") : g.name}
                    mono={false}
                    selected={(g?.id ?? undefined) === draft.gymId}
                    onPress={() => {
                      setGym(g);
                      close();
                    }}
                  />
                ))
              }
            </SelectRow>
          </View>
        )}

        {draft.location === "indoor" && gyms.ready && gyms.gyms.length === 0 && (
          <View style={{ gap: 7 }}>
            <LabelText>{t("gyms.gym")}</LabelText>
            <Pressable
              onPress={() => setAddingGym(true)}
              accessibilityRole="button"
              testID="log-session-add-gym"
              style={press({
                minHeight: 44,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                borderRadius: radius.control,
                borderWidth: 1,
                borderColor: colors.lineOnLightStrong,
              })}
            >
              <Icon name="plus" color={colors.gunmetal} size={16} strokeWidth={2.2} />
              <Text
                style={{ fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.gunmetal }}
              >
                {t("gyms.addGym")}
              </Text>
            </Pressable>
          </View>
        )}

        <View style={{ gap: 8 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "baseline",
              justifyContent: "space-between",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "baseline", gap: 7 }}>
              <LabelText>{t("common.effort")}</LabelText>
              <Text
                style={{
                  fontFamily: fonts.monoSemiBold,
                  fontSize: 17,
                  color: colors.gunmetal,
                  textTransform: "uppercase",
                }}
              >
                {draft.rpe === null ? t("logSession.auto") : `${draft.rpe}/10`}
              </Text>
            </View>
            {draft.rpe !== null && (
              <Pressable
                onPress={tap(() => setDraft({ ...draft, rpe: null }))}
                style={{ minHeight: 32, justifyContent: "center" }}
              >
                <Text
                  style={{
                    fontFamily: fonts.monoMedium,
                    fontSize: 10,
                    letterSpacing: 0.8,
                    textTransform: "uppercase",
                    color: colors.azureInk,
                  }}
                >
                  {t("logSession.resetToAuto")}
                </Text>
              </Pressable>
            )}
          </View>
          <View style={{ flexDirection: "row", gap: 3 }}>
            {Array.from({ length: 10 }, (_, i) => {
              const value = i + 1;
              const lit = draft.rpe !== null && value <= draft.rpe;
              return (
                <Pressable
                  key={value}
                  accessibilityLabel={t("common.effortValue", { n: value })}
                  onPress={tap(() => setDraft({ ...draft, rpe: value }))}
                  style={{
                    flex: 1,
                    height: 44,
                    borderRadius: 4,
                    backgroundColor: lit ? effortColor(draft.rpe ?? 1) : colors.dataBarEmpty,
                  }}
                />
              );
            })}
          </View>
        </View>

        <View style={{ gap: 7 }}>
          <LabelText>{t("logSession.notesOptional")}</LabelText>
          <TextInput
            autoCorrect={false}
            spellCheck={false}
            autoComplete="off"
            value={draft.notes}
            multiline
            maxLength={SESSION_NOTE_MAX}
            placeholder={t("common.notesPlaceholder")}
            placeholderTextColor={colors.textFaint}
            onChangeText={(notes) => setDraft({ ...draft, notes })}
            style={{ ...inputStyle, minHeight: 96, lineHeight: 22, textAlignVertical: "top" }}
          />
        </View>

        <View style={{ marginTop: 2 }}>
          <Text
            style={{
              fontFamily: fonts.monoMedium,
              fontSize: 10,
              letterSpacing: 0.8,
              textTransform: "uppercase",
              color: colors.gunmetal,
            }}
          >
            {t("logSession.climbsCount", { n: draft.climbs.length })}
          </Text>
        </View>

        <View>
          {draft.climbs.map((climb) => (
            <ClimbLedgerRow
              key={climb.key}
              climb={climb}
              project={isProject(climb)}
              onPress={openClimb}
            />
          ))}
        </View>
        <Button
          label={t("logSession.addClimb")}
          onPress={addClimb}
          variant="outline"
          icon="plus"
          height={40}
          style={{ alignSelf: "flex-start" }}
        />
        {draft.climbs.length > 0 && (
          <Text
            style={{
              fontFamily: fonts.monoMedium,
              fontSize: 10,
              letterSpacing: 0.8,
              textTransform: "uppercase",
              color: colors.textFaint,
              textAlign: "center",
            }}
          >
            {t("logSession.tapToEdit")}
          </Text>
        )}

        {error !== null && (
          <Text style={{ fontFamily: fonts.mono, fontSize: 12, color: colors.watermelonInk }}>
            {error}
          </Text>
        )}
      </ScrollView>

      <NewGymSheet
        visible={addingGym}
        gyms={gyms}
        onClose={() => setAddingGym(false)}
        onCreated={setGym}
      />
      <ClimbEditorSheet
        climb={editingClimb}
        index={editingIndex}
        count={draft.climbs.length}
        removable
        editing={editingKey !== addedKey}
        prefs={gradePrefs}
        gyms={circuitChoices}
        project={editingClimb === null ? false : isProject(editingClimb)}
        known={
          editingClimb === null ? null : (findClimb(vocabulary.climbs, editingClimb.name) ?? null)
        }
        suggestions={vocabulary.suggestionsFor(editingClimb?.name ?? "")}
        onChange={(c) => updateClimb(c.key, () => c)}
        onChangeName={(name) => {
          if (editingClimb !== null) updateClimbName(editingClimb.key, name);
        }}
        onPick={(known) => {
          if (editingClimb !== null) pickClimb(editingClimb.key, known);
        }}
        areas={
          editingClimb === null || (!outdoor && editingClimb.name.trim() === "")
            ? undefined
            : {
                area: editingClimb.area ?? null,
                onArea: (area) => setClimbArea(editingClimb.key, area),
                onAddArea: (name) => setAddingCrag({ key: editingClimb.key, name }),
                onPickArea: (picked) =>
                  updateClimb(editingClimb.key, (c) => withAreaClimb(c, picked)),
                onAdd: () =>
                  setAddingClimb({
                    key: editingClimb.key,
                    initial: climbFormFromDraft(editingClimb, gradePrefs),
                  }),
              }
        }
        onToggleProject={() => {
          if (editingClimb !== null) toggleProject(editingClimb);
        }}
        onRemove={() => {
          if (editingClimb !== null) removeClimb(editingClimb.key);
        }}
        onClose={() => setEditingKey(null)}
        onNext={editingIndex === draft.climbs.length - 1 ? addClimb : undefined}
      />

      <AddCragSheet
        name={addingCrag?.name ?? null}
        onCreated={(area) => {
          if (addingCrag !== null) setClimbArea(addingCrag.key, area);
          setAddingCrag(null);
        }}
        onClose={() => setAddingCrag(null)}
      />

      <AddClimbSheet
        initial={addingClimb?.initial ?? null}
        area={editingClimb?.area ?? null}
        scales={gradePrefs}
        onCreated={(created, area) => {
          const key = addingClimb?.key;
          setDraft((d) => ({
            ...d,
            climbs: d.climbs.map((c) =>
              c.key === key ? { ...withAreaClimb(c, created), area: c.area ?? area } : c
            ),
          }));
          setAddingClimb(null);
        }}
        onClose={() => setAddingClimb(null)}
      />

      <View
        style={{
          borderTopWidth: 1,
          borderTopColor: colors.lineOnLight,
          paddingHorizontal: 18,
          paddingTop: 12,
          paddingBottom: 10,
          gap: 8,
          backgroundColor: colors.white,
        }}
      >
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Pressable
            onPress={cancel}
            style={press({
              flex: 1,
              minHeight: 50,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: radius.control,
              borderWidth: 1,
              borderColor: colors.watermelonInk,
            })}
          >
            <Text
              style={{ fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.watermelonInk }}
            >
              {t("common.discard")}
            </Text>
          </Pressable>
          <Button
            label={editing === undefined ? t("common.done") : t("logSession.saveChanges")}
            onPress={save}
            variant="primary"
            height={50}
            style={{ flex: 2, paddingHorizontal: 0 }}
          />
        </View>
        {autosave.savedAt !== null && (
          <Text
            style={{
              fontFamily: fonts.monoMedium,
              fontSize: 10,
              letterSpacing: 0.8,
              textTransform: "uppercase",
              color: colors.textFaint,
              textAlign: "right",
            }}
          >
            {t("logSession.draftSaved", {
              time: formatDate(autosave.savedAt, { hour: "2-digit", minute: "2-digit" }),
            })}
          </Text>
        )}
      </View>
    </KeyboardAvoider>
  );
}
