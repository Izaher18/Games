const Board = (() => {
  const { directions, isStar } = Starweave;
  const arms = ["M50 50V-4", "M50 50H104", "M50 50V104", "M50 50H-4"];
  const bends = {
    3: "M50 -4V20Q50 50 80 50H104",
    6: "M104 50H80Q50 50 50 80V104",
    12: "M50 104V80Q50 50 20 50H-4",
    9: "M-4 50H20Q50 50 50 20V-4",
  };

  function artwork(mask, sun) {
    const parts = arms.filter((_, i) => directions[i] & mask);
    const path = (!sun && bends[mask]) || parts.join("");
    let center = "";
    if (sun) {
      const rays = Array.from({ length: 12 }, (_, i) =>
        `<path transform="rotate(${i * 30 + 15} 50 50)" d="M50 18V10"/>`);
      center = `<g class="sun">${rays.join("")}<circle cx="50" cy="50" r="23"/></g>`;
    } else if (isStar(mask)) {
      center = `<path class="star" d="M50 22 59 40 79 43 64 57 68 77 50 67 32 77 36 57 21 43 41 40Z"/>`;
    } else if (parts.length > 2) {
      center = `<circle class="joint" cx="50" cy="50" r="8"/>`;
    }
    return `<svg aria-hidden="true" viewBox="0 0 100 100">
      <path class="thread" d="${path}"/>${center}</svg>`;
  }

  return { artwork };
})();
