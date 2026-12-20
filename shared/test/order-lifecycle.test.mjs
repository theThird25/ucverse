import test from "node:test";
import assert from "node:assert/strict";
import {
  canContinuePayment,
  getCurrentTrackingStep,
  getOrderTrackingSteps,
} from "../src/order-lifecycle.ts";

test("tracking maps historical states to the correct fulfillment step", () => {
  const pickup = { fulfillmentMethod: "PICKUP", status: "PROCESSING" };
  const delivery = { fulfillmentMethod: "DELIVERY", status: "OUT_FOR_DELIVERY" };
  assert.equal(getCurrentTrackingStep(pickup), 2);
  assert.equal(getOrderTrackingSteps(pickup)[3], "READY_FOR_PICKUP");
  assert.equal(getCurrentTrackingStep(delivery), 3);
  assert.equal(getOrderTrackingSteps(delivery)[3], "SHIPPED");
  assert.equal(getCurrentTrackingStep({ ...pickup, status: "CANCELLED" }), -1);
});

test("only pending unpaid or failed online orders show payment continuation", () => {
  const order = { status: "PENDING", paymentMethod: "ONLINE_PAYMENT", paymentStatus: "FAILED" };
  assert.ok(canContinuePayment(order));
  assert.ok(canContinuePayment({ ...order, paymentStatus: "UNPAID" }));
  assert.equal(canContinuePayment({ ...order, paymentStatus: "PAID" }), false);
  assert.equal(canContinuePayment({ ...order, status: "CANCELLED" }), false);
  assert.equal(canContinuePayment({ ...order, paymentMethod: "CASH_ON_PICKUP" }), false);
});
