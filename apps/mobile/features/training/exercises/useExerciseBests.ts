import { setText, useWeightUnit } from "@sendtally/features/activities";
import { exerciseKey, exerciseSummary, useExerciseSeries } from "@sendtally/features/statistics";
import { useApi } from "../../../lib/api";
import { useHangData } from "../data/HangDataContext";

/** Each logged exercise's best set, by name, as the user's unit writes it; null for one not logged yet. */
export function useExerciseBests(): (name: string) => string | null {
  const api = useApi();
  const series = useExerciseSeries(api);
  const unit = useWeightUnit(api);
  const { today } = useHangData();
  return (name) => {
    if (series.status !== "ready" || unit === null) return null;
    const logged = series.data.find((s) => s.key === exerciseKey(name));
    const best = logged === undefined ? null : exerciseSummary(logged, today)?.best;
    return best === null || best === undefined ? null : setText(best.best, unit);
  };
}
