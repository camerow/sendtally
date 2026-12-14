import React from "react";
import { Text, View } from "react-native";
import type { CalendarDate } from "@sendtally/core/hang";
import { colors } from "@sendtally/design/tokens";
import { kindLabel } from "@sendtally/features/activities";
import { shortDate } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import { workoutMinutes } from "@sendtally/features/workouts";
import { HeroBand } from "../../../components/HeroBand";
import { Button } from "../components/Button";
import { Label } from "../components/Label";
import { Title } from "../components/Title";
import { StartButton } from "../library-detail/StartButton";
import { useLibrary } from "../library/useLibrary";
import { useNewBlock } from "../planning/useNewBlock";
import { type } from "../type";

const SHOWN = 3;

export type WeekEmptyProps = { today: CalendarDate; onSeeAll: () => void };

/** The Week tab with nothing planned: build a block, or start one of the built-in workouts now. */
export function WeekEmpty({ today, onSeeAll }: WeekEmptyProps): React.ReactElement {
  const newBlock = useNewBlock(t("plan.tab"));
  const library = useLibrary().state;
  const workouts =
    library.status === "ready"
      ? library.data.workouts.filter((w) => w.source !== "mine").slice(0, SHOWN)
      : [];
  return (
    <View>
      <HeroBand>
        <Label color={colors.textOnDarkSecondary} style={{ marginTop: 18 }}>
          {`${t("training.today")} · ${shortDate(today)}`}
        </Label>
        <Title size={46} color={colors.white} style={{ marginTop: 10 }}>
          {t("plan.planYourWeek")}
        </Title>
        <Text
          style={[
            type.body,
            { marginTop: 8, fontSize: 15, lineHeight: 21, color: colors.textOnDarkSecondary },
          ]}
        >
          {t("plan.planYourWeekBody")}
        </Text>
        <Button
          label={t("plan.newBlock")}
          onPress={newBlock}
          variant="primary"
          height={52}
          icon="plus"
          style={{ marginTop: 18 }}
        />
      </HeroBand>
      <View style={{ paddingHorizontal: 18, paddingTop: 20 }}>
        <Text style={[type.bodyBold, { fontSize: 17, color: colors.gunmetal, marginBottom: 6 }]}>
          {t("plan.startWithWorkout")}
        </Text>
        {workouts.map((w) => {
          const minutes = workoutMinutes(w, 0);
          return (
            <View
              key={w.id}
              style={{
                flexDirection: "row",
                alignItems: "center",
                minHeight: 60,
                borderBottomWidth: 1,
                borderBottomColor: colors.lineOnLight,
              }}
            >
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[type.bodyBold, { fontSize: 16, color: colors.gunmetal }]}>
                  {w.name}
                </Text>
                <Text style={[type.body, { fontSize: 13, color: colors.textSecondary }]}>
                  {[kindLabel(w.kind), minutes === null ? "" : t("hang.minutes", { n: minutes })]
                    .filter((p) => p !== "")
                    .join(" · ")}
                </Text>
              </View>
              <StartButton workout={w} date={today} height={44} variant="link" />
            </View>
          );
        })}
        <Button
          label={t("plan.seeAllWorkouts")}
          onPress={onSeeAll}
          variant="link"
          height={44}
          style={{ alignSelf: "flex-start", paddingHorizontal: 0 }}
        />
      </View>
    </View>
  );
}
