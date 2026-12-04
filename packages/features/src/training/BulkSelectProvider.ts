import React from "react";
import { runKey } from "./bulkMoves";
import type { Occurrence } from "./plan";

export type BulkSelect = {
  /** Off outside a week list that can pick several runs. */
  available: boolean;
  /** On while the week list picks runs to reschedule together. */
  active: boolean;
  picked: readonly Occurrence[];
  isPicked: (o: Occurrence) => boolean;
  toggle: (o: Occurrence) => void;
  /** Starts picking with these runs ticked. */
  start: (runs: readonly Occurrence[]) => void;
  cancel: () => void;
};

const idle: BulkSelect = {
  available: false,
  active: false,
  picked: [],
  isPicked: () => false,
  toggle: () => undefined,
  start: () => undefined,
  cancel: () => undefined,
};

const BulkSelectContext = React.createContext<BulkSelect>(idle);

/** Holds the runs ticked to reschedule together, for the week list and its rows. */
export function BulkSelectProvider({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  const [picked, setPicked] = React.useState<readonly Occurrence[] | null>(null);
  const value = React.useMemo((): BulkSelect => {
    const keys = new Set((picked ?? []).map(runKey));
    return {
      available: true,
      active: picked !== null,
      picked: picked ?? [],
      isPicked: (o) => keys.has(runKey(o)),
      toggle: (o) =>
        setPicked((was) =>
          was === null
            ? was
            : was.some((p) => runKey(p) === runKey(o))
              ? was.filter((p) => runKey(p) !== runKey(o))
              : [...was, o]
        ),
      start: (runs) => setPicked([...runs]),
      cancel: () => setPicked(null),
    };
  }, [picked]);
  return React.createElement(BulkSelectContext.Provider, { value }, children);
}

/** The week list's pick of runs to reschedule together; idle outside a provider. */
export function useBulkSelect(): BulkSelect {
  return React.useContext(BulkSelectContext);
}
