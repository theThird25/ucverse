
import { withRequestTimeout } from "./request-timeout";

const API_URL = (
  import.meta.env.VITE_API_URL ||
  "http://localhost:8080/api/v1"
).replace(/\/+$/, "");

export class PublicApiError extends Error {
  readonly status: number;

  constructor(
    message: string,
    status: number
  ) {
    super(message);

    this.name = "PublicApiError";
    this.status = status;
  }
}

export async function publicApiRequest<T>(
  endpoint: string,
  signal?: AbortSignal
): Promise<T> {
  return withRequestTimeout(signal, active => fetchPublic<T>(endpoint, active));
}

async function fetchPublic<T>(endpoint: string, signal: AbortSignal): Promise<T> {
  const path = endpoint.startsWith("/")
    ? endpoint
    : `/${endpoint}`;

  const response = await fetch(
    `${API_URL}${path}`,
    {
      method: "GET",

      headers: {
        Accept: "application/json",
      },

      signal,
    }
  );

  if (!response.ok) {
    throw new PublicApiError(
      `Unable to retrieve data (${response.status}).`,
      response.status
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}
