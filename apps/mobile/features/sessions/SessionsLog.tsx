import { router } from "expo-router";
import React from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  NO_LOG_FILTER,
  filterLog,
  logExerciseOptions,
  logFilterActive,
  logFilterPills,
  logItems,
  logPlaceOptions,
  logTraining,
  logWorkoutOptions,
  today,
  logFilterFromParams,
  type LogContext,
  type LogFilter,
  type LogItem,
  type LogOption,
} from "@sendtally/features/journal";
import { useClimbs } from "@sendtally/features/climbs";
import { useGradeScalePrefs } from "@sendtally/features/settings";
import { sessionTagOptions } from "@sendtally/features/sessions";
import { statsYears, type TrendRange } from "@sendtally/features/trends";
import { t } from "@sendtally/features/i18n";
import { queries, useQueryPair } from "@sendtally/features/query";
import { colors } from "@sendtally/design/tokens";
import { AccountButton } from "../../components/AccountButton";
import { BackButton } from "../../components/BackButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { StatusBanner } from "../../components/StatusBanner";
import { Title } from "../training/components/Title";
import { FilterButton } from "./FilterButton";
import { ClimbingEmpty } from "../climbs/ClimbingEmpty";
import { LogFab } from "../live-session/LogFab";
import { ActiveFilters } from "./ActiveFilters";
import { emptyBody } from "./emptyStyles";
import { FilterSheet, type FilterChoices } from "./FilterSheet";
import { LogList } from "./LogList";
import { useApi } from "../../lib/api";
import { maybeAskForReview } from "../../lib/review";
import { useGyms } from "@sendtally/features/gyms";
import { useTrainingLog } from "@sendtally/features/training";

export type LogScope = "all" | "climbing" | "projects" | "training";

const asksForTraining = (f: LogFilter): boolean =>
  f.show.includes("training") ||
  f.workout !== null ||
  f.block !== null ||
  f.exercise !== null ||
  f.categories.length > 0 ||
  f.foci.length > 0;

const onClimbSide = (item: LogItem): boolean => item.type === "session" || item.type === "entry";

