import { router } from "expo-router";
import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import type { SessionRow as SessionRowData } from "@sendtally/api-client";
import { addDays, todayIn, weekStart, type CalendarDate } from "@sendtally/core/hang";
import { colors, fonts } from "@sendtally/design/tokens";
import { useGyms } from "@sendtally/features/gyms";
import { dayTitle } from "@sendtally/features/hang";
import { formatDate, formatNumber, t } from "@sendtally/features/i18n";
import { queries, useQuery } from "@sendtally/features/query";
import { isClimbHolder, isUnscored, sessionTitle } from "@sendtally/features/sessions";
import { climbDate } from "@sendtally/features/training";
import { HeroBand } from "../../components/HeroBand";
import { Icon } from "../../components/Icon";
import { LogHead } from "../../components/LogHead";
import { StatusBanner } from "../../components/StatusBanner";
import { WeekStrip } from "../../components/WeekStrip";
import type { StripDay } from "../../components/types";
import { useApi } from "../../lib/api";
import { press } from "../../lib/press";
import { maybeAskForReview } from "../../lib/review";
import { ClimbingEmpty } from "../climbs/ClimbingEmpty";
import { startLiveSession } from "../live-session/startLiveSession";
import { Button } from "../training/components/Button";
import { Label } from "../training/components/Label";
import { LatestCard } from "./LatestCard";
import { SessionRow } from "./SessionRow";

const EARLIER = 5;

const monthName = (key: string): string =>
  formatDate(new Date(`${key}-15T12:00:00Z`), { month: "long", timeZone: "UTC" });

const openSession = (s: SessionRowData): void =>
  router.push({ pathname: "/session/[fingerprint]", params: { fingerprint: s.fingerprint } });

/** This week's climbing as a strip: each day's hardest RPE, today ringed. */
function climbingWeek(sessions: readonly SessionRowData[], today: CalendarDate): StripDay[] {
  const monday = weekStart(today);
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(monday, i);
    const that = sessions.filter((s) => climbDate(s) === date);
    const rated = that.filter((s) => !isUnscored(s)).map((s) => s.rpe);
    return {
      date,
      today: date === today,
      disc:
        that.length === 0
          ? { kind: "rest" as const }
          : { kind: "done" as const, rpe: rated.length === 0 ? null : Math.max(...rated) },
      label: dayTitle(date),
    };
  });
}

/**
 * The Climbing tab's Log: this week and the way to start or log a session in the hero, then
 * the latest session and the rest of its month, with the way to every session.
 */
export function LogHome(): React.ReactElement {
  const api = useApi();
  const query = useQuery(queries.sessions(api));
  const gyms = useGyms(api);
  const [today] = React.useState(() => todayIn());
  const sessions = React.useMemo(
    () =>
      query.state.status === "ready"
        ? query.state.data.sessions
            .filter((s) => !isClimbHolder(s))
            .sort((a, b) => b.start_at.localeCompare(a.start_at))
        : null,
    [query.state]
  );
  const count = sessions?.length;
  React.useEffect(() => {
    if (count !== undefined) void maybeAskForReview(count);
  }, [count]);
  const failed = query.state.status === "error" || query.refreshFailed;
  const [latest, ...rest] = sessions ?? [];
  const month = rest[0]?.start_at.slice(0, 7);
  const earlier = rest.filter((s) => s.start_at.slice(0, 7) === month).slice(0, EARLIER);

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
      <HeroBand>
        <Label color={colors.textOnDarkSecondary} style={{ marginTop: 14, marginBottom: 6 }}>
          {t("climbs.thisWeek")}
        </Label>
        <WeekStrip days={climbingWeek(sessions ?? [], today)} onDark />
        {gyms.ready && gyms.gyms.length === 0 && (
          <Pressable
            onPress={() => router.push({ pathname: "/gym/[id]", params: { id: "new" } })}
            accessibilityRole="button"
            style={press({
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              minHeight: 44,
              marginTop: 10,
            })}
          >
            <Icon name="pin" size={16} strokeWidth={2} color={colors.white} />
            <Text
              style={{ flex: 1, fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.white }}
            >
              {t("sessions.addWhereYouClimb")}
            </Text>
            <Text
              style={{ fontFamily: fonts.sans, fontSize: 15, color: colors.textOnDarkSecondary }}
            >
              {t("gyms.addGym")}
            </Text>
          </Pressable>
        )}
        <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
          <Button
            label={t("sessions.startSession")}
            onPress={() => startLiveSession()}
            variant="primary"
            height={52}
            icon="play"
            style={{ flex: 1 }}
          />
          <Button
            label={t("sessions.logPast")}
            onPress={() => router.push("/session/new")}
            variant="outlineDark"
            height={52}
          />
        </View>
      </HeroBand>
      {failed && (
        <View style={{ paddingHorizontal: 18, paddingTop: 16 }}>
          <StatusBanner
            tone="amber"
            text={t("sessions.couldntLoad")}
            action={{ label: t("common.retry"), onPress: () => void query.reload() }}
          />
        </View>
      )}
      {sessions !== null && latest === undefined && <ClimbingEmpty />}
      {latest !== undefined && (
        <>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: 18,
              paddingTop: 16,
              minHeight: 44,
            }}
          >
            <Label color={colors.textSecondary} style={{ flex: 1 }}>
              {t("sessions.latest")}
            </Label>
            <Pressable
              onPress={() => router.push("/session/all")}
              accessibilityRole="button"
              style={press({ flexDirection: "row", alignItems: "center", gap: 4, minHeight: 44 })}
            >
              <Text
                style={{ fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.azureInk }}
              >
                {t("sessions.allCount", { n: formatNumber(sessions?.length ?? 0) })}
              </Text>
              <Icon name="chevron" size={13} strokeWidth={2.2} color={colors.azureInk} />
            </Pressable>
          </View>
          <View style={{ paddingHorizontal: 18 }}>
            <LatestCard session={latest} today={today} onPress={() => openSession(latest)} />
          </View>
          {earlier.length > 0 && month !== undefined && (
            <View style={{ marginTop: 18 }}>
              <LogHead
                title={t("sessions.earlierIn", { month: monthName(month) })}
                value={t("sessionDetail.statTop")}
                label
              />
              {earlier.map((s) => (
                <SessionRow
                  key={s.fingerprint}
                  session={s}
                  title={sessionTitle(s)}
                  onPress={() => openSession(s)}
                />
              ))}
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}
