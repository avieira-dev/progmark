import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { AddCommand, SetCommand } from "../src/args.js";
import { runAdd, runSet } from "../src/commands.js";
import { replaceSection } from "../src/inject.js";
import { renderTable } from "../src/render.js";
import { parseProgress, serializeProgress } from "../src/store.js";
import { createTempDirectory } from "./helpers.js";

const README = "# Title\n\n<!-- PROGRESS:START roadmap -->\nold\n<!-- PROGRESS:END roadmap -->\n\nFooter\n";

const PROGRESS = serializeProgress({
  title: "Feature",
  entries: [
    { name: "Deque", percent: 0 },
    { name: "Heaps", percent: 0 },
  ],
});

interface Project {
  directory: string;
  file: string;
  readme: string;
}

async function createProject(t: TestContext): Promise<Project> {
  const directory = await createTempDirectory(t);
  const file = join(directory, "progress.json");
  const readme = join(directory, "README.md");

  await writeFile(file, PROGRESS);
  await writeFile(readme, README);

  return { directory, file, readme };
}

function commandFor(project: Project, overrides: Partial<SetCommand> = {}): SetCommand {
  return {
    command: "set",
    name: "Deque",
    percent: 100,
    file: project.file,
    readme: project.readme,
    section: "roadmap",
    width: 20,
    ...overrides,
  };
}

function addCommandFor(project: Project, overrides: Partial<AddCommand> = {}): AddCommand {
  return {
    command: "add",
    name: "Hash Tables",
    percent: 25,
    file: project.file,
    readme: project.readme,
    section: "roadmap",
    width: 20,
    ...overrides,
  };
}

test("updates the progress file and the README table", async (t) => {
  const project = await createProject(t);

  await runSet(commandFor(project));

  const saved = parseProgress(await readFile(project.file, "utf8"));

  assert.deepEqual(saved.entries, [
    { name: "Deque", percent: 100 },
    { name: "Heaps", percent: 0 },
  ]);

  const table = renderTable(saved.entries, saved.title);

  assert.equal(await readFile(project.readme, "utf8"), replaceSection(README, "roadmap", table));
});

test("renders the table with the given width", async (t) => {
  const project = await createProject(t);

  await runSet(commandFor(project, { width: 40 }));

  assert.ok((await readFile(project.readme, "utf8")).includes("█".repeat(40)));
});

test("running the same command twice gives the same files", async (t) => {
  const project = await createProject(t);

  await runSet(commandFor(project));

  const file = await readFile(project.file, "utf8");
  const readme = await readFile(project.readme, "utf8");

  await runSet(commandFor(project));

  assert.equal(await readFile(project.file, "utf8"), file);
  assert.equal(await readFile(project.readme, "utf8"), readme);
});

const FAILURES: Array<[string, Partial<SetCommand>, string]> = [
  ["an unknown entry", { name: "Hash Tables" }, 'Entry not found: "Hash Tables"'],
  ["an invalid percent", { percent: 101 }, "Percent must be between 0 and 100"],
  ["an invalid width", { width: 5 }, "Width must be between 20 and 100"],
  ["a missing section", { section: "missing" }, 'Start marker not found for section "missing"'],
];

for (const [label, overrides, message] of FAILURES) {
  test(`leaves both files untouched on ${label}`, async (t) => {
    const project = await createProject(t);

    await assert.rejects(runSet(commandFor(project, overrides)), { message });

    assert.equal(await readFile(project.file, "utf8"), PROGRESS);
    assert.equal(await readFile(project.readme, "utf8"), README);
  });
}

test("reports a missing progress file and leaves the README untouched", async (t) => {
  const project = await createProject(t);
  const file = join(project.directory, "missing.json");

  await assert.rejects(runSet(commandFor(project, { file })), {
    message: `Progress file not found: ${file}`,
  });

  assert.equal(await readFile(project.readme, "utf8"), README);
});

test("reports a missing README and leaves the progress file untouched", async (t) => {
  const project = await createProject(t);
  const readme = join(project.directory, "missing.md");

  await assert.rejects(runSet(commandFor(project, { readme })), {
    message: `Markdown file not found: ${readme}`,
  });

  assert.equal(await readFile(project.file, "utf8"), PROGRESS);
});

test("adds the entry to the progress file and the README table", async (t) => {
  const project = await createProject(t);

  await runAdd(addCommandFor(project));

  const saved = parseProgress(await readFile(project.file, "utf8"));

  assert.deepEqual(saved.entries, [
    { name: "Deque", percent: 0 },
    { name: "Heaps", percent: 0 },
    { name: "Hash Tables", percent: 25 },
  ]);

  const table = renderTable(saved.entries, saved.title);

  assert.equal(await readFile(project.readme, "utf8"), replaceSection(README, "roadmap", table));
});

test("adding the same entry twice fails the second time and keeps the files", async (t) => {
  const project = await createProject(t);

  await runAdd(addCommandFor(project));

  const file = await readFile(project.file, "utf8");
  const readme = await readFile(project.readme, "utf8");

  await assert.rejects(runAdd(addCommandFor(project)), { message: 'Entry already exists: "Hash Tables"' });

  assert.equal(await readFile(project.file, "utf8"), file);
  assert.equal(await readFile(project.readme, "utf8"), readme);
});

const ADD_FAILURES: Array<[string, Partial<AddCommand>, string]> = [
  ["a name that already exists", { name: "Deque" }, 'Entry already exists: "Deque"'],
  ["an invalid name", { name: "A | B" }, 'Entry name cannot contain line breaks or "|"'],
  ["an invalid percent", { percent: 101 }, "Percent must be between 0 and 100"],
  ["an invalid width", { width: 5 }, "Width must be between 20 and 100"],
  ["a missing section", { section: "missing" }, 'Start marker not found for section "missing"'],
];

for (const [label, overrides, message] of ADD_FAILURES) {
  test(`adding leaves both files untouched on ${label}`, async (t) => {
    const project = await createProject(t);

    await assert.rejects(runAdd(addCommandFor(project, overrides)), { message });

    assert.equal(await readFile(project.file, "utf8"), PROGRESS);
    assert.equal(await readFile(project.readme, "utf8"), README);
  });
}

test("adding reports a missing progress file and leaves the README untouched", async (t) => {
  const project = await createProject(t);
  const file = join(project.directory, "missing.json");

  await assert.rejects(runAdd(addCommandFor(project, { file })), {
    message: `Progress file not found: ${file}`,
  });

  assert.equal(await readFile(project.readme, "utf8"), README);
});

test("leaves no temporary files in the project directory", async (t) => {
  const project = await createProject(t);

  await runSet(commandFor(project));
  await runAdd(addCommandFor(project));

  assert.deepEqual((await readdir(project.directory)).sort(), ["README.md", "progress.json"]);
});

test("keeps the line endings of a CRLF README", async (t) => {
  const project = await createProject(t);

  await writeFile(project.readme, README.replaceAll("\n", "\r\n"));
  await runSet(commandFor(project));

  const text = await readFile(project.readme, "utf8");

  assert.ok(text.includes("\r\n"));
  assert.equal(/(?<!\r)\n/.test(text), false);
});
