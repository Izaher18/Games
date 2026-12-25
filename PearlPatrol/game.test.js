const { test } = require("node:test");
const assert = require("node:assert/strict");
const Patrol = require("./game.js");

const desktop = Patrol.layout(1280, 800);
const phone = Patrol.layout(375, 720);

function dive() {
  const game = Patrol.create();
  game.nextWave = Infinity;
  return game;
}

function advance(game, seconds, direction = 0, view = desktop) {
  const events = [];
  for (let i = 0; i < Math.round(seconds * 120); i++) {
    events.push(...Patrol.step(game, 1 / 120, direction, view));
  }
  return events;
}

function encounter(game, type, y = game.y) {
  game.objects.push({ type, x: Patrol.subX, y });
  return advance(game, 1 / 120);
}

test("the opening trail is safe and collectible without input", () => {
  for (const view of [desktop, phone]) {
    const game = Patrol.create();
    advance(game, 4, 0, view);
    assert.equal(game.pearls, 3);
    assert.equal(game.score, 30);
    assert.equal(game.lives, 3);
  }
});

test("steering snaps to a row, moves smoothly and stops at the surface and seabed", () => {
  const game = dive();
  Patrol.steer(game, 0.7);
  advance(game, 0.1);
  assert.ok(game.y > 1 && game.y < 2);
  advance(game, 0.15);
  assert.equal(game.y, 1);
  advance(game, 1, -1);
  assert.equal(game.y, 0);
  advance(game, 1, 1);
  assert.equal(game.y, 4);
  Patrol.steer(game, 20);
  assert.equal(game.target, 4);
});

test("pearls build a capped multiplier that resets when a pearl passes by", () => {
  const game = dive();
  for (let i = 1; i <= 35; i++) {
    const [event] = encounter(game, "pearl");
    assert.equal(event.points, Math.min(50, (1 + Math.floor(i / 6)) * 10));
  }
  encounter(game, "pearl", 1);
  advance(game, 1);
  assert.equal(game.pearls, 35);
  assert.equal(game.streak, 0);
  assert.equal(encounter(game, "pearl")[0].points, 10);
});

test("the shield blocks multiple hits and needs eight more seconds to recharge", () => {
  const game = dive();
  assert.ok(Patrol.protect(game));
  assert.equal(encounter(game, "jelly")[0].type, "block");
  advance(game, 1.8);
  assert.equal(encounter(game, "jelly")[0].type, "block");
  assert.equal(game.lives, 3);
  advance(game, 0.25);
  assert.equal(encounter(game, "jelly")[0].type, "hit");
  assert.equal(Patrol.protect(game), false);
  advance(game, 8);
  assert.ok(Patrol.protect(game));
});

test("a hit breaks the streak and the grace period prevents double damage", () => {
  const game = dive();
  encounter(game, "pearl");
  encounter(game, "jelly");
  assert.equal(game.streak, 0);
  assert.deepEqual(encounter(game, "jelly"), []);
  assert.equal(game.lives, 2);
  advance(game, 1.7);
  encounter(game, "jelly");
  assert.equal(game.lives, 1);
});

test("pause freezes movement, spawning, protection and collisions", () => {
  const game = Patrol.create();
  Patrol.protect(game);
  game.phase = "paused";
  const before = structuredClone(game);
  Patrol.steer(game, 1);
  advance(game, 3, -1);
  assert.deepEqual(game, before);
});

test("the third hit ends the dive and a fresh game resets all state", () => {
  const game = dive();
  for (let i = 0; i < 3; i++) {
    advance(game, 2);
    encounter(game, "jelly");
  }
  assert.equal(game.phase, "over");
  assert.equal(game.lives, 0);
  assert.equal(Patrol.protect(game), false);
  const time = game.time;
  advance(game, 1);
  assert.equal(game.time, time);
  assert.equal(Patrol.create().lives, 3);
});

test("every wave leaves a reachable, jellyfish-free pearl trail at maximum speed", () => {
  for (const view of [desktop, phone]) {
    const game = Patrol.create();
    game.time = 100;
    game.wave = 20;
    let seed = 84;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 120 * 60; i++) {
      const next = game.objects.find(item => item.type === "pearl");
      if (next) Patrol.steer(game, next.y);
      Patrol.step(game, 1 / 120, 0, view, random);
    }
    assert.equal(game.lives, 3);
    assert.ok(game.pearls > 170);
    assert.equal(game.pearls, game.streak);
    assert.ok(game.objects.length <= 24);
  }
});
