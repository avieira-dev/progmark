import { test } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { serializeProgress } from "../src/store.js";
import { createTempDirectory } from "./helpers.js";
import { helpText } from "../src/help.js";
import { readVersion } from "../src/version.js";

const execFileAsync = promisify(execFile);
const MAIN = fileURLToPath(new URL("../src/main.js", import.meta.url));

test("prints the result and exits with code 0", async (t) => {
  const directory = await createTempDirectory(t);
  const file = join(directory, "progress.json");
  const readme = join(directory, "README.md");

  await writeFile(file, serializeProgress({ title: "Feature", entries: [{ name: "Deque", percent: 0 }] }));
  await writeFile(readme, "<!-- PROGRESS:START roadmap -->\nold\n<!-- PROGRESS:END roadmap -->\n");

  const { stdout, stderr } = await execFileAsync(process.execPath, [
    MAIN, "set", "Deque", "100", "--file", file, "--readme", readme,
  ]);

  assert.equal(stdout, `Set "Deque" to 100% in ${file} and ${readme}\n`);
  assert.equal(stderr, "");
});

test("prints errors to stderr and exits with code 1", async () => {
  await assert.rejects(execFileAsync(process.execPath, [MAIN, "remove", "Deque", "50"]), {
    code: 1,
    stdout: "",
    stderr: 'progmark: Unknown command: "remove". Run "progmark --help" for usage.\n',
  });
});

test("prints the version and exits with code 0", async () => {
  const { stdout, stderr } = await execFileAsync(process.execPath, [MAIN, "--version"]);

  assert.equal(stdout, `${await readVersion()}\n`);
  assert.equal(stderr, "");
});

test("prints the help and exits with code 0", async () => {
  const { stdout, stderr } = await execFileAsync(process.execPath, [MAIN, "--help"]);

  assert.equal(stdout, `${helpText()}\n`);
  assert.equal(stderr, "");
});
