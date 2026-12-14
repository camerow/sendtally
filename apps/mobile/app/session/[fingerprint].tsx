import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import { Linking, Text, View } from "react-native";
import type { JournalEntry } from "@sendtally/api-client";
import { climbOutcomeLabel, useSessionDetail } from "@sendtally/features/session-detail";
import { t } from "@sendtally/features/i18n";
import { colors, fonts } from "@sendtally/design/tokens";
import { HeroFrame } from "../../components/HeroFrame";
import { ClimbLine } from "../../features/climbs/ClimbLine";
import { ClimbPill } from "../../features/climbs/ClimbPill";
import { SessionHero } from "../../features/sessions/SessionHero";
import { SessionStravaRow } from "../../features/sessions/SessionStravaRow";
import { DetailMenu } from "../../features/training/components/DetailMenu";
import { AddNoteSheet } from "../../components/AddNoteSheet";
import { EnduranceLaps } from "../../features/sessions/EnduranceLaps";
import { SessionJournal } from "../../features/journal/SessionJournal";
import { useStravaConnect } from "../../features/settings/useStravaConnect";
import { deleteRow } from "../../features/training/components/deleteRow";
import { Label } from "../../features/training/components/Label";
import { LoadState } from "../../features/training/data/LoadState";
import { stravaRow } from "../../features/training/summary/stravaRow";
import { useApi } from "../../lib/api";
import { useSessions } from "../../lib/useSessions";

export default function SessionDetailScreen(): React.ReactElement {
  const { fingerprint } = useLocalSearchParams<{ fingerprint: string }>();
  const api = useApi();
  const sessions = useSessions();
  const feature = useSessionDetail(api, fingerprint ?? "");
  const [noting, setNoting] = React.useState<
    { id: string; day: string; note: string; entry: JournalEntry } | "new" | null
  >(null);
  const { state } = feature;
  const { run, refresh } = feature.post;
  const connected = React.useCallback(() => {
    void refresh();
    run();
  }, [refresh, run]);
  const connect = useStravaConnect(api, connected);

  if (state.status !== "ready")
    return (
      <LoadState
        state={state}
        onRetry={() => void feature.reload()}
        title={t("sessionDetail.loadFailed")}
        framed
      />
    );
  const { vm, strava } = state.data;
  const remove = deleteRow(
    {
      item: t("sessions.deleteSession"),
      title: t("sessions.deleteTitle"),
      body: strava?.kind === "posted" ? t("summary.deleteHintStrava") : t("sessions.deleteBody"),
    },
    () => sessions.remove(fingerprint ?? "")
  );
  const editRow = {
    icon: "pencil" as const,
    title: t("logSession.editTitle"),
    onPress: () => router.push(`/session/${encodeURIComponent(fingerprint ?? "")}/edit`),
  };
  const onStrava = (): void => {
    if (strava?.kind === "posted") void Linking.openURL(strava.url);
    else if (strava?.kind === "connect") connect.connect();
    else run();
  };

  const newestFirst = [...state.data.climbs].sort((a, b) => b.n - a.n);
  const opener = (name: string): (() => void) | undefined => {
    const id = state.data.rows.find(
      (r) => r.id !== null && r.name.toLowerCase() === name.toLowerCase()
    )?.id;
    return id == null ? undefined : () => router.push({ pathname: "/climb/[id]", params: { id } });
  };
  const meta = vm.boardLabel === null && vm.place !== "" ? `${vm.when} · ${vm.place}` : vm.when;

  return (
    <HeroFrame
      backLabel={t("journal.log")}
      action={
        <DetailMenu
          rows={[
            ...(vm.editable ? [editRow] : []),
            ...(strava === null ? [] : [stravaRow(strava, onStrava)]),
            remove,
          ]}
          button={{ label: t("summary.more"), color: colors.white, iconSize: 22 }}
        />
      }
      hero={
        <SessionHero
          meta={meta}
          name={vm.name}
          rpe={vm.rpe}
          topSend={vm.topSend}
          boardLabel={vm.boardLabel}
        />
      }
    >
      <View>
        <Label color={colors.textSecondary}>{t("sessionDetail.climbsNewest")}</Label>
        {newestFirst.map((climb, i) => (
          <ClimbLine
            key={climb.n}
            first={i === 0}
            mark={climb.result === "project" ? "tried" : "sent"}
            gradeLabel={climb.gradeLabel}
            colour={climb.colour}
            name={climb.named ? climb.name : ""}
            pill={
              climb.pill === "project" ? (
                <ClimbPill kind="project" label={t("common.project")} />
              ) : undefined
            }
            how={climb.endurance === undefined ? climbOutcomeLabel(climb) : ""}
            onPress={climb.named ? opener(climb.name) : undefined}
          >
            {climb.endurance === undefined ? undefined : (
              <EnduranceLaps endurance={climb.endurance} />
            )}
          </ClimbLine>
        ))}
      </View>
      {vm.boardLabel !== null && (
        <Text
          style={{
            fontFamily: fonts.sans,
            fontSize: 14,
            lineHeight: 20,
            color: colors.textSecondary,
          }}
        >
          {t("sessionDetail.legacyNote")}
        </Text>
      )}
      <SessionJournal
        entries={state.data.entries}
        onAdd={() => setNoting("new")}
        onOpen={(entry) =>
          setNoting({ id: entry.id, day: entry.occurred_at, note: entry.body, entry })
        }
      />
      <AddNoteSheet
        note={noting}
        day={vm.startDay}
        onSave={(day, body) =>
          void feature.saveNote(
            day,
            body,
            noting === "new" || noting === null ? undefined : noting.entry
          )
        }
        onDelete={(id) => void feature.deleteNote(id)}
        onClose={() => setNoting(null)}
      />
      {strava !== null && <SessionStravaRow state={strava} onPress={onStrava} />}
    </HeroFrame>
  );
}
