import { describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react-native";
import { sessionItems } from "@sendtally/core/hang";
import type { LibraryWorkout } from "@sendtally/features/workouts";
import { readingOrder } from "../data/renderWithHang";
import { BodyPreview } from "./BodyPreview";

describe("A workout's body with a superset", () => {
  it("draws the superset as one flat row naming its members, its rounds and each member's work", async () => {
    const group = { id: "s1", rounds: 3, restBetweenS: 30, restRoundS: 120 };
    const workout = {
      id: "w1",
      kind: "strength",
      name: "Pull and push",
      description: "",
      minutes: 30,
      targetRpe: null,
      exerciseRestS: 90,
      focus: null,
      items: [
        { exercise: "Pull-ups", doses: [{ sets: 3, reps: 6 }], group },
        { exercise: "Push-ups", doses: [{ sets: 3, reps: 15 }], group },
        { exercise: "Plank", doses: [{ sets: 3, onS: 45 }] },
      ],
    } as unknown as LibraryWorkout;
    await render(
      <BodyPreview
        items={sessionItems(workout.items, 0)}
        unit="kg"
        kindOf={() => "strength"}
        eachSide={() => false}
      />
    );
    expect(readingOrder("Pull-ups & Push-ups", "Superset · 3 rounds", "Plank")).toEqual([
      "Pull-ups & Push-ups",
      "Superset · 3 rounds",
      "Plank",
    ]);
    expect(screen.getByText("Pull-ups: 6 reps")).toBeTruthy();
    expect(screen.getByText("3 sets × 0:45")).toBeTruthy();
    expect(screen.getByText("Rest 2:00")).toBeTruthy();
  });
});

describe("A workout's body with a checklist", () => {
  it("draws each line as its own row, with no tick", async () => {
    await render(
      <BodyPreview
        items={sessionItems(
          [
            {
              exercise: "Checklist",
              doses: [{ sets: 1 }],
              checklist: { lines: ["Inchworms", "20 lateral squats"] },
            },
          ],
          0
        )}
        unit="kg"
        kindOf={() => "strength"}
        eachSide={() => false}
      />
    );
    expect(screen.getByText("Inchworms")).toBeTruthy();
    expect(screen.getByText("20 lateral squats")).toBeTruthy();
    expect(screen.queryByRole("checkbox")).toBeNull();
  });
});
