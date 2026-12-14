import { useLocalSearchParams } from "expo-router";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "@sendtally/design/tokens";
import { ClimbScreen } from "../../features/climb/ClimbScreen";

export default function Climb(): React.ReactElement {
  const { view, workout, status } = useLocalSearchParams<{
    view?: string;
    workout?: string;
    status?: string;
  }>();
  const link = new URLSearchParams({
    ...(workout === undefined ? {} : { workout }),
    ...(status === undefined ? {} : { status }),
  }).toString();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gunmetal }} edges={["top"]}>
      <ClimbScreen requested={view ?? null} link={link === "" ? null : link} />
    </SafeAreaView>
  );
}
