(() => {
  const byId = id => document.getElementById(id);
  const number = n => String(n + 1).padStart(2, "0");
  const board = byId("board");
  const picker = byId("picker");
  const finish = byId("finish");
  const memory = new Map();
  function read(key) {
    if (memory.has(key)) return memory.get(key);
    try {
      return JSON.parse(localStorage.getItem(`starweave:${key}`));
    } catch {
      return null;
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
  const last = read("last");
  let current = Number.isInteger(last) && Skies.names[last] ? last : 0;

  let audio;
  let sound = read("sound") !== false;
  const speaker = byId("sound");
  speaker.setAttribute("aria-pressed", sound);
  function chime(notes, duration) {
    if (!sound || !window.AudioContext) return;
    try {
      audio ??= new AudioContext();
      if (audio.state === "suspended") audio.resume().catch(() => {});
      notes.forEach((frequency, i) => {
        const at = audio.currentTime + i * 0.105;
        const wave = audio.createOscillator();
        const volume = audio.createGain();
        wave.frequency.value = frequency;
        volume.gain.setValueAtTime(0, at);
        volume.gain.linearRampToValueAtTime(0.065, at + 0.009);
        volume.gain.exponentialRampToValueAtTime(0.0001, at + duration);
        wave.connect(volume).connect(audio.destination);
        wave.start(at);
        wave.stop(at + duration);
      });
    } catch {
      // The puzzle is still playable when the browser blocks Web Audio.
    }
  }
  speaker.onclick = () => {
    sound = !sound;
    save("sound", sound);
    speaker.setAttribute("aria-pressed", sound);
    chime([523, 784], 0.4);
  };

  new ResizeObserver(() => paintSky(byId("sky"))).observe(byId("sky"));

  function load(index, replay = false) {
    const puzzle = replay ? state.puzzle : index === null ? Skies.daily() : Skies.level(index);
    current = index;
    if (index !== null) save("last", index);
    byId("number").textContent = puzzle.day || `Level ${number(index)}`;
    byId("title").textContent = puzzle.day ? "Daily Sky" : Skies.names[index];
    state = Starweave.resume(puzzle, replay ? null : read(`run:${puzzle.day || index}`));
    draw = Board.build(board, puzzle, (i, step) => {
      if (state.turn(i, step)) render();
    });
    render(true);
  }

  function render(initial = false) {
    draw(state);
    const { stars, total, won } = state.light;
    if (!initial) {
      const gained = stars > Number(byId("stars").dataset.count);
      if (won) chime([392, 494, 587, 784, 988, 1175], 0.95);
      else if (gained) chime([659, 988], 0.55);
      else chime([330], 0.11);
    }
    byId("stars").dataset.count = stars;
    save(`run:${state.puzzle.day || current}`, won ? null : {
      history: state.history, hints: state.hints,
    });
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
    const hints = state.hints === 1 ? "1 hint" : `${state.hints} hints`;
    const summary = `${byId("title").textContent} · ${moves} moves · ${hints}`;
    byId("summary").textContent = summary;
    const result = `Starweave ✦ ${byId("number").textContent} · ${summary}`;
    byId("copied").textContent = "";
    byId("copy").onclick = async () => {
      try {
        await navigator.clipboard.writeText(result);
        byId("copied").textContent = "Copied!";
      } catch {
        const text = byId("copied");
        text.textContent = result;
        const range = document.createRange();
        range.selectNodeContents(text);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      }
    };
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
    load(current, true);
  };
  byId("levels").onclick = chooseLevel;
  byId("help").onclick = () => byId("guide").showModal();
  byId("reset").onclick = () => load(current, true);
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
