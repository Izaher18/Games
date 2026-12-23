const Skies = (() => {
  const { rotate, directions, neighbor, trace } = typeof module === "undefined"
    ? Starweave : require("./game.js");

  function firstLight() {
    const solution = [
      6, 10, 14, 10, 8,
      1,  4,  5,  6, 8,
      6, 11, 15,  9, 4,
      5,  6, 11, 10, 13,
      1,  3, 10, 10, 8,
    ];
    const tiles = [
      3,  5, 14, 10, 8,
      2,  4,  5, 12, 4,
      6, 11, 15,  3, 1,
     10,  9, 11,  5, 7,
      2,  6, 10,  5, 8,
    ];
    return { size: 5, sun: 12, tiles, solution };
  }

  function generate(size, seed, difficulty) {
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 2 ** 32;
    }
    const pick = list => list[Math.floor(random() * list.length)];
    const sun = Math.floor(size / 2) * (size + 1);
    const solution = Array(size * size).fill(0);
    const frontier = [];

    // Only attach new cells, so each tile has exactly one route to the sun.
    function expand(cell) {
      for (const d of directions) {
        const next = neighbor(cell, d, size);
        if (next !== -1 && next !== sun && !solution[next]) {
          frontier.push({ cell, next, d });
        }
      }
    }
    expand(sun);
    while (frontier.length) {
      const at = Math.floor(random() * frontier.length);
      const { cell, next, d } = frontier.splice(at, 1)[0];
      if (solution[next]) continue;
      solution[cell] |= d;
      solution[next] = rotate(d, 2);
      expand(next);
    }

    const movable = solution.flatMap((mask, i) => i === sun || mask === 15 ? [] : [i]);
    const tiles = solution.slice();
    const count = Math.ceil(movable.length * difficulty);
    for (let n = 0; n < count; n++) {
      const i = movable.splice(Math.floor(random() * movable.length), 1)[0];
      const turns = [1, -1, 2].filter(t => rotate(tiles[i], t) !== tiles[i]);
      tiles[i] = rotate(tiles[i], pick(turns));
    }
    if (trace(tiles, size, sun).won) {
      const star = tiles.findIndex((mask, i) => i !== sun && directions.includes(mask));
      tiles[star] = rotate(tiles[star]);
    }
    return { size, sun, tiles, solution };
  }

  const names = [
    "First Light", "Fireflies", "Little Dipper", "Blue Hour", "Sundust", "Evening Star",
    "Moonrise", "Silver Thread", "Dark Water", "Afterglow", "Sky Mirror", "North Star",
    "Solstice", "Solar Wind", "Eclipse", "Deep Space", "Supernova", "Daybreak",
  ];

  function level(index) {
    if (index === 0) return firstLight();
    const size = 5 + Math.floor(index / 6);
    return generate(size, 317 * index, 0.54 + (index % 6) * 0.075);
  }

  function daily(date = new Date()) {
    const day = date.toISOString().slice(0, 10);
    const seed = Number(day.replaceAll("-", ""));
    return { ...generate(6, seed, 0.78), day };
  }

  return { names, level, daily };
})();

if (typeof module !== "undefined") module.exports = Skies;
