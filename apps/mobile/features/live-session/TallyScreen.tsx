import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { ClimbSummary } from "@sendtally/api-client";
import {
  climbDraftGrade,
  findClimb,
  projectSentVM,
  projectsAtGym,
  sameClimbName,
  summaryGradeLabel,
  typicalGradeIndex,
  useClimbVocabulary,
  useClimbs,
  type ProjectSentVM,
} from "@sendtally/features/climbs";
import { useGyms } from "@sendtally/features/gyms";
import { formatDate, t } from "@sendtally/features/i18n";
import {
  draftGradeLabel,
  finishLiveSession,
  isStaleLive,
  lastTimeHere,
  nextClimbKey,
  tallyElapsedSeconds,
  tallyOutcomeLabel,
  useLiveSession,
  useTally,
  withPickedClimb,
  type ClimbDraft,
} from "@sendtally/features/log-session";
import { queries, useQuery } from "@sendtally/features/query";
import { useDisplayScales, useGradeScalePrefs } from "@sendtally/features/settings";
import { colors, fonts } from "@sendtally/design/tokens";
import { GradeChips } from "../../components/GradeChips";
import { leaveLiveScreen } from "../../components/MinimiseButton";
import { useApi } from "../../lib/api";
import { useOnline } from "../../lib/useOnline";
import { useSessions } from "../../lib/useSessions";
import { climbKindStorage } from "../../lib/climbKindStorage";
import { liveSessionStorage } from "../../lib/liveSessionStorage";
import { press } from "../../lib/press";
import { readPlanLink } from "@sendtally/features/training";
import { useRest } from "../training/rest/useRest";
import { Label } from "../training/components/Label";
import { ClimbLine } from "../climbs/ClimbLine";
import { GradeTag } from "../climbs/GradeTag";
import { ClimbDock } from "./ClimbDock";
import { DockActions } from "./DockActions";
import { FinishPage } from "./FinishPage";
import { GymSheet } from "./GymSheet";
import { LiveClimbEditor } from "./LiveClimbEditor";
import { ProjectSentPanel } from "./ProjectSentPanel";
import { StaleCard } from "./StaleCard";
import { TallyHeader } from "./TallyHeader";
import { TallyStart } from "./TallyStart";

const UNDO_MS = 5000;

type Sent = { name: string; story: ProjectSentVM };

