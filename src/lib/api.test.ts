import assert from "node:assert/strict";
import { test } from "node:test";

import { askQuestion } from "./api.ts";

function respond(status: number, body: string) {
  globalThis.fetch = async () => new Response(body, { status });
}

test("returns the parsed body", async () => {
  respond(200, '{"answer":"Paris","sources":[]}');
  assert.equal((await askQuestion("q")).answer, "Paris");
});

test("surfaces the backend's error detail", async () => {
  respond(400, '{"detail":"No text found in the file"}');
  await assert.rejects(askQuestion("q"), /No text found/);
});

test("falls back to the status for a non-JSON error", async () => {
  respond(502, "<html>");
  await assert.rejects(askQuestion("q"), /502/);
});

test("explains a network failure", async () => {
  globalThis.fetch = async () => {
    throw new TypeError("fetch failed");
  };
  await assert.rejects(askQuestion("q"), /unreachable/);
});
