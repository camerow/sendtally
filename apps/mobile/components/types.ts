import type { CalendarDate } from "@sendtally/core/hang";
import type { DayDisc } from "@sendtally/features/training";

/** One day as a week strip draws it. */
export type StripDay = {
  date: CalendarDate;
  disc: DayDisc;
  today: boolean;
  /** A workout is running on the day. */
  running?: boolean;
  /** What a screen reader says for the day. */
  label: string;
};

export type StatusAction = { label: string; onPress: () => void };
