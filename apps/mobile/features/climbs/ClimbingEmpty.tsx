import { router } from "expo-router";
import React from "react";
import { t } from "@sendtally/features/i18n";
import { LogEmpty } from "../sessions/LogEmpty";

/** The climbing log before its first session: where sessions will show, and the ways in. */
export function ClimbingEmpty(): React.ReactElement {
  return (
    <LogEmpty
      title={t("sessions.emptyTitle")}
      body={t("sessions.emptyBody")}
      links={[
        {
          key: "past",
          title: t("sessions.logPastSession"),
          onPress: () => router.push("/session/new"),
        },
        {
          key: "import",
          title: t("sessions.importLogbook"),
          onPress: () => router.push("/import"),
        },
      ]}
    />
  );
}
