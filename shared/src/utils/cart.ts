interface Line {
  productId: string;
  size: string;
  quantity: number;
}

// A delayed confirmation can arrive after other sizes or extra units were added.
export function remainingCart(current: Line[], purchased: Line[]): Line[] {
  return current.flatMap((item) => {
    const line = purchased.find((entry) =>
      entry.productId === item.productId && entry.size === item.size
    );
    if (!line) return [item];
    const quantity = item.quantity - line.quantity;
    return quantity > 0 ? [{ ...item, quantity }] : [];
  });
}
