import {
    publicApiRequest,
} from "@/services/api.service";

import type {
    LocationOption,
} from "@/types/location.types";

async function fetchLocations(
  endpoint: string,
  signal?: AbortSignal
): Promise<LocationOption[]> {
  const response = await publicApiRequest<
    LocationOption[] | { data: LocationOption[] }
  >(`/psgc${endpoint}`, signal);

  const locations = Array.isArray(response)
    ? response
    : response.data;

  return locations
    .map((item) => ({
      code: item.code,
      name: item.name,
    }))
    .sort((a, b) =>
      a.name.localeCompare(b.name)
    );
}

export const locationService = {
  getRegions(signal?: AbortSignal) {
    return fetchLocations(
      "/regions",
      signal
    );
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