import React from "react";
import { View } from "react-native";
import type { HistoryItem } from "@sendtally/features/activities";
import { formatDate, t } from "@sendtally/features/i18n";
import { sessionDay } from "@sendtally/features/sessions";
import { LogHead } from "../../../components/LogHead";
import { LogRow } from "../../../components/LogRow";
import { Button } from "../components/Button";

export type MonthLogProps = {
  /** Newest first, each with the day it was done. */
  items: readonly HistoryItem[];
  /** The value column's head, such as Time or Top set. */
  valueHead?: string;
  value?: (item: HistoryItem) => string | null;
  title: (item: HistoryItem) => string;
  sub?: (item: HistoryItem) => string | undefined;
  onOpen: (id: string) => void;
};

const SHOWN = 8;

const monthOf = (on: string): string =>
  formatDate(new Date(`${on.slice(0, 7)}-01T00:00:00Z`), {
    month: "long",
    timeZone: "UTC",
  });

/** Past sessions as log rows under a head a month, the latest few, then the rest on asking. */
export function MonthLog({
  items,
  valueHead,
  value,
  title,
  sub,
  onOpen,
}: MonthLogProps): React.ReactElement {
  const [all, setAll] = React.useState(false);
  const shown = all ? items : items.slice(0, SHOWN);
  const months = shown.reduce<{ key: string; rows: HistoryItem[] }[]>((out, item) => {
    const key = (item.on ?? "").slice(0, 7);
    const last = out.at(-1);
    if (last !== undefined && last.key === key) last.rows.push(item);
    else out.push({ key, rows: [item] });
    return out;
  }, []);
  return (
    <View>
      {months.map((m) => (
        <View key={m.key}>
          <LogHead
            title={m.key === "" ? "" : monthOf(m.key)}
            {...(valueHead !== undefined && { value: valueHead })}
            inset
          />
          {m.rows.map((item) => {
            const { weekday, day } =
              item.on === undefined
                ? { weekday: "", day: "" }
                : sessionDay({ start_at: `${item.on}T00:00:00Z` });
            const subLine = sub?.(item);
            return (
              <LogRow
                key={item.id}
                weekday={weekday}
                day={day}
                title={title(item)}
                {...(subLine !== undefined && { sub: subLine })}
                value={value?.(item) ?? null}
                rpe={item.rpe}
                inset
                onPress={() => onOpen(item.id)}
                accessibilityLabel={[
                  item.date,
                  title(item),
                  subLine,
                  value?.(item),
                  item.rpe === null ? null : `RPE ${item.rpe}`,
                ]
                  .filter(Boolean)
                  .join(", ")}
              />
            );
          })}
        </View>
      ))}
      {!all && items.length > SHOWN && (
        <Button
          label={t("workouts.earlierSessions")}
          onPress={() => setAll(true)}
          variant="link"
          height={44}
          style={{ alignSelf: "flex-start", paddingHorizontal: 0 }}
        />
      )}
    </View>
  );
}
