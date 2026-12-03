import assert from "node:assert/strict";
import { test } from "node:test";

import { format, passed, toSeries } from "./evaluation.ts";

test("groups rows into one series per chunk size, ordered by k", () => {
  const rows = [
    { chunk_size: 400, k: 2, recall: 1 },
    { chunk_size: 200, k: 1, recall: 0.5 },
    { chunk_size: 400, k: 1, recall: 0.8 },
  ];
  assert.deepEqual(toSeries(rows, "recall"), [
    { name: "200 chars", values: [0.5, null] },
    { name: "400 chars", values: [0.8, 1] },
  ]);
});

test("passing depends on whether the question is answerable", () => {
  const base = { chunk_size: 1, k: 1, question: "q", answer: "a" };
  assert.ok(passed({ ...base, expected: null, abstained: true, correct: false }));
  assert.ok(passed({ ...base, expected: "x", abstained: false, correct: true }));
  assert.ok(!passed({ ...base, expected: "x", abstained: true, correct: false }));
});

test("shows a dash for missing values", () => {
  assert.equal(format(null), "–");
  assert.equal(format(0), "0.00");
});
