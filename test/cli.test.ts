import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { run } from "../src/cli.js";
import { helpText } from "../src/help.js";
import { serializeProgress } from "../src/store.js";
import { readVersion } from "../src/version.js";
import { createTempDirectory } from "./helpers.js";

const README = "<!-- PROGRESS:START roadmap -->\nold\n<!-- PROGRESS:END roadmap -->\n";

const PROGRESS = serializeProgress({
  title: "Feature",
  entries: [{ name: "Deque", percent: 0 }],
});

test("runs the set command and reports what changed", async (t) => {
  const directory = await createTempDirectory(t);
  const file = join(directory, "progress.json");
  const readme = join(directory, "README.md");

  await writeFile(file, PROGRESS);
  await writeFile(readme, README);

  const message = await run(["set", "Deque", "100", "--file", file, "--readme", readme]);

  assert.equal(message, `Set "Deque" to 100% in ${file} and ${readme}`);
  assert.ok((await readFile(file, "utf8")).includes('"percent": 100'));
  assert.ok((await readFile(readme, "utf8")).includes("█".repeat(20) + " `100%`"));
});

test("runs the add command and reports the new entry", async (t) => {
  const directory = await createTempDirectory(t);
  const file = join(directory, "progress.json");
  const readme = join(directory, "README.md");

  await writeFile(file, PROGRESS);
  await writeFile(readme, README);

  const message = await run(["add", "Hash Tables", "25", "--file", file, "--readme", readme]);

  assert.equal(message, `Added "Hash Tables" at 25% in ${file} and ${readme}`);
  assert.ok((await readFile(file, "utf8")).includes('"name": "Hash Tables"'));
  assert.ok((await readFile(readme, "utf8")).includes("| Hash Tables | " + "█".repeat(5) + "░".repeat(15) + " `25%`"));
});

test("adds an entry starting at zero by default", async (t) => {
  const directory = await createTempDirectory(t);
  const file = join(directory, "progress.json");
  const readme = join(directory, "README.md");

  await writeFile(file, PROGRESS);
  await writeFile(readme, README);

  const message = await run(["add", "Hash Tables", "--file", file, "--readme", readme]);

  assert.equal(message, `Added "Hash Tables" at 0% in ${file} and ${readme}`);
  assert.ok((await readFile(readme, "utf8")).includes("| Hash Tables | " + "░".repeat(20) + " `0%`"));
});

test("returns the help text", async () => {
  assert.equal(await run(["--help"]), helpText());
});

test("returns the version", async () => {
  assert.equal(await run(["--version"]), await readVersion());
});

test("reports argument errors", async () => {
  await assert.rejects(run(["remove", "Deque", "50"]), {
    message: 'Unknown command: "remove". Run "progmark --help" for usage.',
  });
});

test("reports errors from running the command", async (t) => {
  const file = join(await createTempDirectory(t), "missing.json");

  await assert.rejects(run(["set", "Deque", "50", "--file", file]), {
    message: `Progress file not found: ${file}`,
  });
});

test("reports a duplicate entry when adding", async (t) => {
  const directory = await createTempDirectory(t);
  const file = join(directory, "progress.json");
  const readme = join(directory, "README.md");

  await writeFile(file, PROGRESS);
  await writeFile(readme, README);

  await assert.rejects(run(["add", "Deque", "--file", file, "--readme", readme]), {
    message: 'Entry already exists: "Deque"',
  });
});
