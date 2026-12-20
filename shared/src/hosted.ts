export interface HostedResult {
  status: "PAID" | "PENDING" | "CLOSED" | "VERIFYING" | "REVIEW";
  checkoutUrl: string | null;
}

export function hostedMessage(status: HostedResult["status"]) {
  switch (status) {
    case "PAID": return "Payment verified.";
    case "CLOSED": return "Checkout closed. Check your order before placing another.";
    case "REVIEW": return "Payment needs administrator review. Do not pay again.";
    case "VERIFYING": return "Verification pending. Check again or contact the store with your order reference. Do not pay again.";
    case "PENDING": return "No confirmed payment yet. If you cancelled or the card was declined, resume the same checkout before the deadline.";
  }
}

export function checkoutDestination(result: HostedResult) {
  const url = result.checkoutUrl;
  if (result.status !== "PENDING" || !url ||
      !/^https:\/\/checkout\.paymongo\.com\/[A-Za-z0-9_-]+(?:#[A-Za-z0-9_=-]+)?$/.test(url)) {
    throw new Error("Invalid checkout destination.");
  }
  return url;
}
