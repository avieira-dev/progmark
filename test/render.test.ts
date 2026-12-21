import { test } from "node:test";
import assert from "node:assert/strict";
import { renderBar, renderStatus, renderTable } from "../src/render.js";

test("renders an empty bar at 0%", () => {
  assert.equal(renderBar(0), "░".repeat(20));
});

test("renders a full bar at 100%", () => {
  assert.equal(renderBar(100), "█".repeat(20));
});

test("renders half of the bar at 50%", () => {
  assert.equal(renderBar(50), "█".repeat(10) + "░".repeat(10));
});

test("rounds to the nearest block", () => {
  assert.equal(renderBar(33), "█".repeat(7) + "░".repeat(13));
});

test("accepts a custom width", () => {
  assert.equal(renderBar(50, 40), "█".repeat(20) + "░".repeat(20));
});

test("accepts the width limits", () => {
  assert.equal(renderBar(100, 20), "█".repeat(20));
  assert.equal(renderBar(100, 100), "█".repeat(100));
});

test("rejects percent outside 0-100", () => {
  assert.throws(() => renderBar(101), { message: "Percent must be between 0 and 100" });
  assert.throws(() => renderBar(-1), { message: "Percent must be between 0 and 100" });
});

test("rejects NaN percent", () => {
  assert.throws(() => renderBar(NaN), { message: "Percent must be a number" });
});

test("rejects non-integer percent", () => {
  assert.throws(() => renderBar(33.5), { message: "Percent must be an integer" });
});

test("rejects width outside 20-100", () => {
  assert.throws(() => renderBar(50, 19), { message: "Width must be between 20 and 100" });
  assert.throws(() => renderBar(50, 101), { message: "Width must be between 20 and 100" });
});

test("rejects NaN width", () => {
  assert.throws(() => renderBar(50, NaN), { message: "Width must be a number" });
});

test("rejects non-integer width", () => {
  assert.throws(() => renderBar(50, 25.5), { message: "Width must be an integer" });
});

test("renders the status cell at 100%", () => {
  assert.equal(renderStatus(100), "█".repeat(20) + " `100%`");
});

test("pads the percentage label to a fixed width", () => {
  assert.equal(renderStatus(0), "░".repeat(20) + " `0%`  ");
  assert.equal(renderStatus(50), "█".repeat(10) + "░".repeat(10) + " `50%` ");
});

test("renders the status cell with a custom width", () => {
  assert.equal(renderStatus(50, 40), "█".repeat(20) + "░".repeat(20) + " `50%` ");
});

test("status cell rejects invalid percent", () => {
  assert.throws(() => renderStatus(101), { message: "Percent must be between 0 and 100" });
});

test("renders header, separator and rows", () => {
  const table = renderTable(
    [
      { name: "Deque", percent: 100 },
      { name: "Heaps", percent: 0 },
    ],
    "Structure",
  );

  assert.equal(
    table,
    [
      "| Structure | Status" + " ".repeat(22) + "|",
      "|" + "-".repeat(11) + "|" + "-".repeat(29) + "|",
      "| Deque     | " + "█".repeat(20) + " `100%` |",
      "| Heaps     | " + "░".repeat(20) + " `0%`   |",
    ].join("\n"),
  );
});

test("uses Feature as the default title", () => {
  const table = renderTable([{ name: "Deque", percent: 100 }]);

  assert.ok(table.startsWith("| Feature"));
});

test("widens the name column to the longest name", () => {
  const table = renderTable([
    { name: "Heaps / Priority Queues", percent: 50 },
    { name: "Deque", percent: 100 },
  ]);

  const lengths = new Set(table.split("\n").map((line) => line.length));

  assert.equal(lengths.size, 1);
});

test("renders the table with a custom width", () => {
  const table = renderTable([{ name: "Deque", percent: 50 }], "Feature", 40);
  const lines = table.split("\n");

  assert.ok(lines[2].includes("█".repeat(20) + "░".repeat(20)));
  assert.equal(new Set(lines.map((line) => line.length)).size, 1);
});

test("table rejects invalid percent", () => {
  assert.throws(
    () => renderTable([{ name: "Deque", percent: 101 }]),
    { message: "Percent must be between 0 and 100" },
  );
});

test("table rejects invalid width even without entries", () => {
  assert.throws(() => renderTable([], "Feature", 5), { message: "Width must be between 20 and 100" });
  assert.throws(() => renderTable([], "Feature", 25.5), { message: "Width must be an integer" });
  assert.throws(() => renderTable([], "Feature", NaN), { message: "Width must be a number" });
});
