import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { logbookSearch, useClimbs } from "@sendtally/features/climbs";
import { useGyms } from "@sendtally/features/gyms";
import { queries, useQuery } from "@sendtally/features/query";
import { useDisplayScales } from "@sendtally/features/settings";
import { t } from "@sendtally/features/i18n";
import { colors, fonts } from "@sendtally/design/tokens";
import { Icon } from "../../components/Icon";
import { KeyboardAvoider } from "../../components/KeyboardAvoider";
import { TextInput } from "../../components/TextInput";
import { goBack } from "../../lib/goBack";
import { pressRow } from "../../lib/press";
import { useApi } from "../../lib/api";
import { ClimbMark } from "../climbs/ClimbMark";
import { GradeTag } from "../climbs/GradeTag";
import { Label } from "../training/components/Label";
import { MatchText } from "./MatchText";

const row = {
  minHeight: 56,
  flexDirection: "row",
  alignItems: "center",
  gap: 12,
  paddingVertical: 8,
  borderTopWidth: 1,
  borderTopColor: colors.lineOnLight,
} as const;

const name = { fontFamily: fonts.sans, fontSize: 15.5, color: colors.gunmetal } as const;
const line = { fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary } as const;

/** The logbook searched over what the phone already has: climbs, then sessions by name or note. */
export function LogbookSearch(): React.ReactElement {
  const api = useApi();
  const scales = useDisplayScales();
  const climbs = useClimbs(api).state;
  const entries = useQuery(queries.entries(api)).state;
  const gyms = useGyms(api);
  const [query, setQuery] = React.useState("");
  const data = climbs.status === "ready" ? climbs.data : null;
  const vm = React.useMemo(() => {
    if (data === null) return null;
    const places = new Map([
      ...data.climbs.flatMap((c) => (c.area === null ? [] : [[c.area.id, c.area.name] as const])),
      ...gyms.gyms.map((g) => [g.id, g.name] as const),
    ]);
    return logbookSearch(
      query,
      data.climbs,
      data.sessions,
      entries.status === "ready" ? entries.data : [],
      places,
      scales
    );
  }, [data, entries, gyms.gyms, query, scales]);
  const searched = query.trim() !== "";
  const none = vm !== null && searched && vm.climbs.length === 0 && vm.sessions.length === 0;
  return (
    <SafeAreaView edges={["top", "bottom"]} style={{ flex: 1, backgroundColor: colors.gunmetal }}>
      <StatusBar style="light" />
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          paddingHorizontal: 18,
          paddingTop: 8,
          paddingBottom: 14,
        }}
      >
        <View
          style={{
            flex: 1,
            height: 44,
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            paddingHorizontal: 12,
            borderRadius: 12,
            backgroundColor: colors.white,
          }}
        >
          <Icon name="search" size={16} strokeWidth={2} color={colors.textSecondary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            autoFocus
            autoCorrect={false}
            returnKeyType="search"
            placeholder={t("sessions.searchLogbook")}
            placeholderTextColor={colors.textMuted}
            accessibilityLabel={t("sessions.searchLogbook")}
            style={{
              flex: 1,
              padding: 0,
              fontFamily: fonts.sans,
              fontSize: 16,
              color: colors.gunmetal,
            }}
          />
        </View>
        <Pressable
          onPress={() => goBack()}
          accessibilityRole="button"
          style={{ minHeight: 44, justifyContent: "center" }}
        >
          <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.white }}>
            {t("common.cancel")}
          </Text>
        </Pressable>
      </View>
      <KeyboardAvoider>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          style={{ flex: 1, backgroundColor: colors.white }}
          contentContainerStyle={{ gap: 18, padding: 18 }}
        >
          {none && (
            <View style={{ gap: 6, paddingTop: 24, paddingHorizontal: 4 }}>
              <Text
                style={{ fontFamily: fonts.sansSemiBold, fontSize: 18, color: colors.gunmetal }}
              >
                {t("sessions.noResultsTitle", { query: query.trim() })}
              </Text>
              <Text
                style={{
                  fontFamily: fonts.sans,
                  fontSize: 15,
                  lineHeight: 21,
                  color: colors.textSecondary,
                }}
              >
                {t("sessions.noResultsBody")}
              </Text>
            </View>
          )}
          {vm !== null && vm.climbs.length > 0 && (
            <View>
              <Label color={colors.textSecondary}>{t("common.climbs")}</Label>
              {vm.climbs.map((c) => (
                <Pressable
                  key={c.id}
                  onPress={() => router.push({ pathname: "/climb/[id]", params: { id: c.id } })}
                  accessibilityRole="button"
                  style={pressRow(row)}
                >
                  <ClimbMark kind={c.sent ? "sent" : "tried"} />
                  <GradeTag label={c.gradeLabel} tone={c.project ? "gold" : "dark"} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <MatchText runs={c.name} style={name} numberOfLines={1} />
                    <Text style={line} numberOfLines={2}>
                      {c.line}
                    </Text>
                  </View>
                  <Icon name="chevron" size={14} strokeWidth={2} color={colors.textSecondary} />
                </Pressable>
              ))}
            </View>
          )}
          {vm !== null && vm.sessions.length > 0 && (
            <View>
              <Label color={colors.textSecondary}>{t("common.sessions")}</Label>
              {vm.sessions.map((s) => (
                <Pressable
                  key={s.fingerprint}
                  onPress={() =>
                    router.push({
                      pathname: "/session/[fingerprint]",
                      params: { fingerprint: s.fingerprint },
                    })
                  }
                  accessibilityRole="button"
                  style={pressRow(row)}
                >
                  <Icon name="sessions" size={18} strokeWidth={1.7} color={colors.textSecondary} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <MatchText runs={s.name} style={name} numberOfLines={1} />
                    <Text style={line} numberOfLines={2}>
                      {s.line}
                      {s.note !== null && (
                        <>
                          {` · ${t("sessions.notePrefix")} `}
                          {s.note.map((run, i) => (
                            <Text
                              key={i}
                              style={[
                                { fontStyle: "italic" },
                                run.match && { fontFamily: fonts.sansSemiBold },
                              ]}
                            >
                              {run.text}
                            </Text>
                          ))}
                        </>
                      )}
                    </Text>
                  </View>
                  <Icon name="chevron" size={14} strokeWidth={2} color={colors.textSecondary} />
                </Pressable>
              ))}
            </View>
          )}
        </ScrollView>
      </KeyboardAvoider>
    </SafeAreaView>
  );
}
