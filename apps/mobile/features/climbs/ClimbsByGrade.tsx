import React from "react";
import { Text, View } from "react-native";
import { router } from "expo-router";
import type { GradeClimbTarget, GradeClimbsVM } from "@sendtally/features/climbs";
import { t } from "@sendtally/features/i18n";
import { colors, fonts } from "@sendtally/design/tokens";
import { ExpandableRow } from "../../components/ExpandableRow";
import { ClimbLogRow } from "./ClimbLogRow";
import { SentBar } from "./SentBar";
import { sectionLabel } from "./sectionLabel";

const opener = (target: GradeClimbTarget | null): (() => void) | null => {
  if (target === null) return null;
  const { kind, id } = target;
  if (kind === "climb") return () => router.push({ pathname: "/climb/[id]", params: { id } });
  if (kind === "activity") return () => router.push({ pathname: "/activity/[id]", params: { id } });
  return () => router.push({ pathname: "/session/[fingerprint]", params: { fingerprint: id } });
};

function Key({ color, label }: { color: string; label: string }): React.ReactElement {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
      <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} />
      <Text style={{ fontFamily: fonts.sans, fontSize: 12.5, color: colors.textSecondary }}>
        {label}
      </Text>
    </View>
  );
}

/** Every grade tried as a bar of what was sent of what was tried; one grade at a time opens in place to list its climbs. */
export function ClimbsByGrade({
  grades,
  total,
}: {
  grades: readonly GradeClimbsVM[];
  /** Every climb under the grades. */
  total: number;
}): React.ReactElement {
  const [open, setOpen] = React.useState<string | null>(null);
  const most = Math.max(1, ...grades.map((g) => g.tried));
  return (
    <View>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          paddingBottom: 6,
        }}
      >
        <Text accessibilityRole="header" style={[sectionLabel, { flex: 1 }]}>
          {t("climbs.climbsByGrade")}
        </Text>
        <Key color={colors.fern} label={t("common.sent")} />
        <Key color={colors.dataBarEmpty} label={t("climbs.attempted")} />
      </View>
      {grades.map((g) => {
        const expanded = g.key === open;
        return (
          <ExpandableRow
            key={g.key}
            expanded={expanded}
            onToggle={() => setOpen(expanded ? null : g.key)}
            accessibilityLabel={`${g.gradeLabel}, ${g.split}`}
            indent={44}
            body={g.climbs.map((c) => (
              <ClimbLogRow key={c.key} row={c.row} showGrade={false} onPress={opener(c.target)} />
            ))}
          >
            <SentBar
              gradeLabel={g.gradeLabel}
              sent={g.sent}
              tried={g.tried}
              most={most}
              spoken={false}
            />
          </ExpandableRow>
        );
      })}
      <Text
        accessibilityRole="header"
        style={[sectionLabel, { paddingTop: 22, paddingBottom: 4, color: colors.textSecondary }]}
      >
        {t("common.climbCount", { count: total })}
      </Text>
      {grades.flatMap((g) =>
        g.climbs.map((c) => (
          <ClimbLogRow key={`all:${c.key}`} row={c.row} onPress={opener(c.target)} />
        ))
      )}
    </View>
  );
}
