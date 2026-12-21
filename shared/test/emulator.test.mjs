import test from "node:test";
import assert from "node:assert/strict";
import { emulatorSettings } from "../src/emulator.ts";

test("local Auth, API and checkout returns use the same isolated host", () => {
  const project = "demo-ucverse-local";
  for (const host of ["127.0.0.1", "10.0.2.2"]) {
    const settings = emulatorSettings(project, host);
    assert.equal(settings.firebase.projectId, project);
    assert.equal(settings.authUrl, `http://${host}:9099`);
    assert.equal(settings.apiUrl, `http://${host}:8080/api/v1`);
    assert.equal(settings.webUrl, `http://${host}:5173`);
  }
});

test("invalid emulator settings fail before remote configuration can be used", () => {
  assert.equal(emulatorSettings(undefined), null);
  for (const project of ["", "production", "demo-"]) {
    assert.throws(() => emulatorSettings(project), /Invalid local emulator/);
  }
  assert.throws(() => emulatorSettings("demo-ucverse-local", "example.org"), /Invalid local emulator/);
});
