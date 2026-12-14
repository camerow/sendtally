import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import React from "react";
import type { GradeClimbsVM } from "@sendtally/features/climbs";
import { ClimbsByGrade } from "./ClimbsByGrade";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

const climb = (id: string, name: string): GradeClimbsVM["climbs"][number] => ({
  key: id,
  target: { kind: "climb", id },
  row: { id, gradeLabel: "V6", name, meta: "Oct 12", pill: { kind: "sent", label: "Sent" } },
});

const gym: GradeClimbsVM["climbs"][number] = {
  key: "s1:6",
  target: { kind: "session", id: "s1" },
  row: {
    id: "s1",
    gradeLabel: "V6",
    name: "Gym climbs",
    count: 3,
    meta: "Oct 30",
    pill: { kind: "tries", label: "4 tries" },
  },
};

const grades: GradeClimbsVM[] = [
  {
    key: "7",
    gradeLabel: "V7",
    split: "1 attempted",
    sent: 0,
    tried: 1,
    climbs: [climb("c1", "Roof")],
  },
  {
    key: "6",
    gradeLabel: "V6",
    split: "1 sent · 3 attempted",
    sent: 1,
    tried: 4,
    climbs: [climb("c2", "Arete"), gym],
  },
];

describe("Climbs by grade", () => {
  it("draws each grade as what was sent of what was tried", async () => {
    await render(<ClimbsByGrade grades={grades} total={5} />);
    expect(screen.getByText(/of 4/)).toBeTruthy();
  });

  it("counts every climb and opens one grade at a time", async () => {
    await render(<ClimbsByGrade grades={grades} total={5} />);
    expect(screen.getByText("5 climbs")).toBeTruthy();
    expect(screen.getAllByText("Arete")).toHaveLength(1);

    await fireEvent.press(screen.getByLabelText("V6, 1 sent · 3 attempted"));
    expect(screen.getAllByText("Arete")).toHaveLength(2);

    await fireEvent.press(screen.getByLabelText("V7, 1 attempted"));
    expect(screen.getAllByText("Roof")).toHaveLength(2);
    expect(screen.getAllByText("Arete")).toHaveLength(1);

    await fireEvent.press(screen.getByLabelText("V7, 1 attempted"));
    expect(screen.getAllByText("Roof")).toHaveLength(1);
  });

  it("opens a named climb on its screen and a session's gym climbs on the session", async () => {
    await render(<ClimbsByGrade grades={grades} total={5} />);
    await fireEvent.press(screen.getByLabelText("V6, 1 sent · 3 attempted"));
    await fireEvent.press(screen.getAllByLabelText("V6, Gym climbs ×3, Oct 30, 4 tries")[0]!);
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/session/[fingerprint]",
      params: { fingerprint: "s1" },
    });
    await fireEvent.press(screen.getAllByText("Arete")[0]!);
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/climb/[id]",
      params: { id: "c2" },
    });
  });
});
