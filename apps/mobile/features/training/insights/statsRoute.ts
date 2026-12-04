import { trendRanges, type TrendRange } from "@sendtally/features/trends";
import { STATS_PARTS, type StatsPart } from "./types";

export const statsPartOf = (value: string | undefined): StatsPart | null =>
  STATS_PARTS.find((part) => part === value) ?? null;

export const statsRangeOf = (value: string | undefined): TrendRange =>
  trendRanges([Number(value?.slice(1))]).find((range) => range === value) ?? "all";
