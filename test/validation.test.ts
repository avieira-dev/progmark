import { test } from "node:test";
import assert from "node:assert/strict";
import { verifyName } from "../src/validation.js";

test("accepts ordinary names", () => {
  const names = ["Deque", "Heaps / Priority Queues", "CLI command (`progmark set`)", "Release v1.0.0"];

  for (const name of names) {
    assert.deepEqual(verifyName(name), [true, ""]);
  }
});

test("rejects empty and blank names", () => {
  for (const name of ["", " ", "   ", "\t"]) {
    assert.deepEqual(verifyName(name), [false, "Entry name cannot be empty"]);
  }
});

test("rejects names that start or end with whitespace", () => {
  for (const name of [" Deque", "Deque ", "\tDeque", "Deque\n"]) {
    assert.deepEqual(verifyName(name), [false, "Entry name cannot start or end with whitespace"]);
  }
});

test("rejects names that would break a table row", () => {
  for (const name of ["A | B", "|", "A\nB", "A\r\nB"]) {
    assert.deepEqual(verifyName(name), [false, 'Entry name cannot contain line breaks or "|"']);
  }
});
