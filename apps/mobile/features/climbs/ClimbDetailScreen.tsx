import { router } from "expo-router";
import React from "react";
import { Text, View } from "react-native";
import { randomUUID } from "expo-crypto";
import {
  projectBars,
  summaryGradeLabel,
  useClimb,
  useClimbs,
  type ProjectNoteVM,
} from "@sendtally/features/climbs";
import { useDisplayScales } from "@sendtally/features/settings";
import { t } from "@sendtally/features/i18n";
import { colors, fonts } from "@sendtally/design/tokens";
import { HeroFrame } from "../../components/HeroFrame";
import { NoteRow } from "../../components/NoteRow";
import { SectionHeading } from "../../components/SectionHeading";
import { useApi } from "../../lib/api";
import { Button } from "../training/components/Button";
import { DetailMenu } from "../training/components/DetailMenu";
import { deleteRow } from "../training/components/deleteRow";
import { Label } from "../training/components/Label";
import { LoadState } from "../training/data/LoadState";
import { AddNoteSheet } from "../../components/AddNoteSheet";
import { attemptProject } from "../live-session/attemptProject";
import { GradeTag } from "./GradeTag";
import { ProjectChain } from "./ProjectChain";

/** One climb: its grade and place, attempts per session as a chain, Attempt today, and its beta notes. */
export function ClimbDetailScreen({ id }: { id: string }): React.ReactElement {
  const api = useApi();
  const scales = useDisplayScales();
  const { state, saveNote, deleteNote, remove, reload } = useClimb(api, id, randomUUID);
  const all = useClimbs(api).state;
  const [noting, setNoting] = React.useState<ProjectNoteVM | "new" | null>(null);

  if (state.status !== "ready")
    return <LoadState state={state} onRetry={() => void reload()} framed />;

  const { climb, vm } = state.data;
  const bars = all.status === "ready" ? projectBars(climb, all.data.sessions) : [];
  const open = climb.sent_at === null;

  return (
    <HeroFrame
      backLabel={vm.project ? t("common.projects") : undefined}
      action={
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <Button
            label={t("common.history")}
            onPress={() =>
              router.push({ pathname: "/climb/[id]/history", params: { id: climb.id } })
            }
            variant="outlineDark"
            height={40}
          />
          <DetailMenu
            rows={[
              {
                icon: "pencil",
                title: t("climbs.editClimb"),
                onPress: () =>
                  router.push({ pathname: "/climb/log", params: { climbId: climb.id, edit: "1" } }),
              },
              deleteRow(
                {
                  item: t("climbs.deleteClimb"),
                  title: t("climbs.deleteClimb"),
                  body: t("climbs.deleteConfirm", { name: vm.name }),
                },
                remove
              ),
            ]}
            button={{ label: t("summary.more"), color: colors.white, iconSize: 22 }}
          />
        </View>
      }
      hero={
        <View style={{ gap: 14 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <GradeTag label={summaryGradeLabel(climb, scales)} tone={open ? "gold" : "soft"} />
            {climb.area !== null && (
              <Text
                style={{
                  fontFamily: fonts.mono,
                  fontSize: 12,
                  letterSpacing: 0.6,
                  textTransform: "uppercase",
                  color: colors.textOnDarkSecondary,
                }}
              >
                {climb.area.name}
              </Text>
            )}
          </View>
          <Text
            accessibilityRole="header"
            style={{
              fontFamily: fonts.display,
              fontSize: 40,
              letterSpacing: -1,
              color: colors.white,
            }}
          >
            {vm.name}
          </Text>
          {bars.length > 0 && (
            <View style={{ gap: 10 }}>
              <Label color={colors.textOnDarkSecondary}>{t("projects.attemptsPerSession")}</Label>
              <ProjectChain bars={bars} size="large" onDark next={open} />
            </View>
          )}
          {open && (
            <Button
              label={t("projects.attemptToday")}
              onPress={() => attemptProject(climb.id)}
              variant="primary"
              height={54}
            />
          )}
        </View>
      }
    >
      <View style={{ gap: 2 }}>
        <SectionHeading
          title={t("projects.betaNotes")}
          add={{ label: t("climbs.addNote"), onPress: () => setNoting("new") }}
        />
        {vm.notes.map((n) => (
          <NoteRow key={n.id} date={n.dateLabel} body={n.note} onPress={() => setNoting(n)} />
        ))}
      </View>
      <AddNoteSheet
        note={noting}
        onSave={(day, note) =>
          saveNote({
            ...(noting !== "new" && noting !== null && { id: noting.id, source: noting.source }),
            day,
            note,
          })
        }
        onDelete={() => noting !== "new" && noting !== null && deleteNote(noting)}
        onClose={() => setNoting(null)}
      />
    </HeroFrame>
  );
}
