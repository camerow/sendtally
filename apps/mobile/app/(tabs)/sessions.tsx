import { Redirect, useLocalSearchParams } from "expo-router";
import React from "react";

/** The old Log tab: the Climb tab, a projects link landing on Projects. */
export default function Log(): React.ReactElement {
  const { workout, status } = useLocalSearchParams<{ workout?: string; status?: string }>();
  const params =
    status === "projects"
      ? { view: "projects" }
      : {
          view: "log",
          ...(workout === undefined ? {} : { workout }),
          ...(status === undefined ? {} : { status }),
        };
  return <Redirect href={{ pathname: "/(tabs)/climb", params }} />;
}
