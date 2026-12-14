import { router, type Href } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { gymOfDraft, useGyms } from "@sendtally/features/gyms";
import { t } from "@sendtally/features/i18n";
import { tallyElapsedSeconds, tallySummary, useLiveSession } from "@sendtally/features/log-session";
import { colors, fonts } from "@sendtally/design/tokens";
import { Icon } from "../../components/Icon";
import { useApi } from "../../lib/api";
import { liveSessionStorage } from "../../lib/liveSessionStorage";
import { press } from "../../lib/press";
import { LiveClock } from "../../components/LiveClock";
import { liveRunHref, useLiveRun } from "./liveRun";
import { liveRunEndedAt, liveRunWhere, stripVM } from "@sendtally/features/workouts";
import { useHold } from "../training/hold/useHold";
import { useRest } from "../training/rest/useRest";

type Live = {
  name: string;
  /** Where it is; an exercise's name shortens first so "Set 2 of 3" stays whole. */
  summary: { name: string | null; where: string };
  elapsed: (now: Date) => number;
  open: Href;
  stop: Href;
};

/**
 * The climbing session or workout running, folded down on top of the tab bar: tap to open it,
 * stop to end it. A rest or a timed set running in the minimised player takes the second line,
 * its clock draining along the bar's foot.
 */
export function LiveBar(): React.ReactElement | null {
  const session = useLiveSession(liveSessionStorage);
  const run = useLiveRun();
  const { rest, left } = useRest();
  const { hold, now } = useHold();
  const timed = run === null ? null : stripVM(rest, left, hold, now);
  const gyms = useGyms(useApi());
  const draft = session.stored?.draft;
  const live: Live | null =
    draft !== undefined
      ? {
          name: gymOfDraft(gyms.gyms, draft.gymId)?.name ?? t("gyms.noGym"),
          summary: { name: null, where: tallySummary(draft) },
          elapsed: (now) => tallyElapsedSeconds(draft, now),
          open: "/session/live",
          stop: { pathname: "/session/live", params: { finish: "1" } },
        }
      : run !== null
        ? {
            name: run.title,
            summary: liveRunWhere(run),
            elapsed: (now) =>
              Math.max(
                0,
                Math.floor(((liveRunEndedAt(run) ?? now.getTime()) - run.startedAt) / 1000)
              ),
            open: liveRunHref(run),
            stop: liveRunHref(run, true),
          }
        : null;
  if (live === null) return null;
  const { name: at, where } = live.summary;
  const summaryText = at === null ? where : `${at} · ${where}`;
  const summaryStyle = { fontFamily: fonts.mono, fontSize: 12, color: colors.textOnDarkSecondary };
  return (
    <View
      style={{
        height: 56,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.gunmetal,
      }}
    >
      <Pressable
        onPress={() => router.push(live.open)}
        accessibilityRole="button"
        accessibilityLabel={`${live.name}, ${
          timed !== null && draft === undefined && timed.label !== null ? timed.label : summaryText
        }`}
        style={press({
          flex: 1,
          height: 56,
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          paddingLeft: 18,
        })}
      >
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.gold }} />
        <View style={{ flex: 1 }}>
          <Text
            numberOfLines={1}
            style={{ fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.white }}
          >
            {live.name}
          </Text>
          {timed === null || draft !== undefined ? (
            <View style={{ flexDirection: "row" }}>
              {at !== null && (
                <Text numberOfLines={1} style={[summaryStyle, { flexShrink: 1 }]}>
                  {at}
                </Text>
              )}
              <Text numberOfLines={1} style={[summaryStyle, { flexShrink: at === null ? 1 : 0 }]}>
                {at === null ? where : ` · ${where}`}
              </Text>
            </View>
          ) : (
            <View style={{ flexDirection: "row", gap: 6 }}>
              <Text
                style={[
                  summaryStyle,
                  {
                    fontFamily: fonts.monoSemiBold,
                    color: timed.kind === "rest" ? colors.gold : colors.white,
                  },
                ]}
              >
                {timed.text}
              </Text>
              {timed.then !== null && (
                <Text numberOfLines={1} style={[summaryStyle, { flexShrink: 1 }]}>
                  {timed.then}
                </Text>
              )}
            </View>
          )}
        </View>
        <LiveClock
          elapsed={live.elapsed}
          style={{ fontFamily: fonts.mono, fontSize: 15, color: colors.white }}
        />
      </Pressable>
      <Pressable
        onPress={() => router.push(live.stop)}
        accessibilityRole="button"
        accessibilityLabel={draft !== undefined ? t("tally.finishSession") : t("hang.end")}
        style={press({
          width: 44,
          height: 44,
          marginHorizontal: 6,
          alignItems: "center",
          justifyContent: "center",
        })}
      >
        <Icon name="stop" color={colors.gold} size={22} strokeWidth={2.2} />
      </Pressable>
      {timed !== null && draft === undefined && (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            height: 2,
            width: `${timed.share * 100}%`,
            backgroundColor: timed.kind === "rest" ? colors.gold : colors.fern,
          }}
        />
      )}
    </View>
  );
}
