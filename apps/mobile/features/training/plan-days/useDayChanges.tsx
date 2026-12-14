import React from "react";
import type { CalendarDate } from "@sendtally/core/hang";
import { type Occurrence, isOneOff } from "@sendtally/features/training";
import { usePlanActions } from "../plan/usePlanActions";
import { MoveSheet } from "./MoveSheet";
import { SkipSheet } from "./SkipSheet";

type Opened = { kind: "move" | "skip"; occurrence: Occurrence; name: string };

/**
 * One planned run's Reschedule or Skip sheet, opened from wherever the run shows, and Remove for
 * a one-off. Reschedule offers Skip it this week, and says where the run went.
 */
export function useDayChanges(
  onMoved?: (name: string, to: CalendarDate, undo: () => void) => void
): {
  open: (kind: Opened["kind"], occurrence: Occurrence, name: string) => void;
  sheets: React.ReactElement | null;
  remove: (occurrence: Occurrence) => (() => void) | undefined;
} {
  const actions = usePlanActions();
  const [opened, setOpened] = React.useState<Opened | null>(null);
  const close = (): void => setOpened(null);
  const sheets =
    opened === null ? null : opened.kind === "move" ? (
      <MoveSheet
        occurrence={opened.occurrence}
        name={opened.name}
        onClose={close}
        onSkip={() => setOpened({ ...opened, kind: "skip" })}
        {...(onMoved !== undefined && {
          onMoved: (to: CalendarDate, undo: () => void) => onMoved(opened.name, to, undo),
        })}
      />
    ) : (
      <SkipSheet occurrence={opened.occurrence} name={opened.name} onClose={close} />
    );
  return {
    open: (kind, occurrence, name) => setOpened({ kind, occurrence, name }),
    sheets,
    remove: ({ membership }) =>
      isOneOff(membership) ? () => void actions.deleteMembership(membership.id) : undefined,
  };
}
