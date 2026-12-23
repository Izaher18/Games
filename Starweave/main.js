(() => {
  const byId = id => document.getElementById(id);
  const number = n => String(n + 1).padStart(2, "0");
  const board = byId("board");
  const picker = byId("picker");
  const finish = byId("finish");
  const memory = new Map();
  function read(key) {
    try {
      return JSON.parse(localStorage.getItem(`starweave:${key}`)) ?? memory.get(key);
    } catch {
      return memory.get(key);
    }
  }
  function save(key, value) {
    memory.set(key, value);
    try {
      localStorage.setItem(`starweave:${key}`, JSON.stringify(value));
    } catch {
      // Private browsing and file URLs may only support session records.
    }
  }
  function record(key) {
    const value = read(`best:${key}`);
    return Number.isSafeInteger(value) && value >= 0 ? value : undefined;
  }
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
    byId("hint").lastChild.textContent = won ? "Results" : "Hint";
    byId("instructions").textContent = won ? "Every star is shining!"
      : stars === total ? "Connect the remaining paths to finish."
      : "Rotate the tiles to light every star.";
    if (won) complete();
  }

  function chooseLevel() {
    const choices = byId("choices");
    choices.replaceChildren();
    let completed = 0;
    Skies.names.forEach((name, i) => {
      const button = document.createElement("button");
      button.textContent = number(i);
      button.title = name;
      button.setAttribute("aria-current", i === current);
      const score = record(i);
      if (score !== undefined) {
        completed++;
        const best = document.createElement("small");
        best.textContent = score ? `${score} moves` : "Solved";
        button.append(best);
      }
      button.onclick = () => {
        picker.close();
        if (current !== i || state.light.won) load(i);
      };
      choices.append(button);
    });
    byId("progress").textContent = `${completed} of ${Skies.names.length} complete`;
    picker.showModal();
  }

  function complete() {
    const key = state.puzzle.day || current;
    const moves = state.history.length;
    const previous = record(key);
    const improved = !state.hints && (!previous || moves < previous);
    if (improved || previous === undefined) save(`best:${key}`, improved ? moves : 0);
    byId("summary").textContent = `${byId("title").textContent} · ${moves} moves · ${state.hints} hints`;
    byId("record").textContent = improved ? "New personal best!"
      : previous ? `Best without hints: ${previous} moves` : "Try it without hints to set a best.";
    const hasNext = current !== null && current < Skies.names.length - 1;
    byId("next").textContent = hasNext ? "Next level" : "Choose level";
    byId("next").onclick = () => {
      finish.close();
      if (hasNext) load(current + 1);
      else chooseLevel();
    };
    finish.showModal();
  }

  byId("again").onclick = () => {
    finish.close();
    load(current, state.puzzle);
  };
  byId("levels").onclick = chooseLevel;
  byId("help").onclick = () => byId("guide").showModal();
  byId("reset").onclick = () => load(current, state.puzzle);
  byId("daily").onclick = () => load(null);
  byId("undo").onclick = () => {
    if (state.undo()) render();
  };
  byId("hint").onclick = () => {
    if (state.light.won) return finish.showModal();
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
