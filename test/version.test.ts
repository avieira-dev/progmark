import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { readVersion } from "../src/version.js";
import { createTempDirectory } from "./helpers.js";

const PACKAGE_JSON = fileURLToPath(new URL("../../package.json", import.meta.url));

test("reads the version of the project's package.json by default", async () => {
  const expected = JSON.parse(await readFile(PACKAGE_JSON, "utf8")).version;
  const version = await readVersion();

  assert.equal(version, expected);
  assert.match(version, /^\d+\.\d+\.\d+/);
});

test("reads the version from the given file", async (t) => {
  const path = join(await createTempDirectory(t), "package.json");

  await writeFile(path, '{ "name": "demo", "version": "2.3.4" }');

  assert.equal(await readVersion(path), "2.3.4");
});

test("reports a missing file with its path", async (t) => {
  const path = join(await createTempDirectory(t), "package.json");

  await assert.rejects(readVersion(path), { message: `package.json not found: ${path}` });
});

test("rejects a file that is not valid JSON", async (t) => {
  const path = join(await createTempDirectory(t), "package.json");

  await writeFile(path, "{ not json");

  await assert.rejects(readVersion(path), { message: "package.json is not valid JSON" });
});

test("rejects a file without a text version", async (t) => {
  const path = join(await createTempDirectory(t), "package.json");

  for (const content of ['{ "name": "demo" }', '{ "version": 2 }', "[]", "null"]) {
    await writeFile(path, content);

    await assert.rejects(readVersion(path), { message: "package.json has no version" });
  }
});
