import type { LocationOption } from "@/types/location.types";

const BASE_URL = (
  import.meta.env.VITE_PSGC_API_URL || "/psgc"
).replace(/\/$/, "");

async function fetchLocations(
  endpoint: string,
  signal?: AbortSignal
): Promise<LocationOption[]> {
  const url = `${BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    signal,
  });

  if (!response.ok) {
    throw new Error(
      `PSGC request failed: ${response.status} ${response.statusText}`
    );
  }

  const result = await response.json();

  // Support both direct arrays and wrapped responses.
  const items = Array.isArray(result)
    ? result
    : result?.data;

  if (!Array.isArray(items)) {
    console.error("Unexpected PSGC response:", result);

    throw new Error("Invalid PSGC response format.");
  }

  return items
    .map((item) => ({
      code: String(item.code),
      name: String(item.name),
    }))
    .sort((a, b) =>
      a.name.localeCompare(b.name)
    );
}

export const locationService = {
  getRegions(signal?: AbortSignal) {
    return fetchLocations("/regions", signal);
  },

  getProvinces(
    regionCode: string,
    signal?: AbortSignal
  ) {
    return fetchLocations(
      `/regions/${encodeURIComponent(regionCode)}/provinces`,
      signal
    );
  },

  getCitiesByRegion(
    regionCode: string,
    signal?: AbortSignal
  ) {
    return fetchLocations(
      `/regions/${encodeURIComponent(regionCode)}/cities-municipalities`,
      signal
    );
  },

  getCitiesByProvince(
    provinceCode: string,
    signal?: AbortSignal
  ) {
    return fetchLocations(
      `/provinces/${encodeURIComponent(provinceCode)}/cities-municipalities`,
      signal
    );
  },

  getBarangays(
    cityCode: string,
    signal?: AbortSignal
  ) {
    return fetchLocations(
      `/cities-municipalities/${encodeURIComponent(cityCode)}/barangays`,
      signal
    );
  },
};