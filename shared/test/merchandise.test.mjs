import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { demoShirtImage, productImagePath, validMobile, itemLabel } from "../src/merchandise.ts";

test("demo snapshot resolves to a case-exact PNG even when the image field was empty", () => {
  const folder = new URL("../../web/public/images/products/", import.meta.url);
  const name = demoShirtImage.split("/").pop();
  assert.ok(readdirSync(folder).includes(name));
  assert.equal(readFileSync(new URL(name, folder)).subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  for (const value of [undefined, "", "  ", "UC-TSHIRT.PNG", "images/products/uc-tshirt.png"]) {
    assert.equal(productImagePath(value, "demo-shirt"), demoShirtImage);
  }
  assert.equal(productImagePath("", "another-product"), undefined);
});

test("reject invalid sources and preserve valid remote and relative images", () => {
  for (const value of [null, 123, "javascript:void(0)", "//invalid", "https://", "../file.png"]) {
    assert.equal(productImagePath(value), undefined);
  }
  assert.equal(productImagePath("images/products/uc-cap.png"), "/images/products/uc-cap.png");
  assert.equal(productImagePath("https://example.test/photo.png"), "https://example.test/photo.png");
});

test("quantity labels and mobile number formats match checkout requirements", () => {
  assert.equal(itemLabel(0), "0 items");
  assert.equal(itemLabel(1), "1 item");
  assert.equal(itemLabel(2), "2 items");
  for (const phone of ["09000000000", "0900 000 0000", "(+63) 900-000-0000"]) {
    assert.equal(validMobile(phone), true);
  }
  for (const phone of ["", "0900000000", "+6309000000000", "0900ABC0000"]) {
    assert.equal(validMobile(phone), false);
  }
});
