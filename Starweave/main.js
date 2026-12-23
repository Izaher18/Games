(() => {
  const byId = id => document.getElementById(id);
  const number = n => String(n + 1).padStart(2, "0");
  const board = byId("board");
  let state, draw;
  let current = 0;

  new ResizeObserver(() => paintSky(byId("sky"))).observe(byId("sky"));

  function load(index, puzzle = index === null ? Skies.daily() : Skies.level(index)) {
    current = index;
    byId("number").textContent = puzzle.day || `Level ${number(index)}`;
    byId("title").textContent = puzzle.day ? "Daily Sky" : Skies.names[index];
    state = Starweave.start(puzzle);
    draw = Board.build(board, puzzle, (i, step) => {
      if (state.turn(i, step)) render();
    });
    render();
  }

  function render() {
    draw(state);
    const { stars, total, won } = state.light;
    byId("stars").textContent = `${stars} / ${total}`;
    byId("moves").textContent = state.history.length;
    byId("undo").disabled = !state.history.length || won;
    byId("hint").disabled = won;
    byId("instructions").textContent = won ? "Every star is shining!"
      : stars === total ? "Connect the remaining paths to finish."
      : "Rotate the tiles to light every star.";
  }

  byId("reset").onclick = () => load(current, state.puzzle);
  byId("daily").onclick = () => load(null);
  byId("undo").onclick = () => {
    if (state.undo()) render();
  };
  byId("hint").onclick = () => {
    if (!state.hint()) return;
    render();
    const tile = board.children[state.history.at(-1).i];
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      tile.animate([{ boxShadow: "inset 0 0 0 3px white" }, { boxShadow: "none" }], 850);
    }
  };

  document.addEventListener("keydown", event => {
    if (event.repeat || event.altKey || event.metaKey || event.ctrlKey ||
        document.querySelector("dialog[open]")) return;
    const action = { z: "undo", h: "hint", r: "reset" }[event.key.toLowerCase()];
    if (action) byId(action).click();
  });
  load(current);
})();
