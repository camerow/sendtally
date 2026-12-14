import { router } from "expo-router";
import React from "react";
import { randomUUID } from "expo-crypto";
import { useClimb } from "@sendtally/features/climbs";
import { ScreenFrame } from "../../components/ScreenFrame";
import { useApi } from "../../lib/api";
import { LoadState } from "../training/data/LoadState";
import { HistoryList } from "../training/history/HistoryList";
import { Title } from "../training/components/Title";

/** Every session a climb was in, newest first, opened from its page's History button. */
export function ClimbHistoryScreen({ id }: { id: string }): React.ReactElement {
  const api = useApi();
  const { state, reload } = useClimb(api, id, randomUUID);
  if (state.status !== "ready")
    return <LoadState state={state} onRetry={() => void reload()} framed />;
  const { vm } = state.data;
  return (
    <ScreenFrame>
      <Title size={28}>{vm.name}</Title>
      <HistoryList
        items={vm.sessions.map((s) => ({
          id: s.fingerprint,
          date: s.dateLabel,
          name: s.name,
          meta: [s.meta, s.triesLabel].filter((p) => p !== "").join(" · "),
          rpe: s.rpe,
          opens: s.opens,
        }))}
        onOpen={(fingerprint) =>
          router.push({ pathname: "/session/[fingerprint]", params: { fingerprint } })
        }
      />
    </ScreenFrame>
  );
}
