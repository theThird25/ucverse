# PayMongo Test Mode and reconciliation

Follow [manual acceptance](MANUAL_ACCEPTANCE.md) for all PowerShell commands, emulator startup, private key entry and the expected outcomes. No credentials are needed for the simulator or automated suite. Use a separate private terminal for the hosted backend. Do not put payment secrets in Vite or Expo variables.

## Scope

SIMULATED is the default. It offers card, GCash, Maya and a QR containing only UCVERSE DEMO ONLY. Local scanning cannot settle an order. Cash requires eligible pickup and administrator confirmation. Legacy online orders with no processor use the simulator. New online orders store SIMULATED or PAYMONGO_TEST at creation. Never use the simulator to settle hosted orders.

PAYMONGO_TEST defaults to card. GCash and Maya stay off until merchant support for Hosted Checkout is verified. Only then may a maintainer add gcash or paymaya to PAYMONGO_PAYMENT_METHODS alongside card and separately list the verified identifiers in PAYMONGO_VERIFIED_WALLETS. Both settings are comma-separated. The verification list is an operator assertion, not an automatic merchant capability check. Keep the same settings while reconciling sessions. The simulator and hosted credentials are separate. QR Ph, new direct Maya processing, live mode and refunds are excluded.

## Audit and API

- Creation follows the [v2 checkout reference](https://docs.paymongo.com/reference/create_checkout_sessions_2) and [hosted checkout guide](https://docs.paymongo.com/docs/payment-channels-hosted-checkout). The server uses secret-key Basic authentication, a four-second connection limit and ten-second request timeout. The aggregate PHP line amount comes from the saved server total in integer centavos. The request includes the order reference and an opaque attempt identifier in metadata.
- Both browser returns go to the configured trusted web origin under /account/orders. Neither changes payment status. Clients validate the checkout host before opening it. The server retrieves [the saved session by ID](https://docs.paymongo.com/reference/get_checkout_sessions) through v1. A paid result requires test flags, matching session and reference, actual allowed payment source, PHP currency, exact integral amount and a unique successful payment ID.
- Customer POST /api/v1/orders/{orderId}/payments/hosted creates or resumes the one reserved session. POST /api/v1/orders/{orderId}/payments/reconcile retrieves it without creating one. Email and ownership checks apply. Payment history records successful transactions and their actual channel. The hosted attempt record tracks reservation and review separately.
- Administrator POST /api/v1/admin/orders/{orderId}/payments/reconcile performs a fresh lookup. POST /api/v1/admin/orders/{orderId}/payments/recover takes a sessionId from the test dashboard. It cannot mark an order paid by assertion. A missing original ID requires the provider to echo the saved ucverse_attempt metadata. For a paid session, all successful payment evidence is required. An active unpaid session can be linked for resumption only after validating the reference, attempt, test mode, allowed methods, destination and the original single PHP line amount and quantity. Linking it cannot settle the order.
- Optional POST /api/v1/payments/paymongo/webhook stays off by default. Enabling it requires PAYMONGO_WEBHOOK_ENABLED=true, PAYMONGO_TEST and a separate PAYMONGO_WEBHOOK_SECRET. The handler follows the [signature guide](https://docs.paymongo.com/docs/developer-tools-webhook-setup-management), verifies HMAC-SHA256 over the timestamp, period and unmodified bytes, checks te in constant time, rejects live events and uses a five-minute tolerance. The event triggers retrieval. hostedEvents deduplicates acknowledged events and the transaction prevents duplicate payments across concurrent deliveries. No tunnel or webhook registration is needed for localhost checks.

## Diagnostic guide

The [v2 creation response](https://docs.paymongo.com/reference/create_checkout_sessions_2) need only supply the session type, ID, test flag and trusted checkout destination. The order reference is sent in the POST body but may be absent from the receipt. The [retrieval response](https://docs.paymongo.com/reference/get_checkout_sessions) must match the saved session and reference for reconciliation. A browser return is never proof of payment.

Use only the structured **hosted reference=** lines. RESERVE shows local eligibility and attempt state. CREATE, RETRIEVE or RECOVER shows the provider status and mapping outcome. PERSIST confirms the Firestore write. HTTP status 0 means that stage has no provider HTTP status to report. A successful CREATE mapping alone does not confirm a write. No raw error details, payment URLs, session identifiers, credentials or headers should be shared.

Checking before the first attempt returns NOT_STARTED. A legacy reservation without a session or trustworthy rejection remains VERIFYING. A definite connection failure before transmission or an explicit recognized rejection permits an intentional retry under a new attempt identifier, with the previous reservation archived. Configuration failures must be fixed first. An uncertain response, timeout, live-mode response, unrecognized error or storage failure never grants permission for replacement. A declined payment can resume the same active checkout if the provider permits it.

## Recovery and inventory

Firestore reserves hostedAttempts by order ID before calling the external service. Concurrent requests reuse the stored session or report verification pending. Ambiguous timeouts, lost responses and missing evidence never trigger replacement creation. Reopen an existing checkout only while eligible. If PayMongo no longer permits it, use administrator review. This implementation does not remotely cancel a provider session.

If creation returned no usable session ID, locate the original session using the order reference in Test Mode. Use Verify original session only for that session. A signed paid event can also locate a unique reservation by reference. If metadata is missing or the ID cannot be found, leave the attempt unresolved and investigate manually. No automatic refund or replacement is attempted.

The original 30-minute deadline remains authoritative. Scheduled scans expire unpaid reservations even when a checkout response is lost. Cancellation and inventory restoration are transactional. Closed hosted attempts are flagged for review. Late evidence never reopens a cancelled order. Administrator checks or verified events are needed to detect payments after closure. A gateway outage may delay scheduled scans of other orders. Cash pickup does not expire this way.

## Acceptance still required

The automated suite uses mocked HTTP and isolated Firebase. Verify the actual merchant response shape, [approved and declined test cases](https://docs.paymongo.com/docs/payment-acceptance-testing), wallet eligibility, native return flow and signed delivery separately. Confirm academic acceptance of the card-first scope and the manual review process. Preserve the original SRS.
