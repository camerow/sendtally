import { router } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { todayIn, weekday, type CalendarDate } from "@sendtally/core/hang";
import { colors } from "@sendtally/design/tokens";
import { shortDate, weekdayLong } from "@sendtally/features/hang";
import { formatNumber, t } from "@sendtally/features/i18n";
import { useDisplayScales } from "@sendtally/features/settings";
import {
  loggedRowText,
  loggedKey,
  occurrenceLine,
  plannedItems,
  type Occurrence,
} from "@sendtally/features/training";
import { liveRunWhere, type LiveRun } from "@sendtally/features/workouts";
import { HeroBand } from "../../../components/HeroBand";
import { Icon } from "../../../components/Icon";
import { LiveClock } from "../../../components/LiveClock";
import { press } from "../../../lib/press";
import { liveRunHref } from "../../live-session/liveRun";
import { Button } from "../components/Button";
import { Label } from "../components/Label";
import { Title } from "../components/Title";
import { useHangData } from "../data/HangDataContext";
import { StartButton } from "../library-detail/StartButton";
import { useLibrary } from "../library/useLibrary";
import { openMembershipPage, useLocks } from "../locks";
import { type } from "../type";
import { HeroRow } from "./HeroRow";
import { openLogged } from "./openLogged";
import { openOccurrence } from "./openOccurrence";
import type { DoneToday, Hero } from "./types";

export type WeekHeroProps = {
  today: CalendarDate;
  hero: Hero;
  run: LiveRun | null;
  /** The ··· beside Start, or beside Done for today. */
  onMore: () => void;
  onStartAWorkout: () => void;
};

const TITLE = 46;

function MoreButton({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}): React.ReactElement {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={press({
        width: 52,
        height: 52,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: colors.lineOnDark,
        alignItems: "center",
        justifyContent: "center",
      })}
    >
      <Icon name="more" size={20} strokeWidth={2.2} color={colors.white} />
    </Pressable>
  );
}

