import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDebounced } from "../useDebounced";

describe("useDebounced", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("starts from the value it is given", () => {
    const { result } = renderHook(() => useDebounced("écran"));
    expect(result.current).toBe("écran");
  });

  it("follows the value once it has stopped changing", () => {
    const { result, rerender } = renderHook(({ value }) => useDebounced(value, 300), {
      initialProps: { value: "é" },
    });
    rerender({ value: "éc" });
    act(() => vi.advanceTimersByTime(200));
    rerender({ value: "écr" });
    act(() => vi.advanceTimersByTime(200));
    // Each keystroke restarts the wait: still the first value.
    expect(result.current).toBe("é");

    act(() => vi.advanceTimersByTime(100));
    expect(result.current).toBe("écr");
  });
});
