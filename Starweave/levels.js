const Skies = (() => {
  const { rotate, directions, neighbor } = typeof module === "undefined"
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

  return { firstLight };
})();

if (typeof module !== "undefined") module.exports = Skies;
