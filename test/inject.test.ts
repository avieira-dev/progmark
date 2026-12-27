import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { injectSection, replaceSection } from "../src/inject.js";
import { createTempDirectory } from "./helpers.js";

const NAME_ERROR = "Section name must contain only letters, numbers, hyphens and underscores";

test("replaces the content between the markers", () => {
  const readme = [
    "# Title",
    "",
    "<!-- PROGRESS:START roadmap -->",
    "old table",
    "<!-- PROGRESS:END roadmap -->",
    "",
    "Footer",
  ].join("\n");

  assert.equal(
    replaceSection(readme, "roadmap", "new table"),
    [
      "# Title",
      "",
      "<!-- PROGRESS:START roadmap -->",
      "new table",
      "<!-- PROGRESS:END roadmap -->",
      "",
      "Footer",
    ].join("\n"),
  );
});

test("fills an empty section", () => {
  const readme = "<!-- PROGRESS:START roadmap -->\n<!-- PROGRESS:END roadmap -->";

  assert.equal(
    replaceSection(readme, "roadmap", "table"),
    "<!-- PROGRESS:START roadmap -->\ntable\n<!-- PROGRESS:END roadmap -->",
  );
});

test("accepts multi-line content", () => {
  const readme = "<!-- PROGRESS:START roadmap -->\nold\n<!-- PROGRESS:END roadmap -->";

  assert.equal(
    replaceSection(readme, "roadmap", "line 1\nline 2"),
    "<!-- PROGRESS:START roadmap -->\nline 1\nline 2\n<!-- PROGRESS:END roadmap -->",
  );
});

test("is idempotent", () => {
  const readme = "<!-- PROGRESS:START roadmap -->\nold\n<!-- PROGRESS:END roadmap -->";
  const once = replaceSection(readme, "roadmap", "table");

  assert.equal(replaceSection(once, "roadmap", "table"), once);
});

test("only changes the named section", () => {
  const readme = [
    "<!-- PROGRESS:START first -->",
    "a",
    "<!-- PROGRESS:END first -->",
    "<!-- PROGRESS:START second -->",
    "b",
    "<!-- PROGRESS:END second -->",
  ].join("\n");

  assert.equal(
    replaceSection(readme, "second", "c"),
    [
      "<!-- PROGRESS:START first -->",
      "a",
      "<!-- PROGRESS:END first -->",
      "<!-- PROGRESS:START second -->",
      "c",
      "<!-- PROGRESS:END second -->",
    ].join("\n"),
  );
});

test("ignores markers with other names, such as documentation examples", () => {
  const readme = [
    "```markdown",
    "<!-- PROGRESS:START my-table -->",
    "<!-- PROGRESS:END my-table -->",
    "```",
    "<!-- PROGRESS:START roadmap -->",
    "old",
    "<!-- PROGRESS:END roadmap -->",
  ].join("\n");

  const result = replaceSection(readme, "roadmap", "new");

  assert.ok(result.includes("<!-- PROGRESS:START my-table -->\n<!-- PROGRESS:END my-table -->"));
  assert.ok(result.includes("<!-- PROGRESS:START roadmap -->\nnew\n<!-- PROGRESS:END roadmap -->"));
});

test("rejects a missing start marker", () => {
  assert.throws(() => replaceSection("no markers here", "roadmap", "x"), {
    message: 'Start marker not found for section "roadmap"',
  });
});

test("rejects a missing end marker", () => {
  assert.throws(() => replaceSection("<!-- PROGRESS:START roadmap -->\nold", "roadmap", "x"), {
    message: 'End marker not found for section "roadmap"',
  });
});

test("rejects an end marker that comes before the start marker", () => {
  const readme = "<!-- PROGRESS:END roadmap -->\n<!-- PROGRESS:START roadmap -->";

  assert.throws(() => replaceSection(readme, "roadmap", "x"), {
    message: 'End marker not found for section "roadmap"',
  });
});

test("rejects a section defined more than once", () => {
  const section = "<!-- PROGRESS:START roadmap -->\nold\n<!-- PROGRESS:END roadmap -->";

  assert.throws(() => replaceSection(section + "\n" + section, "roadmap", "x"), {
    message: 'Section "roadmap" is defined more than once',
  });
});