export function SessionsLog({
  link = null,
  scope = "all",
  framed = true,
  when = "all",
  heading = null,
}: {
  link?: string | null;
  /** Climbing leaves training rows to Training, which lists only them; Projects shows only project climbs. */
  scope?: LogScope;
  /** Off inside a tab's segment, which draws its own header. */
  framed?: boolean;
  /** The range the log opens narrowed to. */
  when?: TrendRange;
  /** A page of its own under this title: back, search and filters in its header, year chips below. */
  heading?: string | null;
}): React.ReactElement {
  const api = useApi();
  const log = useQueryPair(queries.sessions(api), queries.entries(api));
  const [sessionLog, entries] = log.state.status === "ready" ? log.state.data : [null, null];
  const sessions = sessionLog?.sessions ?? null;
  const hangSessions = sessionLog?.hangSessions ?? null;
  const activities = sessionLog?.activities ?? null;
  const failed = log.state.status === "error" || log.refreshFailed;
  const gyms = useGyms(api);
  const { log: training } = useTrainingLog(api);
  const blocks = React.useMemo(() => logTraining(training, today()), [training]);
  const items = React.useMemo(
    () =>
      sessions === null
        ? null
        : logItems(sessions, entries ?? [], hangSessions ?? [], activities ?? [], blocks),
    [sessions, entries, hangSessions, activities, blocks]
  );
  const climbs = useClimbs(api);
  const { scales } = useGradeScalePrefs(api);
  const climbData = climbs.state.status === "ready" ? climbs.state.data : null;
  const ctx = React.useMemo(
    (): LogContext => ({
      climbs: climbData?.climbs ?? [],
      sessions: climbData?.sessions ?? [],
      hangParts: sessionLog?.hangParts ?? [],
      memberships: training.plan.memberships,
      places: new Map([
        ...(climbData?.climbs ?? []).flatMap((c) =>
          c.area === null ? [] : [[c.area.id, c.area.name] as const]
        ),
        ...gyms.gyms.map((g) => [g.id, g.name] as const),
      ]),
      scales,
    }),
    [climbData, sessionLog, training.plan.memberships, gyms.gyms, scales]
  );
  const [filter, setFilter] = React.useState<LogFilter>({ ...NO_LOG_FILTER, when });
  const [searching, setSearching] = React.useState(false);
  const [filtersOpen, setFiltersOpen] = React.useState(false);
  const [linked, setLinked] = React.useState<string | null>(null);
  if (link !== linked) {
    setLinked(link);
    if (link !== null) setFilter(logFilterFromParams(new URLSearchParams(link)));
  }
  React.useEffect(() => {
    if (link !== null) router.setParams({ workout: undefined, status: undefined });
  }, [link]);
  const trained = React.useMemo(
    () => (scope === "training" ? (items?.filter((item) => !onClimbSide(item)) ?? null) : items),
    [items, scope]
  );
  const view = React.useMemo(() => {
    if (trained === null) return null;
    const shown =
      scope === "all" || scope === "training" || asksForTraining(filter)
        ? trained
        : trained.filter(onClimbSide);
    return filterLog(
      shown,
      scope === "projects" ? { ...filter, outcome: "projects" } : filter,
      ctx
    );
  }, [trained, filter, ctx, scope]);
  const choices = React.useMemo(
    (): FilterChoices => ({
      years: statsYears({
        sessions: sessions ?? [],
        hangSessions: hangSessions ?? [],
        activities: activities ?? [],
      }),
      tags: sessionTagOptions(trained ?? []),
      places: logPlaceOptions(trained ?? [], ctx),
      exercises: logExerciseOptions(trained ?? [], ctx),
      blocks: training.plan.blocks.map((b) => ({ key: b.id, name: b.name })),
      workouts: logWorkoutOptions(trained ?? [], ctx, (id) => training.workout(id)?.name ?? null),
    }),
    [sessions, hangSessions, activities, trained, ctx, training]
  );
  const pills = React.useMemo(() => {
    const named = (options: readonly LogOption[], key: string): string =>
      options.find((o) => o.key === key)?.name ?? key;
    return logFilterPills(filter, {
      tag: (slug) => choices.tags.find((tag) => tag.slug === slug)?.name ?? slug,
      place: (key) => named(choices.places, key),
      exercise: (key) => named(choices.exercises, key),
      block: (key) => named(choices.blocks, key),
      workout: (key) => named(choices.workouts, key),
    });
  }, [filter, choices]);
  const fresh = scope !== "training" && items !== null && items.length === 0;
  const nothing =
    view !== null &&
    (view.kind === "dated" ? view.items.length === 0 : view.log.groups.length === 0);

  const sessionCount = sessions?.length;
  React.useEffect(() => {
    if (sessionCount !== undefined) void maybeAskForReview(sessionCount);
  }, [sessionCount]);

  const body = (
    <>
      {failed && (
        <View style={{ paddingHorizontal: 18, paddingVertical: 8 }}>
          <StatusBanner
            tone="amber"
            text={t("sessions.couldntLoad")}
            action={{ label: t("common.retry"), onPress: () => void log.reload() }}
          />
        </View>
      )}
      {fresh ? (
        <ScrollView contentContainerStyle={{ paddingBottom: 140 }}>
          <ClimbingEmpty />
        </ScrollView>
      ) : (
        <LogList
          view={view}
          below={
            <ActiveFilters
              pills={pills}
              onDrop={(pill) => setFilter({ ...pill.without, search: filter.search })}
              onClearAll={() => setFilter({ ...NO_LOG_FILTER, search: filter.search })}
            />
          }
          empty={
            nothing ? (
              <View
                style={{
                  marginTop: 40,
                  marginHorizontal: 18,
                  paddingVertical: 24,
                  paddingHorizontal: 10,
                }}
              >
                <Text style={{ ...emptyBody, color: colors.textSecondary }}>
                  {scope === "projects" && !logFilterActive(filter)
                    ? `${t("projects.emptyBefore")} ${t("projects.emptyLink")} ${t("projects.emptyAfter")}`
                    : t("sessions.nothingMatches")}
                </Text>
              </View>
            ) : null
          }
          filtersActive={logFilterActive({ ...filter, search: "" })}
          onOpenFilters={() => setFiltersOpen(true)}
          search={{
            open: searching,
            text: filter.search,
            onOpen: () => setSearching(true),
            onChangeText: (search) => setFilter((f) => ({ ...f, search })),
            onCancel: () => {
              setSearching(false);
              setFilter((f) => ({ ...f, search: "" }));
            },
          }}
          onRefresh={() => Promise.all([log.reload(), climbs.reload()]).then(() => undefined)}
          years={heading !== null}
        />
      )}
      {trained !== null && (
        <FilterSheet
          visible={filtersOpen}
          items={trained}
          only={scope === "training" ? "training" : undefined}
          ctx={ctx}
          choices={choices}
          filter={filter}
          onApply={(next) => {
            setFilter(next);
            setFiltersOpen(false);
          }}
          onClose={() => setFiltersOpen(false)}
        />
      )}
      {!fresh && scope !== "training" && heading === null && <LogFab />}
    </>
  );
  if (heading !== null)
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }} edges={["top"]}>
        <View style={{ paddingLeft: 18, paddingTop: 6, alignItems: "flex-start" }}>
          <BackButton label={t("journal.log")} />
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", paddingLeft: 18 }}>
          <Title size={34} style={{ flex: 1 }}>
            {heading}
          </Title>
          {!searching && (
            <FilterButton
              active={logFilterActive({ ...filter, search: "" })}
              onPress={() => setFiltersOpen(true)}
              onSearch={() =>
                scope === "climbing" ? router.push("/climb/search") : setSearching(true)
              }
            />
          )}
        </View>
        {body}
      </SafeAreaView>
    );
  if (!framed) return <View style={{ flex: 1 }}>{body}</View>;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }} edges={["top"]}>
      <ScreenHeader title={t("journal.log")} right={<AccountButton />} />
      {body}
    </SafeAreaView>
  );
}
