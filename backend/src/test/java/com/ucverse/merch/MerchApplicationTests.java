package com.ucverse.merch;

import com.google.cloud.firestore.*;
import com.google.api.core.ApiFutures;
import com.google.firebase.FirebaseApp;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseToken;
import com.ucverse.merch.service.VerificationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.util.Map;

import static org.mockito.Mockito.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
class MerchApplicationTests {
    @MockitoBean com.ucverse.merch.service.PaymentExpirationService expiration;
    @MockitoBean FirebaseApp firebaseApp;
    @MockitoBean FirebaseAuth firebaseAuth;
    @MockitoBean Firestore firestore;
    @MockitoBean VerificationService verification;

    private MockMvc api;

    @BeforeEach
    void configure(@Autowired WebApplicationContext context) {
        api = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    }

    private void signIn(boolean admin, boolean verified) throws Exception {
        FirebaseToken token = mock(FirebaseToken.class);
        when(token.getUid()).thenReturn("test-user");
        when(token.getClaims()).thenReturn(Map.of("admin", admin));
        when(token.isEmailVerified()).thenReturn(verified);
        when(firebaseAuth.verifyIdToken("test-token", true)).thenReturn(token);
    }

    @Test
    void apiContractMatchesControllers(@Autowired WebApplicationContext context) throws Exception {
        new OpenApiContract().write(context.getBean("requestMappingHandlerMapping",
                org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping.class));
    }

