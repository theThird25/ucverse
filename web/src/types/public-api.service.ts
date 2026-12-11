
const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:8080/api/v1";

export async function publicApiRequest<T>(
  endpoint: string,
  signal?: AbortSignal
): Promise<T> {

  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      method: "GET",

      headers: {
        Accept: "application/json",
      },

      signal,
    }
  );

  if (!response.ok) {

    throw new Error(
      `Unable to retrieve data (${response.status}).`
    );
  }

  return response.json() as Promise<T>;
}
