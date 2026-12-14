import { router } from "expo-router";
import React from "react";
import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { useProjects } from "@sendtally/features/climbs";
import { t } from "@sendtally/features/i18n";
import { colors, fonts } from "@sendtally/design/tokens";
import { Icon } from "../../components/Icon";
import { StatusBanner } from "../../components/StatusBanner";
import { useApi } from "../../lib/api";
import { pressRow } from "../../lib/press";
import { Button } from "../training/components/Button";
import { Label } from "../training/components/Label";
import { ProjectCard } from "./ProjectCard";

const SENT_SHOWN = 2;

/** The Projects page: open projects with Attempt, the latest sent, and New project. */
export function ProjectsPage(): React.ReactElement {
  const api = useApi();
  const { state, reload } = useProjects(api);
  const [allSent, setAllSent] = React.useState(false);
  const newProject = (): void => router.push("/climb/log");
  if (state.status === "loading") return <View style={{ flex: 1 }} />;
  if (state.status === "error")
    return (
      <View style={{ padding: 18 }}>
        <StatusBanner
          tone="amber"
          text={t("projects.loadFailed")}
          action={{ label: t("hang.retry"), onPress: () => void reload() }}
        />
      </View>
    );
  const { open, sent } = state.data;
  const shownSent = allSent ? sent : sent.slice(0, SENT_SHOWN);
  return (
    <ScrollView
      contentContainerStyle={{ gap: 12, padding: 18, paddingBottom: 40 }}
      refreshControl={<RefreshControl refreshing={false} onRefresh={() => void reload()} />}
    >
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Label color={colors.textSecondary}>{t("common.open")}</Label>
        {open.length + sent.length > 0 && (
          <Pressable
            onPress={newProject}
            accessibilityRole="button"
            style={{ minHeight: 44, flexDirection: "row", alignItems: "center", gap: 6 }}
          >
            <Icon name="plus" size={16} strokeWidth={2.2} color={colors.azureInk} />
            <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.azureInk }}>
              {t("projects.newProject")}
            </Text>
          </Pressable>
        )}
      </View>
      {open.length === 0 && sent.length === 0 ? (
        <View style={{ gap: 20, paddingTop: 16 }}>
          <View style={{ gap: 6, paddingHorizontal: 4 }}>
            <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 18, color: colors.gunmetal }}>
              {t("projects.emptyTitle")}
            </Text>
            <Text
              style={{
                fontFamily: fonts.sans,
                fontSize: 15,
                lineHeight: 21,
                color: colors.textSecondary,
              }}
            >
              {t("projects.emptyBody")}
            </Text>
          </View>
          <Button
            label={t("projects.newProject")}
            onPress={newProject}
            variant="primary"
            height={52}
          />
        </View>
      ) : (
        <>
          {open.length === 0 && (
            <Text
              style={{
                fontFamily: fonts.sans,
                fontSize: 15,
                lineHeight: 21,
                paddingHorizontal: 4,
                color: colors.textSecondary,
              }}
            >
              {t("projects.noOpen")}
            </Text>
          )}
          {open.map((item) => (
            <ProjectCard key={item.climb.id} item={item} />
          ))}
          {sent.length > 0 && (
            <>
              <Label color={colors.textSecondary} style={{ marginTop: 8 }}>
                {t("common.sent")}
              </Label>
              {shownSent.map((item) => (
                <ProjectCard key={item.climb.id} item={item} />
              ))}
              {sent.length > SENT_SHOWN && !allSent && (
                <Pressable
                  onPress={() => setAllSent(true)}
                  accessibilityRole="button"
                  style={pressRow({
                    minHeight: 52,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 8,
                  })}
                >
                  <Text
                    style={{
                      flex: 1,
                      fontFamily: fonts.sansSemiBold,
                      fontSize: 16,
                      color: colors.gunmetal,
                    }}
                  >
                    {t("projects.allSent")}
                  </Text>
                  <Text
                    style={{ fontFamily: fonts.sans, fontSize: 14, color: colors.textSecondary }}
                  >
                    {t("tally.sentCount", { count: sent.length })}
                  </Text>
                  <Icon name="chevron" size={14} strokeWidth={2} color={colors.textSecondary} />
                </Pressable>
              )}
            </>
          )}
        </>
      )}
    </ScrollView>
  );
}
