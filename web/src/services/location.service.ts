import { publicApiRequest } from "@/services/public-api.service";
import type { LocationOption } from "@/types/location.types";

async function fetchLocations(
  endpoint: string,
  signal?: AbortSignal
): Promise<LocationOption[]> {
  const result = await publicApiRequest<
    LocationOption[] | { data: LocationOption[] }
  >(`/psgc${endpoint}`, signal);

  const items = Array.isArray(result)
    ? result
    : result.data;

  if (!Array.isArray(items)) {
    throw new Error("Invalid address response.");
  }

  return items
    .map((item) => ({
      code: String(item.code),
      name: String(item.name),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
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