import type { LocationOption } from "@/types/location.types";

const BASE_URL =
  import.meta.env.VITE_PSGC_API_URL ||
  "https://psgc.cloud/api/v2";

async function fetchLocations(
  endpoint: string,
  signal?: AbortSignal
): Promise<LocationOption[]> {
  const response = await fetch(
    `${BASE_URL}${endpoint}`,
    { signal }
  );

  if (!response.ok) {
    throw new Error("Unable to load locations.");
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data)) {
    throw new Error("Invalid location API response.");
  }

  return (data as LocationOption[]).sort(
    (a, b) => a.name.localeCompare(b.name)
  );
}

export const locationService = {
  getRegions: (signal?: AbortSignal) =>
    fetchLocations("/regions", signal),

  getProvinces: (
    regionCode: string,
    signal?: AbortSignal
  ) =>
    fetchLocations(
      `/regions/${encodeURIComponent(regionCode)}/provinces`,
      signal
    ),

  getCitiesByRegion: (
    regionCode: string,
    signal?: AbortSignal
  ) =>
    fetchLocations(
      `/regions/${encodeURIComponent(regionCode)}/cities-municipalities`,
      signal
    ),

  getCitiesByProvince: (
    provinceCode: string,
    signal?: AbortSignal
  ) =>
    fetchLocations(
      `/provinces/${encodeURIComponent(provinceCode)}/cities-municipalities`,
      signal
    ),

  getBarangays: (
    cityCode: string,
    signal?: AbortSignal
  ) =>
    fetchLocations(
      `/cities-municipalities/${encodeURIComponent(cityCode)}/barangays`,
      signal
    ),
};