const Starweave = (() => {
  // Clockwise bits: north, east, south, west.
  const directions = [1, 2, 4, 8];

  function rotate(mask, turns = 1) {
    const shift = ((turns % 4) + 4) % 4;
    return ((mask << shift) | (mask >> (4 - shift))) & 15;
  }

  function neighbor(index, direction, size) {
    switch (direction) {
      case 1: return index >= size ? index - size : -1;
      case 2: return index % size < size - 1 ? index + 1 : -1;
      case 4: return index < size * (size - 1) ? index + size : -1;
      case 8: return index % size ? index - 1 : -1;
    }
  }

  function isStar(mask) {
    return directions.includes(mask);
  }

  function trace(tiles, size, sun) {
    const lit = new Set([sun]);
    for (const cell of lit) {
      for (const direction of directions) {
        if (!(tiles[cell] & direction)) continue;
        const next = neighbor(cell, direction, size);
        if (next !== -1 && tiles[next] & rotate(direction, 2)) lit.add(next);
      }
    }

    let stars = 0;
    let total = 0;
    tiles.forEach((tile, i) => {
      if (i === sun || !isStar(tile)) return;
      total++;
      if (lit.has(i)) stars++;
    });
    // Every puzzle has exactly n - 1 links. Reaching all cells uses every end.
    return { lit, stars, total, won: lit.size === tiles.length };
  }

  function start(puzzle) {
    const { size, sun, tiles } = puzzle;
    const state = {
      puzzle, tiles: tiles.slice(), turns: tiles.map(() => 0), history: [],
      light: trace(tiles, size, sun), hints: 0,
    };

    function apply(i, step) {
      state.turns[i] += step;
      state.tiles[i] = rotate(state.tiles[i], step);
      state.light = trace(state.tiles, size, sun);
    }

    state.turn = (i, step = 1) => {
      if (state.light.won || i === sun || !tiles[i] || tiles[i] === 15) return false;
      if (step !== 1 && step !== -1) return false;
      apply(i, step);
      state.history.push({ i, step });
      return true;
    };

    state.undo = () => {
      if (!state.history.length || state.light.won) return false;
      const { i, step } = state.history.pop();
      apply(i, -step);
      return true;
    };

    // Follow the solution outwards from the sun, fixing the first broken path.
    const order = trace(puzzle.solution, size, sun).lit;
    state.hint = () => {
      if (state.light.won) return false;
      for (const i of order) {
        const target = puzzle.solution[i];
        if (state.tiles[i] === target) continue;
        const step = rotate(state.tiles[i], -1) === target ? -1 : 1;
        state.hints++;
        return state.turn(i, step);
      }
      return false;
    };
    return state;
  }

  function resume(puzzle, saved) {
    const state = start(puzzle);
    if (!Array.isArray(saved?.history) || !Number.isSafeInteger(saved.hints) || saved.hints < 0) {
      return state;
    }
    for (const move of saved.history) {
      if (!Number.isInteger(move?.i) || !Number.isInteger(move.step) ||
          !state.turn(move.i, move.step) || state.light.won) {
        return start(puzzle);
      }
    }
    state.hints = saved.hints;
    return state;
  }

  return { directions, rotate, neighbor, isStar, trace, start, resume };
})();

if (typeof module !== "undefined") module.exports = Starweave;
