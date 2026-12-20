import { emulatorSettings } from "../../../shared/src/emulator";

export const local = emulatorSettings(import.meta.env.VITE_EMULATOR_PROJECT);
export const API_URL = local?.apiUrl ??
  (import.meta.env.VITE_API_URL || "http://localhost:8080/api/v1").replace(/\/+$/, "");
