export function isValidCentavos(
  value: number
): boolean {
  return (
    Number.isSafeInteger(value) &&
    value >= 0
  );
}

export function pesosToCentavos(
  pesos: number
): number {
  if (
    !Number.isFinite(pesos) ||
    pesos < 0
  ) {
    throw new Error("Invalid peso amount.");
  }

  const centavos = Math.round(pesos * 100);

  if (!isValidCentavos(centavos)) {
    throw new Error("Invalid centavo amount.");
  }

  return centavos;
}

export function centavosToPesos(
  centavos: number
): number {
  if (!isValidCentavos(centavos)) {
    throw new Error("Invalid centavo amount.");
  }

  return centavos / 100;
}

export function formatMoney(
  centavos: number
): string {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(
    centavosToPesos(centavos)
  );
}

export function calculateLineTotal(
  unitPriceCentavos: number,
  quantity: number
): number {
  if (
    !isValidCentavos(unitPriceCentavos) ||
    !Number.isSafeInteger(quantity) ||
    quantity <= 0
  ) {
    throw new Error(
      "Invalid price or quantity."
    );
  }

  const total =
    unitPriceCentavos * quantity;

  if (!isValidCentavos(total)) {
    throw new Error("Invalid line total.");
  }

  return total;
}