    @Test
    void guestAndMalformedAuthorizationReturn401() throws Exception {
        api.perform(get("/api/v1/orders")).andExpect(status().isUnauthorized());
        api.perform(get("/api/v1/orders").header("Authorization", "Bearer "))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void customerCanReadEligibilityButCannotManageOrders() throws Exception {
        signIn(false, true);
        api.perform(get("/api/v1/verification/eligibility").header("Authorization", "Bearer test-token"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.canDeliver").value(false));
        api.perform(get("/api/v1/admin/orders").header("Authorization", "Bearer test-token"))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminCannotUseCustomerCheckout() throws Exception {
        signIn(true, true);
        api.perform(post("/api/v1/orders").header("Authorization", "Bearer test-token"))
                .andExpect(status().isForbidden());
        verifyNoInteractions(firestore);
    }

    @Test
    void unverifiedCustomerCannotCreateOrders() throws Exception {
        signIn(false, false);
        api.perform(post("/api/v1/orders").header("Authorization", "Bearer test-token")
                .contentType("application/json").content("""
                        {"checkoutId":"test","fulfillmentMethod":"PICKUP","paymentMethod":"CASH_ON_PICKUP",
                         "fullName":"Test Customer","contactNumber":"09170000000"}
                        """)).andExpect(status().isForbidden());
        verifyNoInteractions(firestore);
    }
    @Test
    void nonStudentCannotUseDelivery() throws Exception {
        signIn(false, true);
        api.perform(post("/api/v1/orders").header("Authorization", "Bearer test-token")
                .contentType("application/json").content(delivery("ONLINE_PAYMENT")))
                .andExpect(status().isForbidden()).andExpect(jsonPath("$.message").isNotEmpty());
        verifyNoInteractions(firestore);
    }

    @Test
    void verifiedStudentStillCannotPayCashForDelivery() throws Exception {
        signIn(false, true);
        when(verification.canDeliver(any())).thenReturn(true);
        api.perform(post("/api/v1/orders").header("Authorization", "Bearer test-token")
                .contentType("application/json").content(delivery("CASH_ON_PICKUP")))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.message").value("Delivery requires online payment."));
        verifyNoInteractions(firestore);
    }

    private String delivery(String method) {
        return """
                {"checkoutId":"test","fulfillmentMethod":"DELIVERY","paymentMethod":"%s",
                 "fullName":"Test Customer","contactNumber":"09170000000","deliveryAddress":"Test address"}
                """.formatted(method);
    }

    @Test
    void adminCannotStoreZeroPrice() throws Exception {
        signIn(true, true);
        api.perform(post("/api/v1/admin/products").header("Authorization", "Bearer test-token")
                .contentType("application/json").content("""
                        {"name":"Test","description":"Test","category":"apparel","priceCentavos":0,
                         "image":"/images/test.png","images":[],"sizes":["M"],"isActive":true,"isFeatured":false}
                        """)).andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.fields.priceCentavos").exists());
        verifyNoInteractions(firestore);
    }

    @Test
    void adminCannotStoreNegativeOrFractionalStock() throws Exception {
        signIn(true, true);
        for (String quantity : new String[]{"-1", "1.5"}) {
            api.perform(post("/api/v1/admin/inventory/adjustments").header("Authorization", "Bearer test-token")
                    .contentType("application/json").content("""
                        {"productId":"test","size":"M","operation":"STOCK_IN","reason":"Test","quantity":%s}
                        """.formatted(quantity))).andExpect(status().is(quantity.equals("-1") ? 422 : 400));
        }
        verifyNoInteractions(firestore);
    }

    @Test
    void cashCannotBeSimulatedAndCustomerCannotConfirmIt() throws Exception {
        signIn(false, true);
        api.perform(post("/api/v1/orders/test/payments/simulate").header("Authorization", "Bearer test-token")
                .contentType("application/json").content("""
                        {"requestId":"request","provider":"CASH","outcome":"SUCCESS"}
                        """)).andExpect(status().isBadRequest());
        api.perform(post("/api/v1/admin/orders/test/payments/confirm-cash").header("Authorization", "Bearer test-token"))
                .andExpect(status().isForbidden());
        verifyNoInteractions(firestore);
    }
    @Test
    void foreignOrderLooksLikeMissingOrder() throws Exception {
        signIn(false, true);
        var collection = mock(CollectionReference.class);
        var document = mock(DocumentReference.class);
        var foreign = mock(DocumentSnapshot.class);
        var missing = mock(DocumentSnapshot.class);
        when(firestore.collection("orders")).thenReturn(collection);
        when(collection.document("sample")).thenReturn(document);
        when(foreign.exists()).thenReturn(true);
        when(foreign.getString("customerId")).thenReturn("someone-else");
        when(document.get()).thenReturn(ApiFutures.immediateFuture(foreign))
                .thenReturn(ApiFutures.immediateFuture(missing));
        for (int i = 0; i < 2; i++) {
            api.perform(get("/api/v1/orders/sample").header("Authorization", "Bearer test-token"))
                    .andExpect(status().isNotFound()).andExpect(jsonPath("$.message").value("Order not found."))
                    .andExpect(jsonPath("$.customerId").doesNotExist());
        }
    }

    @Test
    void checkoutRejectsChangedAccount() throws Exception {
        signIn(false, true);
        api.perform(post("/api/v1/orders").header("Authorization", "Bearer test-token")
                .contentType("application/json").content("""
                    {"checkoutId":"same-bag","customerId":"other","paymentMethod":"CASH_ON_PICKUP",
                     "fulfillmentMethod":"PICKUP","fullName":"Test Customer","contactNumber":"09170000000"}
                    """)).andExpect(status().isConflict());
        verifyNoInteractions(firestore);
    }

    @Test
    void deliveryRequiresAddress() throws Exception {
        signIn(false, true);
        when(verification.canDeliver(any())).thenReturn(true);
        api.perform(post("/api/v1/orders").header("Authorization", "Bearer test-token")
                .contentType("application/json").content(delivery("ONLINE_PAYMENT").replace("Test address", " ")))
                .andExpect(status().isBadRequest());
        verifyNoInteractions(firestore);
    }

    @Test
    void untrustedOriginCannotPreflightCheckout() throws Exception {
        api.perform(options("/api/v1/orders").header("Origin", "https://untrusted.invalid")
                .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isForbidden());
    }

    @Test
    void unauthenticatedCustomerCanBrowseCatalogWithoutAccount() throws Exception {
        var products = mock(CollectionReference.class);
        var query = mock(Query.class);
        var result = mock(QuerySnapshot.class);
        when(firestore.collection("products")).thenReturn(products);
        when(products.whereEqualTo("isActive", true)).thenReturn(query);
        when(query.get()).thenReturn(ApiFutures.immediateFuture(result));
        when(result.getDocuments()).thenReturn(java.util.List.of());
        api.perform(get("/api/v1/products")).andExpect(status().isOk()).andExpect(content().json("[]"));
    }
}
