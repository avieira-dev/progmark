import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_ADD_PERCENT,
  DEFAULT_FILE,
  DEFAULT_README,
  DEFAULT_SECTION,
  DEFAULT_WIDTH,
} from "../src/args.js";
import { helpText } from "../src/help.js";

test("starts with the program name and a description", () => {
  assert.ok(helpText().startsWith("progmark - "));
});

test("shows how to run each command", () => {
  const text = helpText();

  assert.ok(text.includes("progmark set <name> <percent>"));
  assert.ok(text.includes("progmark add <name> [percent]"));
  assert.ok(text.includes("progmark --help"));
  assert.ok(text.includes("progmark --version"));
});

test("describes each command", () => {
  const text = helpText();

  assert.ok(text.includes("Update the percentage of an existing entry"));
  assert.ok(text.includes(`Add a new entry (percent defaults to ${DEFAULT_ADD_PERCENT})`));
});

test("documents every option in long and short form", () => {
  const text = helpText();
  const options = ["-f, --file", "-r, --readme", "-s, --section", "-w, --width", "-h, --help", "-v, --version"];

  for (const option of options) {
    assert.ok(text.includes(option), `missing ${option}`);
  }
});

test("shows the default values used by the parser", () => {
  const text = helpText();

  for (const value of [DEFAULT_FILE, DEFAULT_README, DEFAULT_SECTION, String(DEFAULT_WIDTH)]) {
    assert.ok(text.includes(`(default: ${value})`), `missing default ${value}`);
  }
});

test("shows an example of each command", () => {
  const text = helpText();

  assert.ok(text.includes('progmark add "Binary Search Trees"'));
  assert.ok(text.includes('progmark set "Binary Search Trees" 35'));
});

test("ends with the author credits", () => {
  assert.ok(helpText().endsWith("Created by Alexandre Vieira (https://github.com/avieira-dev)"));
});

test("does not end with a newline, because the entry point adds one", () => {
  assert.ok(!helpText().endsWith("\n"));
});
