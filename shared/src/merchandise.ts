export const demoShirtImage = "/images/products/uc-tshirt.png";

// Resolve old order snapshots at display time without changing the saved order.
export function productImagePath(image?: string | null, productId?: string) {
  const fallback = productId === "demo-shirt" ? demoShirtImage : undefined;
  const value = typeof image === "string" ? image.trim() : "";
  if (!value || /[\\\u0000-\u001f]/.test(value) || value.startsWith("//")) return fallback;
  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value);
      return url.hostname && !url.username && !url.password ? value : fallback;
    } catch {
      return fallback;
    }
  }
  if (/^[a-z][a-z\d+.-]*:/i.test(value) || /(?:^|\/)\.\.(?:\/|$)/.test(value)) return fallback;
  const path = value.replace(/^\.\//, "").replace(/^\//, "");
  if (/^(?:images\/products\/)?uc-tshirt\.png$/i.test(path)) return demoShirtImage;
  return path && !path.startsWith("/") ? "/" + path : fallback;
}

export function itemLabel(count: number) {
  return count + (count === 1 ? " item" : " items");
}

export function normalizeMobile(value: string) {
  return value.replace(/[()\s-]/g, "");
}

export function validMobile(value: string) {
  return /^(?:09|\+639)\d{9}$/.test(normalizeMobile(value));
}
