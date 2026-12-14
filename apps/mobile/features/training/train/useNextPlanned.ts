import { nextPlannedDays, soonLabel, useTrainingLog } from "@sendtally/features/training";
import { useApi } from "../../../lib/api";
import { useHangData } from "../data/HangDataContext";

/** Each workout's next planned day as the list writes it: "Today", "Thu", "25 Sep"; null when none is coming. */
export function useNextPlanned(): (workoutId: string) => string | null {
  const { log } = useTrainingLog(useApi());
  const { today } = useHangData();
  const next = nextPlannedDays(log, today);
  return (id) => {
    const date = next.get(id);
    return date === undefined ? null : soonLabel(date, today);
  };
}
