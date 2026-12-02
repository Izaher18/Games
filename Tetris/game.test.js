const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const Tetris = require("./game.js");

function fixedRandom(values) {
  let i = 0;
  return () => values[Math.min(i++, values.length - 1)];
}

describe("Tetris.create", () => {
  it("starts ready with an active piece and a next queue", () => {
    const state = Tetris.create({ speed: "normal" }, () => 0);
    assert.equal(state.status, "ready");
    assert.ok(state.active);
    assert.equal(state.next.length, Tetris.NEXT_COUNT);
    assert.equal(state.score, 0);
    assert.equal(state.level, 1);
  });
});

describe("Tetris.tryMove", () => {
  it("moves sideways while playing and rejects walls", () => {
    const state = Tetris.create({}, () => 0);
    Tetris.start(state);
    state.active = { type: "I", rotation: 0, x: 3, y: 0 };
    assert.equal(Tetris.tryMove(state, -1, 0), true);
    assert.equal(state.active.x, 2);
    state.active.x = 0;
    assert.equal(Tetris.tryMove(state, -1, 0), false);
  });
});

describe("Tetris.rotate", () => {
  it("rotates the active piece when there is room", () => {
    const state = Tetris.create({}, () => 0);
    Tetris.start(state);
    state.active = { type: "T", rotation: 0, x: 3, y: 0 };
    assert.equal(Tetris.rotate(state, 1), true);
    assert.equal(state.active.rotation, 1);
  });

  it("wall-kicks a vertical I away from the left edge", () => {
    const state = Tetris.create({}, () => 0);
    Tetris.start(state);
    state.active = { type: "I", rotation: 1, x: -2, y: 5 };
    assert.equal(Tetris.fits(state, state.active), true);
    assert.equal(Tetris.rotate(state, -1), true);
    assert.equal(state.active.rotation, 0);
    assert.equal(Tetris.fits(state, state.active), true);
  });
});

describe("Tetris.hardDrop", () => {
  it("locks the piece on the floor and spawns the next one", () => {
    const state = Tetris.create({}, fixedRandom([0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7]));
    Tetris.start(state);
    const type = state.active.type;
    const result = Tetris.hardDrop(state, () => 0);
    assert.ok(result.locked);
    assert.ok(state.grid.some((row) => row.includes(type)));
    assert.ok(state.active);
  });
});

describe("Tetris line clears", () => {
  it("flashes a full row then scores after the clear delay", () => {
    const state = Tetris.create({}, () => 0);
    Tetris.start(state);
    for (let x = 0; x < 9; x += 1) state.grid[19][x] = "I";
    state.grid[19][9] = null;
    state.active = { type: "I", rotation: 1, x: 7, y: 16 };
    const result = Tetris.hardDrop(state, () => 0);
    assert.ok(result.clearing);
    assert.deepEqual(result.clearing, [19]);
    assert.equal(state.lines, 0);
    const finished = Tetris.step(state, Tetris.CLEAR_FLASH, () => 0);
    assert.equal(finished.cleared, 1);
    assert.equal(state.lines, 1);
    assert.ok(state.score >= 100);
  });
});

describe("Tetris.hold", () => {
  it("swaps the active piece into hold once per drop", () => {
    const state = Tetris.create({}, () => 0);
    Tetris.start(state);
    const first = state.active.type;
    assert.equal(Tetris.hold(state, () => 0), true);
    assert.equal(state.hold, first);
    assert.equal(Tetris.hold(state, () => 0), false);
  });
});

describe("Tetris.step", () => {
  it("locks a grounded piece after the lock delay", () => {
    const state = Tetris.create({ speed: "fast" }, () => 0);
    Tetris.start(state);
    state.active = { type: "O", rotation: 0, x: 4, y: 18 };
    assert.equal(Tetris.grounded(state), true);
    const events = Tetris.step(state, state.lockDelay, () => 0);
    assert.equal(events.locked, true);
  });
});

describe("Tetris.medal", () => {
  it("returns null below bronze and the best tier earned above", () => {
    assert.equal(Tetris.medal(0), null);
    assert.equal(Tetris.medal(1999), null);
    assert.equal(Tetris.medal(2000), "bronze");
    assert.equal(Tetris.medal(5000), "silver");
    assert.equal(Tetris.medal(9999), "silver");
    assert.equal(Tetris.medal(10000), "gold");
  });
});

describe("Tetris combo", () => {
  it("builds a combo across consecutive clears", () => {
    const state = Tetris.create({}, () => 0);
    Tetris.start(state);
    function clearBottom() {
      for (let x = 0; x < 9; x += 1) state.grid[19][x] = "I";
      state.grid[19][9] = null;
      state.active = { type: "I", rotation: 1, x: 7, y: 16 };
      Tetris.hardDrop(state, () => 0);
      return Tetris.step(state, Tetris.CLEAR_FLASH, () => 0);
    }
    const first = clearBottom();
    assert.equal(first.cleared, 1);
    assert.equal(first.combo, 0);
    const second = clearBottom();
    assert.equal(second.cleared, 1);
    assert.equal(second.combo, 1);
    assert.ok(second.points > Tetris.LINE_SCORES[1] * state.level);
  });
});
