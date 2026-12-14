import { describe, expect, it, jest } from "@jest/globals";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react-native";
import React from "react";
import { TrainScreen } from "./TrainScreen";

jest.mock("expo-router", () => ({ router: { push: jest.fn(), setParams: jest.fn() } }));
jest.mock("../../billing/useBilling", () => ({
  useBilling: () => ({ membership: { access: false } }),
}));
jest.mock("../planning/useNewBlock", () => ({ useNewBlock: () => jest.fn() }));
jest.mock("../../../components/SegmentPager", () => ({ SegmentPager: () => null }));
jest.mock("../../../components/Sheet", () => {
  const { useEffect } = jest.requireActual<typeof React>("react");
  return {
    Sheet: function MockSheet({
      visible,
      onClose,
      children,
    }: {
      visible: boolean;
      onClose: () => void;
      children: React.ReactNode;
    }) {
      useEffect(() => {
        if (!visible) onClose();
      }, [visible, onClose]);
      return visible ? children : null;
    },
  };
});

describe("Train", () => {
  it("has no Create button on the library: each card makes its own", async () => {
    await render(
      <QueryClientProvider client={new QueryClient()}>
        <TrainScreen requested="library" />
      </QueryClientProvider>
    );
    expect(screen.queryByText("Create")).toBeNull();
  });
});
