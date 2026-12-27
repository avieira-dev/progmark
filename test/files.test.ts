import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { readTextFile, writeTextFile } from "../src/files.js";
import { createTempDirectory } from "./helpers.js";

test("reads a text file", async (t) => {
  const path = join(await createTempDirectory(t), "note.txt");

  await writeFile(path, "hello");

  assert.equal(await readTextFile(path, "Note"), "hello");
});

test("reports a missing file with its description and path", async (t) => {
  const path = join(await createTempDirectory(t), "missing.txt");

  await assert.rejects(readTextFile(path, "Note"), { message: `Note not found: ${path}` });
});

test("writes a new file", async (t) => {
  const path = join(await createTempDirectory(t), "note.txt");

  await writeTextFile(path, "hello\n");

  assert.equal(await readFile(path, "utf8"), "hello\n");
});

test("replaces the contents of an existing file", async (t) => {
  const path = join(await createTempDirectory(t), "note.txt");

  await writeFile(path, "a long first version of the text");
  await writeTextFile(path, "short");

  assert.equal(await readFile(path, "utf8"), "short");
});

test("leaves no temporary files behind", async (t) => {
  const directory = await createTempDirectory(t);
  const path = join(directory, "note.txt");

  await writeTextFile(path, "one");
  await writeTextFile(path, "two");

  assert.deepEqual(await readdir(directory), ["note.txt"]);
});

test("fails and cleans up when the file cannot be replaced", async (t) => {
  const directory = await createTempDirectory(t);
  const target = join(directory, "target");

  await mkdir(target);
  await writeFile(join(target, "inside.txt"), "keep me");

  await assert.rejects(writeTextFile(target, "text"));

  assert.deepEqual(await readdir(directory), ["target"]);
  assert.equal(await readFile(join(target, "inside.txt"), "utf8"), "keep me");
});

test("fails when the directory does not exist", async (t) => {
  const directory = await createTempDirectory(t);
  const path = join(directory, "missing", "note.txt");

  await assert.rejects(writeTextFile(path, "text"));

  assert.deepEqual(await readdir(directory), []);
});
