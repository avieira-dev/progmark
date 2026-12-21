import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  loadProgress,
  parseProgress,
  saveProgress,
  serializeProgress,
  setPercent,
  type ProgressData,
} from "../src/store.js";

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

async function createTempDirectory(t: TestContext): Promise<string> {
  const directory = await mkdtemp(join(tmpdir(), "progmark-"));

  t.after(() => rm(directory, { recursive: true, force: true }));

  return directory;
}

test("saves progress data to a file and loads it back", async (t) => {
  const path = join(await createTempDirectory(t), "progress.json");
  const data = { title: "Feature", entries: [{ name: "Deque", percent: 100 }] };

  await saveProgress(path, data);

  assert.deepEqual(await loadProgress(path), data);
});

test("saves the serialized text to the file", async (t) => {
  const path = join(await createTempDirectory(t), "progress.json");
  const data = { title: "Feature", entries: [{ name: "Deque", percent: 100 }] };

  await saveProgress(path, data);

  assert.equal(await readFile(path, "utf8"), serializeProgress(data));
});

test("reports a missing file with its path", async (t) => {
  const path = join(await createTempDirectory(t), "missing.json");

  await assert.rejects(loadProgress(path), { message: `Progress file not found: ${path}` });
});

test("loading rejects a file with the wrong format", async (t) => {
  const path = join(await createTempDirectory(t), "progress.json");

  await writeFile(path, "[]");

  await assert.rejects(loadProgress(path), { message: "Progress file must contain an object" });
});

function sampleData(): ProgressData {
  return {
    title: "Structure",
    entries: [
      { name: "Deque", percent: 100 },
      { name: "Heaps", percent: 0 },
    ],
  };
}

test("sets the percent of an existing entry", () => {
  assert.deepEqual(setPercent(sampleData(), "Heaps", 40), {
    title: "Structure",
    entries: [
      { name: "Deque", percent: 100 },
      { name: "Heaps", percent: 40 },
    ],
  });
});

test("does not modify the original data", () => {
  const data = sampleData();

  setPercent(data, "Heaps", 40);

  assert.deepEqual(data, sampleData());
});

test("rejects a name that does not exist", () => {
  assert.throws(() => setPercent(sampleData(), "Hash Tables", 50), { message: 'Entry not found: "Hash Tables"' });
});

test("matches names exactly", () => {
  assert.throws(() => setPercent(sampleData(), "heaps", 50), { message: 'Entry not found: "heaps"' });
});

test("rejects an invalid percent", () => {
  assert.throws(() => setPercent(sampleData(), "Heaps", 101), { message: "Percent must be between 0 and 100" });
  assert.throws(() => setPercent(sampleData(), "Heaps", 33.5), { message: "Percent must be an integer" });
  assert.throws(() => setPercent(sampleData(), "Heaps", NaN), { message: "Percent must be a number" });
});

test("validates the percent before looking for the name", () => {
  assert.throws(() => setPercent(sampleData(), "Missing", 101), { message: "Percent must be between 0 and 100" });
});
