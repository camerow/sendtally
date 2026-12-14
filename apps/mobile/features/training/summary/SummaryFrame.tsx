import { router } from "expo-router";
import React from "react";
import { Linking, ScrollView, Text, View } from "react-native";
import { useActivityPost, type PostTarget } from "@sendtally/features/activities";
import { t } from "@sendtally/features/i18n";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useIsFocused } from "expo-router/react-navigation";
import { colors, fonts } from "@sendtally/design/tokens";
import { ON_DARK_MUTED } from "@sendtally/features/workouts";
import { goBack } from "../../../lib/goBack";
import { DoneHero } from "../components/DoneHero";
import { useApi } from "../../../lib/api";
import { useStravaConnect } from "../../settings/useStravaConnect";
import { DetailActions } from "../components/DetailActions";
import { deleteRow } from "../components/deleteRow";
import type { Stat } from "@sendtally/features/activities";
import { StravaStatusRow } from "./StravaStatusRow";
import { stravaRow } from "./stravaRow";

export type SummaryFrameProps = {
  title: string;
  /** Date, start and length, over the title. */
  meta: string;
  /** The headline number, "5 × 17.5 kg". */
  headline?: string | null;
  tiles: readonly Stat[];
  target: PostTarget;
  onDelete: () => void;
  children: React.ReactNode;
};

/** What every finished workout shares: Back, History, Edit and the menu, its kicker, title, its tiles and Strava. */
export function SummaryFrame({
  title,
  meta,
  headline,
  tiles,
  target,
  onDelete,
  children,
}: SummaryFrameProps): React.ReactElement {
  const api = useApi();
  const post = useActivityPost(api, target);
  const { run, refresh } = post;
  const connected = React.useCallback(() => {
    void refresh();
    run();
  }, [refresh, run]);
  const strava = useStravaConnect(api, connected);
  const id = target.record.id;
  const focused = useIsFocused();

  const onStrava = (): void => {
    const state = post.state;
    if (state?.kind === "posted") void Linking.openURL(state.url);
    else if (state?.kind === "connect") strava.connect();
    else post.run();
  };
  const remove = deleteRow(
    {
      item: t("summary.deleteWorkout"),
      title: t("workouts.deleteTitle", { name: title }),
      ...(post.state?.kind === "posted" && { body: t("summary.deleteHintStrava") }),
    },
    onDelete
  );

  return (
    <SafeAreaView edges={["bottom"]} style={{ flex: 1, backgroundColor: colors.white }}>
      {focused && <StatusBar style="light" />}
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <DoneHero
          title={t("workouts.doneTitle", { title })}
          meta={meta}
          headline={headline ?? null}
          back={{ label: t("common.back"), onPress: () => goBack() }}
          action={
            <DetailActions
              dark
              {...(target.record.workoutId !== null && {
                onHistory: () =>
                  router.push({
                    pathname: "/workout/history",
                    params: { id: target.record.workoutId, current: id },
                  }),
              })}
              onEdit={() => router.push({ pathname: "/activity/[id]/edit", params: { id } })}
              menu={post.state === null ? [remove] : [stravaRow(post.state, onStrava), remove]}
            />
          }
        >
          <View style={{ flexDirection: "row", gap: 24 }}>
            {tiles.map((s) => (
              <View key={s.label} accessible style={{ gap: 2 }}>
                <Text style={{ fontFamily: fonts.displayHeavy, fontSize: 22, color: colors.white }}>
                  {s.value}
                </Text>
                <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: ON_DARK_MUTED }}>
                  {s.label}
                </Text>
              </View>
            ))}
          </View>
        </DoneHero>
        <View style={{ gap: 20, paddingTop: 18, paddingHorizontal: 18 }}>
          {post.state !== null && <StravaStatusRow state={post.state} />}
          {children}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
