import { useLocalSearchParams } from "expo-router";
import React from "react";
import { ClimbHistoryScreen } from "../../../features/climbs/ClimbHistoryScreen";

export default function ClimbHistory(): React.ReactElement {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ClimbHistoryScreen id={id ?? ""} />;
}
