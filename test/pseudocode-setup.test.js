const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");
const vm = require("node:vm");

const setup = fs.readFileSync(require.resolve("../lib/assets/al_math/js/pseudocode-setup.js"), "utf8");

function page(formulas) {
  const parentElement = { appendChild() {}, removeChild() {} };
  const rendered = [];
  const window = {};
  let onReady;
  const document = {
    readyState: "complete",
    addEventListener: (_, callback) => (onReady = callback),
    querySelectorAll: () => formulas.map((textContent) => ({ textContent, parentElement: { parentElement } })),
    createTextNode: (s) => s,
    createElement: () => ({
      classList: { add() {} },
      appendChild(s) {
        this.textContent = s;
      },
    }),
  };
  const pseudocode = { renderElement: (element) => rendered.push(element.textContent) };
  vm.runInNewContext(setup, { window, document, pseudocode });
  return { onReady, math: window.MathJax, rendered };
}

test("pseudocode waits for MathJax and publishes glyphs from all blocks together", async () => {
  const formulas = ["$G \\gets V$", "$m \\in S$"];
  const { onReady, math, rendered } = page(formulas);
  let start;
  math.startup = { promise: new Promise((resolve) => (start = resolve)) };
  const updates = [];
  math.chtmlStylesheet = () => updates.push([...rendered]);

  const done = onReady();
  assert.deepEqual(rendered, []);
  start();
  await done;
  assert.deepEqual(updates, [formulas]);
});

test("pages without pseudocode need no stylesheet update", async () => {
  const { onReady, math } = page([]);
  math.chtmlStylesheet = () => assert.fail("unexpected stylesheet update");
  await onReady();
});

test("a renderer without the CHTML stylesheet hook still renders its blocks", async () => {
  const { onReady, rendered } = page(["plain text"]);
  await onReady();
  assert.deepEqual(rendered, ["plain text"]);
});
