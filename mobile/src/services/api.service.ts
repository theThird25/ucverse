import {
    auth,
} from "@/lib/firebase";

import {
    API_URL,
} from "@/lib/config";

export class ApiError extends Error {
  readonly status: number;

  constructor(
    message: string,
    status: number
  ) {
    super(message);

    this.name = "ApiError";
    this.status = status;
  }
}

interface ApiOptions extends RequestInit {
  authenticated?: boolean;
}

async function request<T>(
  endpoint: string,
  options: ApiOptions = {}
): Promise<T> {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  const caller = options.signal;
  if (caller?.aborted) cancel();
  else caller?.addEventListener("abort", cancel, { once: true });

  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new ApiError("The request timed out. Check your connection and retry.", 0));
      cancel();
    }, 9000); // Leave time for the UI to show the error within ten seconds.
  });

  try {
    return await Promise.race([
      sendRequest<T>(endpoint, { ...options, signal: controller.signal }),
      deadline,
    ]);
  } finally {
    clearTimeout(timer);
    caller?.removeEventListener("abort", cancel);
  }
}

async function sendRequest<T>(endpoint: string, options: ApiOptions): Promise<T> {
  const {
    authenticated = true,
    ...requestOptions
  } = options;

  const headers = new Headers(
    requestOptions.headers
  );

  headers.set(
    "Accept",
    "application/json"
  );

  if (requestOptions.body) {
    headers.set(
      "Content-Type",
      "application/json"
    );
  }

  const user = authenticated ? auth.currentUser : null;
  let token: string | undefined;
  if (authenticated) {

    if (!user) {
      throw new ApiError(
        "Please sign in first.",
        401
      );
    }

    token = await user.getIdToken();
    if (requestOptions.signal?.aborted || auth.currentUser !== user) {
      throw new ApiError("The request was interrupted. Please retry.", 0);
    }

    headers.set(
      "Authorization",
      `Bearer ${token}`
    );
  }

  const path = endpoint.startsWith("/")
    ? endpoint
    : `/${endpoint}`;

  let response: Response;

  try {
    response = await fetch(
      `${API_URL}${path}`,
      {
        ...requestOptions,
        headers,
      }
    );
  } catch (error) {
    if (
      requestOptions.signal?.aborted
    ) {
      throw error;
    }

    throw new ApiError(
      "Unable to connect to the UCverse server. Check your internet connection and backend.",
      0
    );
  }

  function checkSession() {
    if (user && auth.currentUser !== user) throw new ApiError("Your session changed.", 401);
  }
  checkSession();
  if (!response.ok) {
    if (response.status === 401 && user && await user.getIdToken() === token && auth.currentUser === user) {
      await auth.signOut();
    }
    let message =
      `API request failed (${response.status}).`;

    try {
      const data = await response.json();

      if (
        typeof data.message === "string" &&
        data.message.trim()
      ) {
        message = data.message;
      } else if (
        typeof data.detail === "string" &&
        data.detail.trim()
      ) {
        message = data.detail;
      }
    } catch {
      // Keep the default error message.
    }

    throw new ApiError(
      message,
      response.status
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  checkSession();

  if (!text.trim()) {
    return undefined as T;
  }

  return JSON.parse(text) as T;
}

export function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  return request<T>(endpoint, {
    ...options,
    authenticated: true,
  });
}

export function publicApiRequest<T>(
  endpoint: string,
  signal?: AbortSignal
): Promise<T> {
  return request<T>(endpoint, {
    method: "GET",
    authenticated: false,
    signal,
  });
}