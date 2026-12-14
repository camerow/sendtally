import { router } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import type { WorkoutDoneVM, WorkoutGroupVM } from "@sendtally/features/statistics";
import { ExpandableRow } from "../../../components/ExpandableRow";
import { LogRow } from "../../../components/LogRow";
import { sessionDay } from "@sendtally/features/sessions";
import { Icon } from "../../../components/Icon";
import { press } from "../../../lib/press";
import { CategoryRow } from "../components/CategoryRow";
import { Label } from "../components/Label";
import { KIND_LOOK } from "@sendtally/features/training";
import { type } from "../type";

export type WorkoutsDoneProps = {
  groups: WorkoutGroupVM[];
  /** The training mix row narrowing the list, by name. */
  picked: string | null;
  onClear: () => void;
};

const openSession = (id: string): void =>
  router.push({ pathname: "/activity/[id]", params: { id } });

function Sessions({ row }: { row: WorkoutDoneVM }): React.ReactElement {
  return (
    <>
      {row.sessions.map((s) => {
        const { weekday, day } = sessionDay({ start_at: `${s.date}T00:00:00Z` });
        return (
          <LogRow
            key={s.id}
            weekday={weekday}
            day={day}
            title={row.name}
            sub={s.detail ?? undefined}
            rpe={s.rpeValue}
            inset
            onPress={() => openSession(s.id)}
            accessibilityLabel={[s.dateLabel, row.name, s.detail, s.rpe].filter(Boolean).join(", ")}
          />
        );
      })}
      <Pressable
        onPress={() =>
          router.navigate({
            pathname: "/(tabs)/sessions",
            params: { workout: row.key },
          })
        }
        accessibilityRole="link"
        hitSlop={8}
        style={press({
          alignSelf: "flex-start",
          flexDirection: "row",
          alignItems: "center",
          gap: 2,
          paddingVertical: 10,
        })}
      >
        <Label small color={colors.textSecondary}>
          {t("statistics.allInLog", { n: row.total })}
        </Label>
        <Icon name="chevron" color={colors.textSecondary} size={12} />
      </Pressable>
    </>
  );
}

/** Every workout done in range, grouped like the training mix, the most done first; one opens in place to its last sessions. */
export function WorkoutsDone({
  groups,
  picked,
  onClear,
}: WorkoutsDoneProps): React.ReactElement | null {
  const [open, setOpen] = React.useState<string | null>(null);
  if (groups.length === 0 && picked === null) return null;
  return (
    <View>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          paddingTop: 2,
        }}
      >
        <Label color={colors.gunmetal}>
          {picked === null
            ? t("statistics.workoutsMostDone")
            : t("statistics.workoutsOf", { name: picked })}
        </Label>
        {picked !== null && (
          <Pressable onPress={onClear} accessibilityRole="button" hitSlop={12} style={press({})}>
            <Label small color={colors.textSecondary}>
              {t("common.clear")}
            </Label>
          </Pressable>
        )}
      </View>
      {groups.length === 0 && (
        <Text style={[type.body, { paddingTop: 10, fontSize: 14, color: colors.textSecondary }]}>
          {t("statistics.noWorkoutsPicked", { name: picked ?? "" })}
        </Text>
      )}
      {groups.map((g) => (
        <View key={g.key}>
          <Label
            small
            color={g.kind === null ? colors.textSecondary : KIND_LOOK[g.kind].ink}
            style={{ paddingTop: 10, paddingBottom: 4 }}
          >
            {g.label}
          </Label>
          {g.rows.map((r) => {
            const id = `${g.key}:${r.key}`;
            const expanded = open === id;
            return (
              <ExpandableRow
                key={r.key}
                expanded={expanded}
                onToggle={() => setOpen(expanded ? null : id)}
                accessibilityLabel={`${r.name}, ${r.meta}`}
                indent={48}
                body={<Sessions row={r} />}
              >
                <View style={{ flex: 1 }}>
                  <CategoryRow
                    kind={r.kind}
                    name={r.name}
                    meta={r.meta}
                    showKind={g.kind === null}
                  />
                </View>
              </ExpandableRow>
            );
          })}
        </View>
      ))}
    </View>
  );
}
