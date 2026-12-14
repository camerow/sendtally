import React from "react";
import { Text, View } from "react-native";
import {
  draftGradeLabel,
  finishTimeLine,
  tallyOutcomeLabel,
  topSendOf,
  type ClimbDraft,
  type LogSessionDraft,
} from "@sendtally/features/log-session";
import { effortWord } from "@sendtally/features/hang";
import { useDisplayScales } from "@sendtally/features/settings";
import { t } from "@sendtally/features/i18n";
import { colors, fonts, radius } from "@sendtally/design/tokens";
import { EffortField } from "../../components/EffortField";
import { HeroFrame } from "../../components/HeroFrame";
import { Icon } from "../../components/Icon";
import { TextInput } from "../../components/TextInput";
import { ClimbLine } from "../climbs/ClimbLine";
import { Button } from "../training/components/Button";
import { Label } from "../training/components/Label";

export type FinishPageProps = {
  draft: LogSessionDraft;
  /** When it ended: now, or the last change of a session left open. */
  end: Date;
  online: boolean;
  onRename: (name: string) => void;
  onFix: (key: string) => void;
  onSave: (rpe: number | null) => void;
  onDiscard: () => void;
  onBack: () => void;
};

/** Finishing a live session: its name, top send and RPE, when it ran, its climbs to fix, and Save. */
export function FinishPage({
  draft,
  end,
  online,
  onRename,
  onFix,
  onSave,
  onDiscard,
  onBack,
}: FinishPageProps): React.ReactElement {
  const scales = useDisplayScales();
  const [rpe, setRpe] = React.useState<number | null>(null);
  const top = topSendOf(draft.climbs);
  const time = finishTimeLine(draft, end);
  const climbs = [...draft.climbs].reverse();
  const grade = (c: ClimbDraft): string =>
    c.circuit === undefined ? draftGradeLabel(c, scales) : c.circuit.label;
  return (
    <HeroFrame
      backLabel={t("tally.backToSession")}
      onBack={onBack}
      hero={
        <View style={{ gap: 14 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <TextInput
              value={draft.name}
              onChangeText={onRename}
              accessibilityLabel={t("tally.renameSession")}
              style={{
                flexShrink: 1,
                padding: 0,
                fontFamily: fonts.display,
                fontSize: 26,
                color: colors.white,
              }}
            />
            <Icon name="pencil" size={16} strokeWidth={1.8} color={colors.textOnDarkSecondary} />
          </View>
          {top !== null && (
            <View style={{ flexDirection: "row", alignItems: "baseline", gap: 10 }}>
              <Text style={{ fontFamily: fonts.display, fontSize: 34, color: colors.white }}>
                {grade(top)}
              </Text>
              <Text
                style={{
                  fontFamily: fonts.mono,
                  fontSize: 11,
                  letterSpacing: 0.8,
                  textTransform: "uppercase",
                  color: colors.textOnDarkSecondary,
                }}
              >
                {t("sessionDetail.topSend")}
              </Text>
            </View>
          )}
          <View style={{ gap: 8 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "baseline",
                justifyContent: "space-between",
              }}
            >
              <Text style={{ fontFamily: fonts.display, fontSize: 24, color: colors.white }}>
                RPE
                <Text style={{ fontSize: 16, color: colors.textOnDarkSecondary }}> /10</Text>
              </Text>
              <Text
                style={{
                  fontFamily: fonts.mono,
                  fontSize: 11,
                  letterSpacing: 0.8,
                  textTransform: "uppercase",
                  color: colors.textOnDarkSecondary,
                }}
              >
                {rpe === null ? t("tally.howHard") : `${rpe} · ${effortWord(rpe)}`}
              </Text>
            </View>
            <EffortField layout="row" onDark value={rpe} onChange={setRpe} />
            <Text
              style={{ fontFamily: fonts.sans, fontSize: 13, color: colors.textOnDarkSecondary }}
            >
              {t("tally.skipEffort")}
            </Text>
          </View>
        </View>
      }
      footer={
        <View style={{ gap: 10 }}>
          {!online && (
            <View
              style={{
                padding: 12,
                borderRadius: radius.card,
                backgroundColor: colors.surfaceSoft,
              }}
            >
              <Text
                style={{
                  fontFamily: fonts.sans,
                  fontSize: 14,
                  lineHeight: 20,
                  color: colors.gunmetal,
                }}
              >
                {t("tally.offlineSave")}
              </Text>
            </View>
          )}
          <Button
            label={t("common.save")}
            onPress={() => onSave(rpe)}
            variant="primary"
            height={54}
          />
        </View>
      }
    >
      {time !== null && (
        <View
          style={{
            minHeight: 44,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottomWidth: 1,
            borderBottomColor: colors.lineOnLight,
          }}
        >
          <Text style={{ fontFamily: fonts.sansMedium, fontSize: 15, color: colors.gunmetal }}>
            {time.span}
          </Text>
          <Text style={{ fontFamily: fonts.sans, fontSize: 14, color: colors.textSecondary }}>
            {time.length}
          </Text>
        </View>
      )}
      <View>
        <View
          style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}
        >
          <Label color={colors.textSecondary}>{t("sessionDetail.climbsNewest")}</Label>
          <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary }}>
            {t("tally.tapToFix")}
          </Text>
        </View>
        {climbs.map((c, i) => (
          <ClimbLine
            key={c.key}
            first={i === 0}
            mark={c.kind === "send" ? "sent" : "tried"}
            gradeLabel={grade(c)}
            colour={c.circuit?.colour}
            name={c.name.trim()}
            how={tallyOutcomeLabel(c)}
            onPress={() => onFix(c.key)}
          />
        ))}
      </View>
      <Button
        label={t("tally.discardSession")}
        onPress={onDiscard}
        variant="danger"
        height={44}
        style={{ alignSelf: "flex-start", borderWidth: 1.5, borderColor: "rgba(196,48,61,0.4)" }}
      />
    </HeroFrame>
  );
}
