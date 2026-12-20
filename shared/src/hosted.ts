export interface HostedResult {
  status: "PAID" | "PENDING" | "CLOSED" | "VERIFYING" | "REVIEW"
    | "EXPIRED" | "CANCELLED" | "NOT_STARTED" | "RETRYABLE" | "CONFIGURATION" | "DECLINED" | "UNAVAILABLE";
  checkoutUrl: string | null;
}

export function hostedMessage(status: HostedResult["status"]) {
  switch (status) {
    case "UNAVAILABLE": return "Checkout unavailable. Refresh the order and check payment before continuing.";
    case "CONFIGURATION": return "The provider rejected the checkout settings. Contact the store with your order reference. Retry after the settings are corrected.";
    case "NOT_STARTED": return "Checkout has not started. Open checkout to continue.";
    case "RETRYABLE": return "No checkout was created. You can safely retry before the order deadline.";
    case "DECLINED": return "Payment declined. Resume the same checkout to try again before the deadline.";
    case "CANCELLED": return "Order cancelled. Do not pay. Contact the store if you completed a payment.";
    case "EXPIRED": return "The payment window has expired. Do not pay. Contact the store if you already paid.";
    case "PAID": return "Payment verified.";
    case "CLOSED": return "Checkout closed. Check your order before placing another.";
    case "REVIEW": return "Payment needs administrator review. Do not pay again.";
    case "VERIFYING": return "Verification pending. Check again or contact the store with your order reference. Do not pay again.";
    case "PENDING": return "No confirmed payment yet. If you cancelled or the card was declined, resume the same checkout before the deadline.";
  }
}

export function canOpenHosted(status: HostedResult["status"] | undefined, review?: boolean) {
  if (!status) return !review;
  return ["PENDING", "DECLINED", "RETRYABLE", "CONFIGURATION", "NOT_STARTED"].includes(status);
}

export function hostedFailure(error: unknown): HostedResult["status"] {
  const status = (error as { status?: number } | null)?.status;
  return status && [400, 401, 403, 404, 409, 422].includes(status) ? "UNAVAILABLE" : "VERIFYING";
}

export function checkoutDestination(result: HostedResult) {
  const url = result.checkoutUrl;
  if ((result.status !== "PENDING" && result.status !== "DECLINED") || !url ||
      !/^https:\/\/checkout\.paymongo\.com\/[A-Za-z0-9_-]+(?:#[A-Za-z0-9_=-]+)?$/.test(url)) {
    throw new Error("Invalid checkout destination.");
  }
  return url;
}
