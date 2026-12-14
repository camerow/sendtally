import React from "react";
import { Pressable, Text, View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { Icon } from "../../../components/Icon";
import { Lock } from "../../../components/Lock";
import { pressRow } from "../../../lib/press";
import { type } from "../type";

export type HeroRowProps = {
  name: string;
  meta: string;
  /** Done: a tick at the lead and the name quieter. */
  done?: boolean;
  locked?: boolean;
  onPress: () => void;
};

/** Another workout of the day, in the hero under the one up next. */
export function HeroRow({
  name,
  meta,
  done = false,
  locked = false,
  onPress,
}: HeroRowProps): React.ReactElement {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={
        locked
          ? t("common.membersOnly", { label: name })
          : done
            ? t("plan.doneNamed", { name })
            : `${name}, ${meta}`
      }
      style={pressRow({
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        minHeight: 44,
        borderTopWidth: 1,
        borderTopColor: colors.lineOnDark,
      })}
    >
      <View style={{ width: 18, alignItems: "center" }}>
        {done && (
          <View
            style={{
              width: 18,
              height: 18,
              borderRadius: 9,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: colors.fern,
            }}
          >
            <Icon name="check" size={11} strokeWidth={3} color={colors.white} />
          </View>
        )}
      </View>
      <Text
        numberOfLines={1}
        style={[
          done ? type.body : type.bodyBold,
          { flex: 1, fontSize: 15, color: done ? colors.textOnDarkSecondary : colors.white },
        ]}
      >
        {name}
      </Text>
      {locked && <Lock />}
      <Text style={[type.body, { fontSize: 13, color: colors.textOnDarkMuted }]}>{meta}</Text>
      <Icon name="chevron" size={15} strokeWidth={2} color={colors.textOnDarkMuted} />
    </Pressable>
  );
}
