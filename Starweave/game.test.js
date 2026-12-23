const { test } = require("node:test");
const assert = require("node:assert/strict");
const { directions, rotate, neighbor, trace, start } = require("./game.js");
const { names, level, daily } = require("./levels.js");

test("quarter turns wrap in both directions", () => {
  assert.equal(rotate(9), 3);
  assert.equal(rotate(3, -1), 9);
  for (let mask = 1; mask <= 15; mask++) {
    assert.equal(rotate(mask, 4), mask);
    assert.equal(rotate(rotate(mask, -1)), mask);
  }
});

test("ports cannot wrap between rows or leave the board", () => {
  assert.deepEqual(directions.map(d => neighbor(0, d, 3)), [-1, 1, 3, -1]);
  assert.deepEqual(directions.map(d => neighbor(8, d, 3)), [5, -1, -1, 7]);
});

test("light needs a return connection, even at a star", () => {
  const dark = trace([6, 2, 3, 8], 2, 0);
  assert.deepEqual([...dark.lit], [0, 2, 3]);
  assert.equal(dark.stars, 1);
  assert.equal(dark.total, 2);
  assert.equal(dark.won, false);
  assert.equal(trace([6, 8, 3, 8], 2, 0).won, true);
});

test("lighting every star is not enough if bends are disconnected", () => {
  const result = trace([6, 12, 4, 3, 3, 5, 2, 10, 9], 3, 5);
  assert.equal(result.stars, result.total);
  assert.equal(result.won, false);
});

test("undo restores light, angles and move count without mutating the puzzle", () => {
  const puzzle = level(0);
  const play = start(puzzle);
  const before = play.light;
  assert.equal(play.turn(puzzle.sun), false);
  assert.equal(play.undo(), false);
  assert.ok(play.turn(7, -1));
  assert.equal(play.turns[7], -1);
  assert.equal(play.light.stars, before.stars - 1);
  assert.ok(play.undo());
  assert.equal(play.history.length, 0);
  assert.deepEqual(play.light, before);
  assert.deepEqual(play.tiles, level(0).tiles);
  assert.equal(play.turns[7], 0);
});

test("undo cannot turn a hinted finish into a solo record", () => {
  const play = start(level(0));
  play.hint();
  play.undo();
  assert.equal(play.hints, 1);
});

test("hints recover from extra turns and stop on completion", () => {
  for (const puzzle of [...names.map((_, i) => level(i)), daily(new Date(0))]) {
    const play = start(puzzle);
    play.tiles.forEach((_, i) => play.turn(i));
    for (let n = 0; n < 2 * play.tiles.length && !play.light.won; n++) {
      assert.ok(play.hint());
    }
    assert.ok(play.light.won);
    assert.equal(play.turn(0), false);
    assert.equal(play.hint(), false);
    assert.equal(play.undo(), false);
  }
});
