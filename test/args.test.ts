import { test } from "node:test";
import assert from "node:assert/strict";
import { parseCommand, type AddCommand, type SetCommand } from "../src/args.js";

const HINT = 'Run "progmark --help" for usage.';
const MISSING_COMMAND = `Missing command. ${HINT}`;
const EXPECTED_ARGUMENTS = `Expected: progmark set <name> <percent>. ${HINT}`;
const EXPECTED_ADD_ARGUMENTS = `Expected: progmark add <name> [percent]. ${HINT}`;

function parseSet(args: string[]): SetCommand {
  const command = parseCommand(args);

  if (command.command !== "set") {
    throw new Error("Expected a set command");
  }

  return command;
}

function parseAdd(args: string[]): AddCommand {
  const command = parseCommand(args);

  if (command.command !== "add") {
    throw new Error("Expected an add command");
  }

  return command;
}

test("parses the set command with its defaults", () => {
  assert.deepEqual(parseCommand(["set", "Deque", "100"]), {
    command: "set",
    name: "Deque",
    percent: 100,
    file: "progress.json",
    readme: "README.md",
    section: "roadmap",
    width: 20,
  });
});

test("keeps a name with spaces as a single argument", () => {
  const command = parseSet(["set", "Binary Search Trees", "35"]);

  assert.equal(command.name, "Binary Search Trees");
  assert.equal(command.percent, 35);
});

test("parses long options", () => {
  const args = ["set", "Deque", "50", "--file", "data.json", "--readme", "DOCS.md", "--section", "status", "--width", "40"];

  assert.deepEqual(parseCommand(args), {
    command: "set",
    name: "Deque",
    percent: 50,
    file: "data.json",
    readme: "DOCS.md",
    section: "status",
    width: 40,
  });
});

test("parses short options", () => {
  const args = ["set", "Deque", "50", "-f", "data.json", "-r", "DOCS.md", "-s", "status", "-w", "40"];

  assert.deepEqual(parseCommand(args), {
    command: "set",
    name: "Deque",
    percent: 50,
    file: "data.json",
    readme: "DOCS.md",
    section: "status",
    width: 40,
  });
});

test("accepts options before the positional arguments", () => {
  assert.equal(parseSet(["--width", "40", "set", "Deque", "50"]).width, 40);
});

test("turns non-numeric text into NaN so validation can report it", () => {
  assert.ok(Number.isNaN(parseSet(["set", "Deque", "abc"]).percent));
  assert.ok(Number.isNaN(parseSet(["set", "Deque", "50", "--width", "wide"]).width));
});

test("turns empty text into NaN instead of zero", () => {
  assert.ok(Number.isNaN(parseSet(["set", "Deque", ""]).percent));
  assert.ok(Number.isNaN(parseSet(["set", "Deque", "   "]).percent));
});

test("keeps decimals so validation can reject them", () => {
  assert.equal(parseSet(["set", "Deque", "33.5"]).percent, 33.5);
});

test("parses the add command with its defaults", () => {
  assert.deepEqual(parseCommand(["add", "Hash Tables"]), {
    command: "add",
    name: "Hash Tables",
    percent: 0,
    file: "progress.json",
    readme: "README.md",
    section: "roadmap",
    width: 20,
  });
});

test("parses the add command with a percent", () => {
  const command = parseAdd(["add", "Hash Tables", "25"]);

  assert.equal(command.name, "Hash Tables");
  assert.equal(command.percent, 25);
});

test("parses the options of the add command", () => {
  const args = ["add", "Hash Tables", "25", "-f", "data.json", "--readme", "DOCS.md", "-s", "status", "--width", "40"];

  assert.deepEqual(parseCommand(args), {
    command: "add",
    name: "Hash Tables",
    percent: 25,
    file: "data.json",
    readme: "DOCS.md",
    section: "status",
    width: 40,
  });
});

test("does not mistake an empty percent for a missing one", () => {
  assert.equal(parseAdd(["add", "Hash Tables"]).percent, 0);
  assert.ok(Number.isNaN(parseAdd(["add", "Hash Tables", ""]).percent));
  assert.ok(Number.isNaN(parseAdd(["add", "Hash Tables", "abc"]).percent));
});

test("parses the help option", () => {
  assert.deepEqual(parseCommand(["--help"]), { command: "help" });
  assert.deepEqual(parseCommand(["-h"]), { command: "help" });
});

test("parses the version option", () => {
  assert.deepEqual(parseCommand(["--version"]), { command: "version" });
  assert.deepEqual(parseCommand(["-v"]), { command: "version" });
});

test("recognizes help and version anywhere in the arguments", () => {
  assert.deepEqual(parseCommand(["set", "Deque", "50", "--help"]), { command: "help" });
  assert.deepEqual(parseCommand(["add", "Hash Tables", "--help"]), { command: "help" });
  assert.deepEqual(parseCommand(["set", "Deque", "50", "--version"]), { command: "version" });
  assert.deepEqual(parseCommand(["remove", "--help"]), { command: "help" });
});

test("prefers help over version", () => {
  assert.deepEqual(parseCommand(["--version", "--help"]), { command: "help" });
});

test("rejects a missing command", () => {
  assert.throws(() => parseCommand([]), { message: MISSING_COMMAND });
  assert.throws(() => parseCommand(["--width", "40"]), { message: MISSING_COMMAND });
});

test("rejects an unknown command", () => {
  assert.throws(() => parseCommand(["remove", "Deque", "50"]), {
    message: `Unknown command: "remove". ${HINT}`,
  });
});

test("rejects a missing name or percent", () => {
  assert.throws(() => parseCommand(["set"]), { message: EXPECTED_ARGUMENTS });
  assert.throws(() => parseCommand(["set", "Deque"]), { message: EXPECTED_ARGUMENTS });
});

test("rejects extra positional arguments", () => {
  assert.throws(() => parseCommand(["set", "Deque", "50", "extra"]), { message: EXPECTED_ARGUMENTS });
});

test("rejects add without a name or with extra arguments", () => {
  assert.throws(() => parseCommand(["add"]), { message: EXPECTED_ADD_ARGUMENTS });
  assert.throws(() => parseCommand(["add", "Hash Tables", "25", "extra"]), { message: EXPECTED_ADD_ARGUMENTS });
});

test("rejects unknown options and options without a value", () => {
  assert.throws(() => parseCommand(["set", "Deque", "50", "--nope"]), { message: /^Invalid arguments: / });
  assert.throws(() => parseCommand(["set", "Deque", "50", "--width"]), { message: /^Invalid arguments: / });
});
