import { test } from "node:test";
import assert from "node:assert/strict";
import { parseProgress, serializeProgress } from "../src/store.js";

const VALID = `{
  "title": "Structure",
  "entries": [
    { "name": "Deque", "percent": 100 },
    { "name": "Heaps", "percent": 0 }
  ]
}`;

test("parses a valid progress file", () => {
  assert.deepEqual(parseProgress(VALID), {
    title: "Structure",
    entries: [
      { name: "Deque", percent: 100 },
      { name: "Heaps", percent: 0 },
    ],
  });
});

test("rejects text that is not valid JSON", () => {
  assert.throws(() => parseProgress("{ not json"), { message: "Progress file is not valid JSON" });
});

test("rejects a root value that is not an object", () => {
  assert.throws(() => parseProgress("[]"), { message: "Progress file must contain an object" });
  assert.throws(() => parseProgress("null"), { message: "Progress file must contain an object" });
  assert.throws(() => parseProgress("42"), { message: "Progress file must contain an object" });
});

test("rejects a missing or non-string title", () => {
  assert.throws(() => parseProgress('{"entries": []}'), { message: "Title must be a string" });
  assert.throws(() => parseProgress('{"title": 1, "entries": []}'), { message: "Title must be a string" });
});

test("rejects entries that are not an array", () => {
  assert.throws(() => parseProgress('{"title": "Feature"}'), { message: "Entries must be an array" });
  assert.throws(() => parseProgress('{"title": "Feature", "entries": {}}'), { message: "Entries must be an array" });
});

test("rejects an entry with the wrong shape", () => {
  const message = "Each entry must have a name (string) and a percent (number)";

  assert.throws(() => parseProgress('{"title": "Feature", "entries": [{"name": "Deque"}]}'), { message });
  assert.throws(() => parseProgress('{"title": "Feature", "entries": [{"name": 1, "percent": 50}]}'), { message });
  assert.throws(() => parseProgress('{"title": "Feature", "entries": ["Deque"]}'), { message });
});

test("serializes with two-space indentation and a final newline", () => {
  const text = serializeProgress({ title: "Feature", entries: [{ name: "Deque", percent: 100 }] });

  assert.equal(
    text,
    '{\n  "title": "Feature",\n  "entries": [\n    {\n      "name": "Deque",\n      "percent": 100\n    }\n  ]\n}\n',
  );
});

test("serialize and parse are inverse operations", () => {
  const data = {
    title: "Feature",
    entries: [
      { name: "Deque", percent: 100 },
      { name: "Heaps", percent: 0 },
    ],
  };

  assert.deepEqual(parseProgress(serializeProgress(data)), data);
});
