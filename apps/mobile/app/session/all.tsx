import React from "react";
import { t } from "@sendtally/features/i18n";
import { SessionsLog } from "../../features/sessions/SessionsLog";

export default function AllSessionsRoute(): React.ReactElement {
  return <SessionsLog scope="climbing" heading={t("sessions.allSessions")} />;
}
