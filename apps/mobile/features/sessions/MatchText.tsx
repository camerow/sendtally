import React from "react";
import { Text, type StyleProp, type TextStyle } from "react-native";
import type { MatchRun } from "@sendtally/features/climbs";
import { fonts } from "@sendtally/design/tokens";

/** Text with the parts a search matched in bold. */
export function MatchText({
  runs,
  style,
  numberOfLines,
}: {
  runs: readonly MatchRun[];
  style: StyleProp<TextStyle>;
  numberOfLines?: number;
}): React.ReactElement {
  return (
    <Text style={style} numberOfLines={numberOfLines}>
      {runs.map((run, i) => (
        <Text key={i} style={run.match ? { fontFamily: fonts.sansSemiBold } : undefined}>
          {run.text}
        </Text>
      ))}
    </Text>
  );
}
