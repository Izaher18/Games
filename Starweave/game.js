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

  return { directions, rotate, neighbor, isStar };
})();

if (typeof module !== "undefined") module.exports = Starweave;
