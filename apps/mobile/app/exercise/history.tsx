import { useLocalSearchParams } from "expo-router";
import React from "react";
import { ExerciseHistoryScreen } from "../../features/training/exercises/ExerciseHistoryScreen";

export default function ExerciseHistoryRoute(): React.ReactElement {
  const { id, name } = useLocalSearchParams<{ id?: string; name?: string }>();
  return (
    <ExerciseHistoryScreen
      {...(id !== undefined && { id })}
      {...(name !== undefined && { name })}
    />
  );
}
