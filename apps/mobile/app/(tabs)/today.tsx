import { Redirect, useLocalSearchParams } from "expo-router";
import React from "react";

/** The old Plan tab: the Week segment of Train, keeping a link's day. */
export default function Plan(): React.ReactElement {
  const params = useLocalSearchParams<{ date?: string; at?: string; imported?: string }>();
  return <Redirect href={{ pathname: "/(tabs)/train", params: { ...params, view: "week" } }} />;
}
