# Cleanup and payment change inventory

The first inventory covers the earlier cleanup. The follow-up inventory below covers changes made during emulator verification. The pre-existing root AGENTS.md changes were preserved. The original SRS is unchanged.

## Removed files

Seven zero-byte placeholders had no imports. Nine files supplied an unused demo catalogue, hook and sample admin views. Four obsolete service modules lived under types. Live storefront queries, report components, product image helpers and active service modules remain. The web package no longer lists clsx or tailwind-merge directly. Class variance authority still requires clsx transitively.

- web/src/components/admin/DataTable.tsx
- web/src/components/admin/InventoryAlerts.tsx
- web/src/components/admin/RecentOrders.tsx
- web/src/components/admin/SalesChart.tsx
- web/src/components/admin/StatusBadge.tsx
- web/src/components/admin/orders/OrderDetails.tsx
- web/src/components/admin/orders/OrderStatus.tsx
- web/src/components/common/ErrorState.tsx
- web/src/components/common/LoadingState.tsx
- web/src/data/admin.ts
- web/src/data/categories.ts
- web/src/data/orders.ts
- web/src/data/product.ts
- web/src/hooks/useProducts.ts
- web/src/services/product.service.ts
- web/src/types/customer.service.ts
- web/src/types/inventory.service.ts
- web/src/types/product.service.ts
- web/src/types/public-api.service.ts
- web/src/types/verification.types.ts

## Modified files

- README.md
- backend/src/main/java/com/ucverse/merch/controllers/AdminPaymentController.java
- backend/src/main/java/com/ucverse/merch/controllers/PaymentController.java
- backend/src/main/java/com/ucverse/merch/dto/OrderResponse.java
- backend/src/main/java/com/ucverse/merch/model/PaymentProvider.java
- backend/src/main/java/com/ucverse/merch/repository/OrderRepository.java
- backend/src/main/java/com/ucverse/merch/repository/PaymentRepository.java
- backend/src/main/java/com/ucverse/merch/security/SecurityConfig.java
- backend/src/main/java/com/ucverse/merch/service/PaymentExpirationService.java
- backend/src/main/java/com/ucverse/merch/service/PaymentService.java
- backend/src/test/java/com/ucverse/merch/OpenApiContract.java
- docs/IMPLEMENTATION_PROGRESS.md
- docs/openapi.json
- mobile/src/screens/account/OrderDetailsScreen.tsx
- mobile/src/screens/checkout/OrderConfirmationScreen.tsx
- mobile/src/screens/checkout/SimulatedPaymentScreen.tsx
- mobile/src/services/payment.service.ts
- mobile/src/types/order.types.ts
- mobile/src/types/payment.types.ts
- web/package-lock.json
- web/package.json
- web/src/components/auth/registration/PersonalInformationStep.tsx
- web/src/components/checkout/PaymentSelector.tsx
- web/src/components/common/Footer.tsx
- web/src/components/fulfillment/AdminFulfillmentForm.tsx
- web/src/components/ui/badge.tsx
- web/src/components/ui/button.tsx
- web/src/components/ui/tabs.tsx
- web/src/context/AuthContext.tsx
- web/src/context/CartContext.tsx
- web/src/hooks/useAdminDashboard.ts
- web/src/hooks/useAdminProducts.ts
- web/src/hooks/useAuth.tsx
- web/src/hooks/useCart.ts
- web/src/layouts/AccountLayout.tsx
- web/src/layouts/AdminLayout.tsx
- web/src/layouts/AuthLayout.tsx
- web/src/layouts/CheckoutLayout.tsx
- web/src/pages/admin/AdminCategoriesPage.tsx
- web/src/pages/admin/AdminCustomersPage.tsx
- web/src/pages/admin/AdminOrdersPage.tsx
- web/src/pages/admin/AdminProductsPage.tsx
- web/src/pages/admin/AdminVerificationPage.tsx
- web/src/pages/auth/CompleteProfilePage.tsx
- web/src/pages/checkout/CheckoutPage.tsx
- web/src/pages/checkout/OrderConfirmationPage.tsx
- web/src/pages/checkout/SimulatedPaymentPage.tsx
- web/src/pages/customer/OrderDetailsPage.tsx
- web/src/pages/customer/OrdersPage.tsx
- web/src/pages/customer/ProfilePage.tsx
- web/src/services/payment.service.ts
- web/src/types/payment.types.ts
- web/src/types/server-order.types.ts