test("rejects an invalid section name", () => {
  const readme = "<!-- PROGRESS:START roadmap -->\n<!-- PROGRESS:END roadmap -->";

  assert.throws(() => replaceSection(readme, "", "x"), { message: NAME_ERROR });
  assert.throws(() => replaceSection(readme, "road map", "x"), { message: NAME_ERROR });
  assert.throws(() => replaceSection(readme, "a -->", "x"), { message: NAME_ERROR });
});

test("updates a section of a file on disk", async (t) => {
  const path = join(await createTempDirectory(t), "README.md");

  await writeFile(
    path,
    "# Title\n\n<!-- PROGRESS:START roadmap -->\nold\n<!-- PROGRESS:END roadmap -->\n\nFooter\n",
  );

  await injectSection(path, "roadmap", "new table");

  assert.equal(
    await readFile(path, "utf8"),
    "# Title\n\n<!-- PROGRESS:START roadmap -->\nnew table\n<!-- PROGRESS:END roadmap -->\n\nFooter\n",
  );
});

test("keeps the file untouched when the section cannot be replaced", async (t) => {
  const path = join(await createTempDirectory(t), "README.md");

  await writeFile(path, "no markers here\n");

  await assert.rejects(injectSection(path, "roadmap", "x"), {
    message: 'Start marker not found for section "roadmap"',
  });

  assert.equal(await readFile(path, "utf8"), "no markers here\n");
});

test("reports a missing markdown file with its path", async (t) => {
  const path = join(await createTempDirectory(t), "missing.md");

  await assert.rejects(injectSection(path, "roadmap", "x"), {
    message: `Markdown file not found: ${path}`,
  });
});

test("uses CRLF when the document uses CRLF", () => {
  const readme = "# Title\r\n\r\n<!-- PROGRESS:START roadmap -->\r\nold\r\n<!-- PROGRESS:END roadmap -->\r\n\r\nFooter\r\n";

  assert.equal(
    replaceSection(readme, "roadmap", "line 1\nline 2"),
    "# Title\r\n\r\n<!-- PROGRESS:START roadmap -->\r\nline 1\r\nline 2\r\n<!-- PROGRESS:END roadmap -->\r\n\r\nFooter\r\n",
  );
});

test("does not double the carriage returns of content that already uses CRLF", () => {
  const readme = "<!-- PROGRESS:START roadmap -->\r\nold\r\n<!-- PROGRESS:END roadmap -->";

  assert.equal(
    replaceSection(readme, "roadmap", "a\r\nb"),
    "<!-- PROGRESS:START roadmap -->\r\na\r\nb\r\n<!-- PROGRESS:END roadmap -->",
  );
});

test("keeps LF when the document uses LF, even if the content has CRLF", () => {
  const readme = "<!-- PROGRESS:START roadmap -->\nold\n<!-- PROGRESS:END roadmap -->";

  assert.equal(
    replaceSection(readme, "roadmap", "a\r\nb"),
    "<!-- PROGRESS:START roadmap -->\na\nb\n<!-- PROGRESS:END roadmap -->",
  );
});

test("follows the line ending of the start marker in a mixed document", () => {
  const readme = "intro\r\n<!-- PROGRESS:START roadmap -->\nold\n<!-- PROGRESS:END roadmap -->\r\n";

  assert.equal(
    replaceSection(readme, "roadmap", "new"),
    "intro\r\n<!-- PROGRESS:START roadmap -->\nnew\n<!-- PROGRESS:END roadmap -->\r\n",
  );
});

test("is idempotent with CRLF", () => {
  const readme = "<!-- PROGRESS:START roadmap -->\r\nold\r\n<!-- PROGRESS:END roadmap -->\r\n";
  const once = replaceSection(readme, "roadmap", "a\nb");

  assert.equal(replaceSection(once, "roadmap", "a\nb"), once);
});

test("keeps a CRLF file consistent on disk", async (t) => {
  const path = join(await createTempDirectory(t), "README.md");

  await writeFile(path, "# Title\r\n\r\n<!-- PROGRESS:START roadmap -->\r\nold\r\n<!-- PROGRESS:END roadmap -->\r\n");

  await injectSection(path, "roadmap", "a\nb");

  const text = await readFile(path, "utf8");

  assert.ok(text.includes("\r\n"));
  assert.equal(/(?<!\r)\n/.test(text), false);
});
