import { useEffect, useState } from "react";
import type { ConnectionStatus } from "../types/trade-event.types";

const EVENTS_URL = `${import.meta.env.VITE_API_BASE_URL}/trades/events`;

export function useTradeEvents(onTradeChanged: () => void) {
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>("CONNECTING");

  useEffect(() => {
    const eventSource = new EventSource(EVENTS_URL);

    eventSource.onopen = () => {
      setConnectionStatus("CONNECTED");

      onTradeChanged();
    };

    eventSource.onerror = () => {
      setConnectionStatus("DISCONNECTED");
    };

    eventSource.addEventListener("trades-changed", () => {
      onTradeChanged();
    });

    return () => {
      eventSource.close();
    };
  }, [onTradeChanged]);

  return {
    connectionStatus,
  };
}