/** The gym session as it happens: a grade starts a climb, then Attempt or Sent for each go. */
export function TallyScreen(): React.ReactElement {
  const api = useApi();
  const localSessions = useSessions();
  const params = useLocalSearchParams();
  const plan = readPlanLink(params);
  const live = useLiveSession(liveSessionStorage);
  const rest = useRest();
  const gyms = useGyms(api);
  const vocabulary = useClimbVocabulary(api);
  const climbsData = useClimbs(api).state;
  const { scales } = useGradeScalePrefs(api);
  const display = useDisplayScales();
  const online = useOnline();
  const sessions = useQuery(queries.sessions(api)).state;
  const [editing, setEditing] = React.useState<string | null>(null);
  const [picking, setPicking] = React.useState(false);
  const [finishing, setFinishing] = React.useState(params.finish === "1");
  const [endAt, setEndAt] = React.useState<Date | null>(null);
  const [keepGoing, setKeepGoing] = React.useState(false);
  const [picked, setPicked] = React.useState<ClimbSummary | null>(null);
  const [changed, setChanged] = React.useState<string | null>(null);
  const [sent, setSent] = React.useState<Sent | null>(null);
  const [linked, setLinked] = React.useState<string | null>(null);
  const name = typeof params.name === "string" ? params.name : undefined;
  const tally = useTally({
    live,
    rest,
    exercise: false,
    gyms: gyms.gyms,
    settled: sessions.status !== "loading" && gyms.state.status !== "loading",
    lastGymId:
      sessions.status === "ready"
        ? (sessions.data.sessions.find((s) => s.gym_id !== null)?.gym_id ?? undefined)
        : undefined,
    scales,
    kindStorage: climbKindStorage,
    typicalIndex: (scale) => typicalGradeIndex(vocabulary.climbs, scale),
    start: { plan, name },
  });
  const { draft, gym, circuitGym, selection, snack, clearSnack } = tally;
  const known = climbsData.status === "ready" ? climbsData.data : null;

  React.useEffect(() => {
    if (snack === null) return;
    const timer = setTimeout(clearSnack, UNDO_MS);
    return () => clearTimeout(timer);
  }, [snack, clearSnack]);

  const pickGrade = (climb: ClimbSummary): void => {
    if (climb.discipline !== tally.segment) tally.pickSegment(climb.discipline);
    const grade = climbDraftGrade(climb, scales[climb.discipline]);
    const chip = grade === "" ? tally.chips[tally.startIndex]?.key : grade;
    if (chip !== undefined) tally.pick(chip);
  };
  const pickProject = (climb: ClimbSummary): void => {
    pickGrade(climb);
    setPicked(climb);
  };

  const wanted = typeof params.climb === "string" ? params.climb : null;
  const linkedClimb = known?.climbs.find((c) => c.id === wanted) ?? null;
  if (wanted !== null && wanted !== linked && known !== null && draft !== null) {
    setLinked(wanted);
    setPicked(linkedClimb);
  }
  const pickLinked = React.useEffectEvent((): void => {
    if (linkedClimb !== null) pickGrade(linkedClimb);
    router.setParams({ climb: undefined });
  });
  React.useEffect(() => {
    if (linked !== null) pickLinked();
  }, [linked]);

  if (draft === null) {
    return <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }} />;
  }

  const discard = (): void => {
    Alert.alert(t("tally.discardTitle"), t("tally.discardBody"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("common.discard"),
        style: "destructive",
        onPress: () => {
          live.discard();
          setFinishing(false);
          leaveLiveScreen();
        },
      },
    ]);
  };

  const editingClimb = draft.climbs.find((c) => c.key === editing) ?? null;
  const editor = (
    <LiveClimbEditor
      climb={editingClimb}
      index={editingClimb === null ? 0 : draft.climbs.indexOf(editingClimb)}
      count={draft.climbs.length}
      prefs={scales}
      vocabulary={vocabulary}
      gyms={circuitGym === null ? [] : [circuitGym]}
      onChange={(c) => live.updateClimb(c.key, () => c, gyms.gyms)}
      onRemove={() => {
        if (editing !== null)
          live.replace({ ...draft, climbs: draft.climbs.filter((c) => c.key !== editing) });
        tally.clearSelection();
        setEditing(null);
      }}
      onClose={() => setEditing(null)}
    />
  );

  if (finishing) {
    const save = (rpe: number | null): void => {
      const fingerprint = finishLiveSession(
        localSessions.save,
        liveSessionStorage,
        rpe,
        endAt ?? new Date()
      );
      setFinishing(false);
      if (fingerprint === null) leaveLiveScreen();
      else router.replace({ pathname: "/session/[fingerprint]", params: { fingerprint } });
    };
    return (
      <>
        <FinishPage
          draft={draft}
          end={endAt ?? new Date()}
          online={online}
          onRename={(next) => live.replace({ ...draft, name: next })}
          onFix={setEditing}
          onSave={save}
          onDiscard={discard}
          onBack={() => {
            setFinishing(false);
            setEndAt(null);
          }}
        />
        {editor}
      </>
    );
  }

  const stored = live.stored;
  const stale = stored !== null && !keepGoing && isStaleLive(stored, new Date());
  const { climbs, chips, active } = tally;
  const gradeOf = (c: ClimbDraft): string =>
    c.circuit === undefined ? draftGradeLabel(c, display) : c.circuit.label;
  const here =
    known === null ? [] : projectsAtGym(known.climbs, known.sessions, draft.gymId).slice(0, 4);
  const notToday = here
    .filter((p) => !draft.climbs.some((c) => sameClimbName(c.name, p.name)))
    .slice(0, 2);
  const row = selection?.kind === "row" ? draft.climbs.find((c) => c.key === selection.key) : null;

  const go = (g: "fell" | "sent"): void => {
    const key = selection?.kind === "row" ? selection.key : nextClimbKey(draft.climbs);
    const before = draft.climbs.find((c) => c.key === key);
    const naming = selection?.kind === "pending" ? picked : null;
    tally.go(g);
    if (naming !== null) live.updateClimb(key, (c) => withPickedClimb(c, naming));
    setPicked(null);
    setChanged(key);
    const project =
      naming ??
      (before === undefined || known === null
        ? null
        : (known.climbs.find((c) => c.id === before.userClimbId) ??
          findClimb(known.climbs, before.name) ??
          null));
    if (g === "sent" && project !== null && project.project && project.sent_at === null) {
      setSent({
        name: project.name,
        story: projectSentVM(
          project,
          known?.sessions ?? [],
          (before?.tries ?? 0) + 1,
          stored?.fingerprint
        ),
      });
    }
  };

  const undo = (): void => {
    tally.undo();
    setSent(null);
    setChanged(null);
  };

  const moveOn = (): void => {
    tally.clearSelection();
    setPicked(null);
  };

  const dock = ((): React.ReactElement | null => {
    if (stale) return null;
    if (sent !== null)
      return (
        <ProjectSentPanel
          name={sent.name}
          story={sent.story}
          onUndo={undo}
          onKeepClimbing={() => setSent(null)}
        />
      );
    if (row != null)
      return (
        <ClimbDock>
          <DockActions
            grade={gradeOf(row)}
            caption={
              row.kind === "send"
                ? tallyOutcomeLabel(row)
                : t("tally.attemptsSoFar", { count: row.tries })
            }
            onAttempt={() => go("fell")}
            onSent={() => go("sent")}
            onName={() => setEditing(row.key)}
            onMoveOn={moveOn}
          />
        </ClimbDock>
      );
    if (active !== null)
      return (
        <ClimbDock>
          <DockActions
            grade={chips.find((c) => c.key === active)?.label ?? active}
            caption={picked?.name ?? t("tally.noAttemptsYet")}
            onAttempt={() => go("fell")}
            onSent={() => go("sent")}
            onMoveOn={moveOn}
          />
        </ClimbDock>
      );
    return (
      <ClimbDock
        title={climbs.length === 0 ? t("tally.firstClimb") : t("tally.nextClimb")}
        aside={
          <View accessibilityRole="radiogroup" style={{ flexDirection: "row", gap: 4 }}>
            {tally.segments.map((s) => (
              <Pressable
                key={s}
                onPress={() => tally.pickSegment(s)}
                accessibilityRole="radio"
                accessibilityState={{ checked: s === tally.segment }}
                style={press({
                  height: 32,
                  paddingHorizontal: 10,
                  borderRadius: 8,
                  justifyContent: "center",
                  backgroundColor: s === tally.segment ? colors.white : "transparent",
                })}
              >
                <Text
                  style={{
                    fontFamily: s === tally.segment ? fonts.sansSemiBold : fonts.sans,
                    fontSize: 13,
                    color: s === tally.segment ? colors.gunmetal : colors.textSecondary,
                  }}
                >
                  {tally.segmentLabel(s)}
                </Text>
              </Pressable>
            ))}
          </View>
        }
      >
        {climbs.length > 0 && notToday.length > 0 && (
          <View style={{ flexDirection: "row", gap: 10 }}>
            {notToday.map((p) => (
              <Pressable
                key={p.id}
                onPress={() => pickProject(p)}
                accessibilityRole="button"
                accessibilityLabel={`${t("tally.attempt")}, ${p.name}`}
                style={press({
                  flex: 1,
                  height: 44,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                  paddingHorizontal: 10,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: colors.lineOnLightStrong,
                  backgroundColor: colors.white,
                })}
              >
                <GradeTag label={summaryGradeLabel(p, display)} tone="gold" />
                <Text
                  numberOfLines={1}
                  style={{
                    flexShrink: 1,
                    fontFamily: fonts.sansSemiBold,
                    fontSize: 14.5,
                    color: colors.gunmetal,
                  }}
                >
                  {p.name}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
        <GradeChips layout="grid" chips={chips} startIndex={tally.startIndex} onPick={tally.pick} />
      </ClimbDock>
    );
  })();

  const started = Date.parse(draft.startedAt ?? "");

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }} edges={["top", "bottom"]}>
      <StatusBar style="dark" />
      <TallyHeader
        gym={gym?.name ?? t("gyms.noGym")}
        discipline={tally.segmentLabel(tally.segment)}
        onGym={() => setPicking(true)}
        elapsed={stale ? undefined : (at) => tallyElapsedSeconds(draft, at)}
        end={
          climbs.length === 0
            ? {
                label: t("common.cancel"),
                onPress: () => {
                  live.discard();
                  leaveLiveScreen();
                },
              }
            : stale
              ? { label: t("common.cancel"), onPress: discard }
              : { label: t("tally.finish"), onPress: () => setFinishing(true) }
        }
      />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 18, padding: 18 }}>
        {stale && stored !== null ? (
          <StaleCard
            started={
              Number.isNaN(started)
                ? draft.startTime
                : formatDate(new Date(started), {
                    weekday: "short",
                    hour: "numeric",
                    minute: "2-digit",
                  })
            }
            detail={t("tally.staleDetail", {
              climbs: t("common.climbCount", { count: draft.climbs.length }),
              time: formatDate(stored.savedAt, { hour: "numeric", minute: "2-digit" }),
            })}
            onFinish={() => {
              setEndAt(stored.savedAt);
              setFinishing(true);
            }}
            onKeepClimbing={() => setKeepGoing(true)}
            onDiscard={discard}
          />
        ) : (
          <View>
            <Label color={colors.textSecondary}>{t("tally.todayNewest")}</Label>
            {climbs.length === 0 ? (
              <TallyStart
                projects={here}
                last={
                  sessions.status === "ready"
                    ? lastTimeHere(sessions.data.sessions, draft.gymId, display)
                    : null
                }
                onAttempt={pickProject}
              />
            ) : (
              climbs.map((c, i) => {
                const current = c.key === row?.key;
                const washed = snack !== null && c.key === changed;
                return (
                  <ClimbLine
                    key={c.key}
                    first={i === 0}
                    minHeight={50}
                    mark={current ? "current" : c.kind === "send" ? "sent" : "tried"}
                    gradeLabel={gradeOf(c)}
                    colour={c.circuit?.colour}
                    name={c.name.trim()}
                    how={tallyOutcomeLabel(c)}
                    highlighted={washed}
                    action={
                      washed
                        ? { label: t("tally.undo"), onPress: undo }
                        : c.kind !== "send" && !current
                          ? { label: t("tally.resume"), onPress: () => tally.toggleRow(c.key) }
                          : undefined
                    }
                    onPress={() => tally.toggleRow(c.key)}
                  />
                );
              })
            )}
          </View>
        )}
      </ScrollView>
      {dock}
      {editor}
      <GymSheet
        visible={picking}
        gyms={gyms.gyms}
        gymId={draft.gymId}
        onPick={(gymId) => {
          tally.pickGym(gymId);
          setPicking(false);
        }}
        onClose={() => setPicking(false)}
      />
    </SafeAreaView>
  );
}
