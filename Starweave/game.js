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

  return { directions, rotate, neighbor, isStar, trace };
})();

if (typeof module !== "undefined") module.exports = Starweave;
