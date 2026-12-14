import { withRequestTimeout } from "./request-timeout";
import { auth } from "@/lib/firebase";

const API_URL = (
  import.meta.env.VITE_API_URL ||
  "http://localhost:8080/api/v1"
).replace(/\/+$/, "");

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(
    status: number,
    message: string,
    code?: string
  ) {
    super(message);

    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  return withRequestTimeout(options.signal, signal =>
    sendRequest<T>(endpoint, { ...options, signal })
  );
}

async function sendRequest<T>(endpoint: string, options: RequestInit): Promise<T> {
  const user = auth.currentUser;

  if (!user) {
    throw new ApiError(
      401,
      "Authentication is required."
    );
  }

  const token = await user.getIdToken();

  options.signal?.throwIfAborted();
  if (auth.currentUser !== user) {
    throw new ApiError(
      401,
      "Your authentication session changed."
    );
  }

  const headers = new Headers(options.headers);

  headers.set(
    "Authorization",
    `Bearer ${token}`
  );

  if (
    options.body &&
    !headers.has("Content-Type")
  ) {
    headers.set(
      "Content-Type",
      "application/json"
    );
  }

  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      ...options,
      headers,
    }
  );

  if (auth.currentUser !== user) {
    throw new ApiError(401, "Your authentication session changed.");
  }
  if (!response.ok) {
    if (response.status === 401 && (await user.getIdToken()) === token && auth.currentUser === user) {
      await auth.signOut();
    } else if (response.status === 403 && endpoint.startsWith("/admin/")) {
      // Refresh the route guard's claims without replaying a mutation.
      await user.getIdToken(true);
    }
    let message =
      `API request failed (${response.status}).`;

    let code: string | undefined;

    try {
      const body = await response.json();

      if (typeof body.message === "string") {
        message = body.message;
      }

      if (typeof body.code === "string") {
        code = body.code;
      }
    } catch {
      // Retain the fallback HTTP error.
    }

    throw new ApiError(
      response.status,
      message,
      code
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json() as T;
  if (auth.currentUser !== user) throw new ApiError(401, "Your authentication session changed.");
  return data;
}