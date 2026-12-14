import { router } from "expo-router";
import React from "react";
import { t } from "@sendtally/features/i18n";
import { TabPages } from "../../components/TabPages";
import { LogHome } from "../sessions/LogHome";
import { ProjectsPage } from "../climbs/ProjectsPage";
import { SessionsLog } from "../sessions/SessionsLog";
import { StatsScreen } from "../stats/StatsScreen";

type ClimbPage = "log" | "projects" | "stats";

const PAGES: readonly ClimbPage[] = ["log", "projects", "stats"];

/** The Climb tab: climbing sessions, projects, and climbing stats, a swipe apart. */
export function ClimbScreen({
  requested = null,
  link = null,
}: {
  /** A link's `view` param, opened once and then cleared. */
  requested?: string | null;
  /** A link's Log filter, as query params. */
  link?: string | null;
}): React.ReactElement {
  const asked = PAGES.find((p) => p === requested);
  const [page, setPage] = React.useState<ClimbPage>(asked ?? "log");
  if (asked !== undefined && asked !== page) setPage(asked);
  React.useEffect(() => {
    if (asked !== undefined) router.setParams({ view: undefined });
  }, [asked]);
  const pages = [
    { value: "log" as const, label: t("journal.log") },
    { value: "projects" as const, label: t("common.projects") },
    { value: "stats" as const, label: t("statistics.tab") },
  ];
  return (
    <TabPages<ClimbPage>
      hero
      options={pages}
      value={page}
      onChange={setPage}
      renderPage={(p) =>
        p === "stats" ? (
          <StatsScreen side="climbing" />
        ) : p === "log" && link === null ? (
          <LogHome />
        ) : p === "projects" ? (
          <ProjectsPage />
        ) : (
          <SessionsLog framed={false} scope="climbing" link={link} />
        )
      }
    />
  );
}
