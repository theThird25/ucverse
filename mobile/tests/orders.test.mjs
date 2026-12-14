import test from "node:test";
import assert from "node:assert/strict";
import {
  canCancelOrder, canContinuePayment, formatOrderStatus, getOrderTrackingSteps,
} from "../src/utils/order-lifecycle.ts";

const pending = { status: "PENDING", paymentMethod: "ONLINE_PAYMENT", paymentStatus: "FAILED" };

test("failed online payments allow retry and eligible cancellation", () => {
  assert.ok(canContinuePayment(pending));
  assert.ok(canCancelOrder(pending));
  assert.equal(canContinuePayment({ ...pending, paymentMethod: "CASH_ON_PICKUP" }), false);
});

test("paid or closed orders block both actions", () => {
  for (const state of [{ paymentStatus: "PAID" }, { status: "CANCELLED" },
    { status: "COMPLETED" }, { status: "CONFIRMED" }]) {
    assert.equal(canCancelOrder({ ...pending, ...state }), false);
    assert.equal(canContinuePayment({ ...pending, ...state }), false);
  }
});

test("tracking distinguishes delivery and pickup including legacy status", () => {
  assert.equal(getOrderTrackingSteps({ fulfillmentMethod: "PICKUP" })[3], "READY_FOR_PICKUP");
  assert.equal(getOrderTrackingSteps({ fulfillmentMethod: "DELIVERY" })[3], "SHIPPED");
  assert.equal(formatOrderStatus("OUT_FOR_DELIVERY"), "Out for Delivery");
  assert.equal(formatOrderStatus("READY_FOR_PICKUP"), "Ready for Pick-up");
});