/** The Week tab's lead: what today holds and the one press that starts it. */
export function WeekHero({
  today,
  hero,
  run,
  onMore,
  onStartAWorkout,
}: WeekHeroProps): React.ReactElement {
  const { model } = useHangData();
  const scales = useDisplayScales();
  const library = useLibrary().state;
  const locks = useLocks();
  const workout = (id: string) =>
    library.status === "ready" ? library.data.workout(id) : undefined;
  const kicker = (
    <Label color={colors.textOnDarkSecondary} style={{ marginTop: 18 }}>
      {`${t("training.today")} · ${shortDate(today)}`}
    </Label>
  );
  const doneRows = (done: readonly DoneToday[]): React.ReactElement[] =>
    done.map(({ occurrence, item }) => {
      const text = loggedRowText(item, model, scales);
      return (
        <HeroRow
          key={loggedKey(item)}
          name={occurrence?.workout?.name ?? text.name}
          meta={occurrence === null ? text.meta : occurrenceLine(occurrence)}
          done
          onPress={() => openLogged(item)}
        />
      );
    });
  const runRows = (runs: readonly Occurrence[]): React.ReactElement[] =>
    runs.map((o) => {
      const w = workout(o.membership.workoutId);
      const locked = w !== undefined && locks.day(o.membership, w);
      return (
        <HeroRow
          key={o.membership.id}
          name={o.workout?.name ?? ""}
          meta={occurrenceLine(o)}
          locked={locked}
          onPress={() => (locked ? openMembershipPage("plan_day") : openOccurrence(o))}
        />
      );
    });

  if (run !== null) {
    const { name, where } = liveRunWhere(run);
    const stale = todayIn(new Date(run.startedAt)) !== today;
    const target = run.workoutId === null ? undefined : workout(run.workoutId)?.targetRpe;
    return (
      <HeroBand>
        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 18 }}>
          <Label color={colors.textOnDarkSecondary} style={{ flex: 1 }}>
            {stale ? t("plan.stillRunning") : t("plan.runningNow")}
          </Label>
          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.gold }} />
          <LiveClock
            elapsed={(now) => Math.max(0, Math.floor((now.getTime() - run.startedAt) / 1000))}
            style={[type.monoBold, { fontSize: 15, color: colors.white, marginLeft: 6 }]}
          />
        </View>
        <Title size={TITLE} color={colors.white} style={{ marginTop: 10 }}>
          {run.title}
        </Title>
        <Text
          style={[type.body, { marginTop: 6, fontSize: 14, color: colors.textOnDarkSecondary }]}
        >
          {name === null ? where : `${name} · ${where}`}
        </Text>
        {target !== undefined && target !== null && (
          <Text style={[type.bodyBold, { marginTop: 4, fontSize: 17, color: colors.gold }]}>
            {t("common.targetRpe", { n: formatNumber(target) })}
          </Text>
        )}
        <Button
          label={t("hang.resume")}
          onPress={() => router.push(liveRunHref(run))}
          variant="primary"
          height={52}
          icon="play"
          style={{ marginTop: 16 }}
        />
      </HeroBand>
    );
  }

  if (hero.kind === "rest")
    return (
      <HeroBand>
        {kicker}
        <Title size={TITLE} color={colors.white} style={{ marginTop: 10 }}>
          {t("hang.restDay")}
        </Title>
        {hero.next !== null && (
          <Text
            style={[type.body, { marginTop: 6, fontSize: 14, color: colors.textOnDarkSecondary }]}
          >
            {t("plan.nextIs", {
              name: hero.next.workout?.name ?? "",
              day: weekdayLong(weekday(hero.next.date)),
            })}
          </Text>
        )}
        <Button
          label={t("plan.startAWorkout")}
          onPress={onStartAWorkout}
          variant="outlineDark"
          height={52}
          style={{ marginTop: 16 }}
        />
      </HeroBand>
    );

  if (hero.kind === "done")
    return (
      <HeroBand>
        {kicker}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginTop: 10 }}>
          <Title size={TITLE} color={colors.white} style={{ flex: 1 }}>
            {t("activities.doneForToday")}
          </Title>
          <MoreButton label={t("plan.moreToday")} onPress={onMore} />
        </View>
        <View style={{ marginTop: 14 }}>{doneRows(hero.done)}</View>
      </HeroBand>
    );

  const o = hero.first;
  const w = workout(o.membership.workoutId);
  const locked = w !== undefined && locks.day(o.membership, w);
  return (
    <HeroBand>
      {kicker}
      <Pressable
        onPress={() => (locked ? openMembershipPage("plan_day") : openOccurrence(o))}
        accessibilityRole="button"
        style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1, marginTop: 10 })}
      >
        <Title size={TITLE} color={locked ? colors.textOnDarkMuted : colors.white}>
          {o.workout?.name ?? ""}
        </Title>
      </Pressable>
      <Text style={[type.body, { marginTop: 6, fontSize: 14, color: colors.textOnDarkSecondary }]}>
        {occurrenceLine(o)}
      </Text>
      {o.workout?.targetRpe !== undefined && o.workout.targetRpe !== null && (
        <Text style={[type.bodyBold, { marginTop: 4, fontSize: 17, color: colors.gold }]}>
          {t("common.targetRpe", { n: formatNumber(o.workout.targetRpe) })}
        </Text>
      )}
      <View style={{ flexDirection: "row", gap: 8, marginTop: 16 }}>
        {w === undefined ? (
          <View style={{ flex: 1, height: 52 }} />
        ) : locked ? (
          <Button
            label={t("billing.becomeAMember")}
            onPress={() => openMembershipPage("plan_day")}
            variant="primary"
            height={52}
            style={{ flex: 1 }}
          />
        ) : (
          <StartButton
            workout={w}
            date={o.date}
            planned={plannedItems(o)}
            height={52}
            style={{ flex: 1 }}
          />
        )}
        {!locked && (
          <MoreButton label={t("plan.moreFor", { name: o.workout?.name ?? "" })} onPress={onMore} />
        )}
      </View>
      {(hero.rest.length > 0 || hero.done.length > 0) && (
        <View style={{ marginTop: 14 }}>
          {runRows(hero.rest)}
          {doneRows(hero.done)}
        </View>
      )}
    </HeroBand>
  );
}
