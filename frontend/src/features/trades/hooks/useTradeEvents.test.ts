import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

import { renderHook, act, cleanup } from "@testing-library/react";

import { useTradeEvents } from "./useTradeEvents";

class MockEventSource extends EventTarget {
  url: string;

  onopen: (() => void) | null = null;
  onerror: (() => void) | null = null;

  close = vi.fn();

  static instances: MockEventSource[] = [];

  constructor(url: string) {
    super();

    this.url = url;

    MockEventSource.instances.push(this);
  }
}

beforeEach(() => {
  MockEventSource.instances = [];

  vi.stubGlobal("EventSource", MockEventSource);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("useTradeEvents", () => {
  it("should initially be connecting", () => {
    const { result } = renderHook(() => useTradeEvents(vi.fn()));

    expect(result.current.connectionStatus).toBe("CONNECTING");
  });

  it("should update status when connected", () => {
    const onTradeChanged = vi.fn();

    const { result } = renderHook(() => useTradeEvents(onTradeChanged));

    const source = MockEventSource.instances[0];

    act(() => {
      source.onopen?.();
    });

    expect(result.current.connectionStatus).toBe("CONNECTED");

    expect(onTradeChanged).toHaveBeenCalledTimes(1);
  });

  it("should trigger callback when a trade event arrives", () => {
    const onTradeChanged = vi.fn();

    renderHook(() => useTradeEvents(onTradeChanged));

    const source = MockEventSource.instances[0];

    act(() => {
      source.dispatchEvent(new Event("trades-changed"));
    });

    expect(onTradeChanged).toHaveBeenCalledTimes(1);
  });

  it("should update status when disconnected", () => {
    const onTradeChanged = vi.fn();

    const { result } = renderHook(() => useTradeEvents(onTradeChanged));

    const source = MockEventSource.instances[0];

    act(() => {
      source.onerror?.();
    });

    expect(result.current.connectionStatus).toBe("DISCONNECTED");
  });

  it("should refresh data after reconnection", () => {
    const onTradeChanged = vi.fn();

    const { result } = renderHook(() => useTradeEvents(onTradeChanged));

    const source = MockEventSource.instances[0];

    act(() => {
      source.onopen?.();
    });

    act(() => {
      source.onerror?.();
    });

    act(() => {
      source.onopen?.();
    });

    expect(result.current.connectionStatus).toBe("CONNECTED");

    expect(onTradeChanged).toHaveBeenCalledTimes(2);
  });

  it("should close the connection on unmount", () => {
    const onTradeChanged = vi.fn();

    const { unmount } = renderHook(() => useTradeEvents(onTradeChanged));

    const source = MockEventSource.instances[0];

    unmount();

    expect(source.close).toHaveBeenCalledTimes(1);
  });

  it("should not reconnect when callback remains unchanged", () => {
    const onTradeChanged = vi.fn();

    const { rerender } = renderHook(() => useTradeEvents(onTradeChanged));

    rerender();

    expect(MockEventSource.instances).toHaveLength(1);
  });
});
