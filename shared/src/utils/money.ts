export function isValidCentavos(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 0;
}

export function centavosToPesos(centavos: number): number {
  if (!isValidCentavos(centavos)) {
    throw new Error("Invalid centavo amount.");
  }

  return centavos / 100;
}

export function formatMoney(centavos: number): string {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(centavosToPesos(centavos));
}
