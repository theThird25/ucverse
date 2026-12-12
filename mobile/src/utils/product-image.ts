import {
    WEB_URL,
} from "@/lib/config";

export function getProductImageUrl(
  image?: string | null
): string | undefined {
  if (!image?.trim()) {
    return undefined;
  }

  const value = image.trim();

  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  if (value.startsWith("/")) {
    return `${WEB_URL}${value}`;
  }

  return `${WEB_URL}/${value}`;
}