## New files

- docs/CLEANUP_REPORT.md
- backend/src/main/java/com/ucverse/merch/controllers/PayMongoWebhookController.java
- backend/src/main/java/com/ucverse/merch/repository/HostedRepository.java
- backend/src/main/java/com/ucverse/merch/service/HostedService.java
- backend/src/main/java/com/ucverse/merch/service/PayMongoClient.java
- backend/src/main/java/com/ucverse/merch/service/PayMongoWebhook.java
- backend/src/test/java/com/ucverse/merch/service/HostedServiceTest.java
- backend/src/test/java/com/ucverse/merch/service/PayMongoClientTest.java
- docs/PAYMONGO_TEST.md
- shared/src/demoQr.ts
- shared/src/hosted.ts
- web/src/components/common/CurrentYear.tsx
- web/src/context/auth-context.ts
- web/src/context/cart-context.ts

## Verification boundary

The corrected baseline used the test profile with loopback emulator endpoints and mocked Firebase beans. The first baseline used catalog-smoke globally and interfered with the scheduler profile test. The corrected baseline passed 39 tests. The initial hosted build passed 52 tests. The follow-up emulator verification passed 58 tests without skips. Maven reported instrumentation and deprecated API warnings. Vite reported large chunks. Mobile has no test script. Docker runtime remains unverified.

## Follow-up verification and cleanup

No additional files were removed. The shared emulator configuration eliminates duplicate web API base URLs. Native and browser Firebase persistence remain separate. Demo setup uses the existing admin-setup dependency. SDK-matched react-native-web and @expo/metro-runtime restore the configured Expo web target. Native dependencies were preserved. Components that could be needed by fulfillment, scheduling, Expo or lazy navigation were retained.

The [manual acceptance guide](MANUAL_ACCEPTANCE.md) covers setup and checks. The [payment guide](PAYMONGO_TEST.md) describes verified recovery and remaining manual work.

### Created during follow-up

- .env.emulator.example
- admin-setup/prepare-demo.cjs
- backend/src/main/resources/application-emulator.properties
- backend/src/test/java/com/ucverse/merch/repository/HostedEmulatorTest.java
- docs/MANUAL_ACCEPTANCE.md
- firebase.json
- mobile/src/lib/firebase.web.ts
- scripts/Local-Test.ps1
- scripts/Verify-Emulators.ps1
- shared/src/emulator.ts
- web/src/lib/runtime.ts

### Modified during follow-up

- .gitignore
- AGENTS.md
- README.md
- backend/src/main/java/com/ucverse/merch/config/FirebaseConfig.java
- backend/src/main/java/com/ucverse/merch/controllers/AdminPaymentController.java
- backend/src/main/java/com/ucverse/merch/dto/OrderResponse.java
- backend/src/main/java/com/ucverse/merch/repository/HostedRepository.java
- backend/src/main/java/com/ucverse/merch/repository/OrderRepository.java
- backend/src/main/java/com/ucverse/merch/service/HostedService.java
- backend/src/main/java/com/ucverse/merch/service/PayMongoClient.java
- backend/src/main/java/com/ucverse/merch/service/PayMongoWebhook.java
- backend/src/main/java/com/ucverse/merch/service/PaymentExpirationService.java
- backend/src/test/java/com/ucverse/merch/service/HostedServiceTest.java
- backend/src/test/java/com/ucverse/merch/service/PayMongoClientTest.java
- backend/src/test/java/com/ucverse/merch/service/PaymentExpirationServiceTest.java
- docs/CLEANUP_REPORT.md
- docs/IMPLEMENTATION_PROGRESS.md
- docs/PAYMONGO_TEST.md
- docs/openapi.json
- mobile/package-lock.json
- mobile/package.json
- mobile/src/lib/config.ts
- mobile/src/lib/firebase.ts
- mobile/src/screens/checkout/SimulatedPaymentScreen.tsx
- mobile/src/types/order.types.ts
- shared/src/hosted.ts
- web/src/lib/firebase.ts
- web/src/pages/admin/AdminOrdersPage.tsx
- web/src/pages/checkout/SimulatedPaymentPage.tsx
- web/src/services/api.service.ts
- web/src/services/payment.service.ts
- web/src/services/public-api.service.ts
- web/src/types/server-order.types.ts
