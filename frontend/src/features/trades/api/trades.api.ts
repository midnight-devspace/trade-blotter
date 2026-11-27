import type {
  Trade,
  CreateTradeRequest,
  AmendTradeRequest,
} from "../types/trade.types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const TRADES_URL = `${API_BASE_URL}/trades`;

export async function getTrades(signal?: AbortSignal): Promise<Trade[]> {
  const response = await fetch(TRADES_URL, {
    signal,
  });

  return handleResponse<Trade[]>(response);
}

export async function createTrade(request: CreateTradeRequest): Promise<Trade> {
  const response = await fetch(TRADES_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  return handleResponse<Trade>(response);
}

export async function amendTrade(
  id: string,
  request: AmendTradeRequest,
): Promise<Trade> {
  const response = await fetch(`${TRADES_URL}/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  return handleResponse<Trade>(response);
}

export async function cancelTrade(id: string): Promise<Trade> {
  const response = await fetch(`${TRADES_URL}/${id}/cancel`, {
    method: "PATCH",
  });

  return handleResponse<Trade>(response);
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => null);

    const message = Array.isArray(error?.message)
      ? error.message.join(", ")
      : error?.message;

    throw new Error(message || `Request failed: ${response.status}`);
  }

  return response.json();
}
