const { test } = require("node:test");
const assert = require("node:assert/strict");
const { trace, rotate, directions } = require("./game.js");
const { names, level, daily } = require("./levels.js");

function checkPuzzle({ size, sun, tiles, solution }) {
  assert.equal(tiles.length, size * size);
  assert.equal(tiles[sun], solution[sun]);
  assert.equal(trace(tiles, size, sun).won, false);
  assert.equal(trace(solution, size, sun).won, true);
  let ports = 0;
  tiles.forEach((mask, i) => {
    assert.ok([0, 1, 2, 3].some(n => rotate(mask, n) === solution[i]));
    ports += directions.filter(d => mask & d).length;
  });
  assert.equal(ports, 2 * (tiles.length - 1));
}

test("every campaign puzzle is distinct, stable and solvable", () => {
  const layouts = new Set();
  for (const i of names.keys()) {
    const puzzle = level(i);
    assert.deepEqual(puzzle, level(i));
    checkPuzzle(puzzle);
    layouts.add(puzzle.tiles.join(","));
  }
  assert.equal(layouts.size, names.length);
});

test("the daily changes at midnight UTC and stays solvable across leap day", () => {
  const start = Date.UTC(2028, 0, 1);
  for (let i = 0; i < 366; i++) {
    const time = start + i * 86400000;
    const puzzle = daily(new Date(time));
    checkPuzzle(puzzle);
    assert.deepEqual(daily(new Date(time + 86399999)), puzzle);
    assert.notDeepEqual(daily(new Date(time - 1)).tiles, puzzle.tiles);
  }
});
