(() => {
  const $ = id => document.getElementById(id);
  const panel = $("panel");
  const ocean = $("ocean");
  const scene = createScene($("reef"), ocean);
  let direction = 0;
  const keys = new Set();
  let view = scene.resize();
  let game = null;
  let clock = 0;
  let previous = performance.now();
  let pointer = null;

  function read(name) {
    try { return localStorage.getItem(`pearl-patrol:${name}`); }
    catch { return null; }
  }
  function save(name, value) {
    try { localStorage.setItem(`pearl-patrol:${name}`, String(value)); }
    catch { /* A dive also works when local storage is disabled. */ }
  }
  let best = Number(read("best")) || 0;
  let sound = read("sound") !== "false";
  let audio;
  $("high").textContent = best;
  $("sound").setAttribute("aria-pressed", sound);

  function play(notes, duration = 0.22) {
    if (!sound || !window.AudioContext) return;
    try {
      audio ??= new AudioContext();
      if (audio.state === "suspended") audio.resume().catch(() => {});
      notes.forEach((frequency, i) => {
        const wave = audio.createOscillator();
        const volume = audio.createGain();
        const at = audio.currentTime + i * 0.09;
        wave.frequency.value = frequency;
        volume.gain.setValueAtTime(0, at);
        volume.gain.linearRampToValueAtTime(0.07, at + 0.01);
        volume.gain.exponentialRampToValueAtTime(0.0001, at + duration);
        wave.connect(volume).connect(audio.destination);
        wave.start(at);
        wave.stop(at + duration);
      });
    } catch { sound = false; $("sound").setAttribute("aria-pressed", false); }
  }

  function resetInput() {
    pointer = null;
    keys.clear();
    direction = 0;
  }

  function hud() {
    const multiplier = Patrol.multiplier(game.streak);
    $("combo").hidden = multiplier === 1;
    $("combo").textContent = `×${multiplier}`;
    $("score").textContent = game.score;
    $("hearts").setAttribute("aria-label", `${game.lives} lives`);
    $("hearts").innerHTML = "♥".repeat(game.lives) + `<span>${"♥".repeat(3 - game.lives)}</span>`;
    $("steer").hidden = game.time > 5 || game.phase !== "playing";
    $("shield").disabled = game.cooldown > 0;
    $("shield").classList.toggle("active", game.shield > 0);
    $("charge").textContent = game.shield ? "Protected"
      : game.cooldown ? `Shield ${Math.ceil(game.cooldown)}s` : "Shield";
  }

  function changeScreen(next) {
    panel.close();
    resetInput();
    game = next;
    scene.clear();
    $("intro").hidden = $("best").hidden = $("help").hidden = !!game;
    $("stats").hidden = $("pause").hidden = $("shield").hidden = $("steer").hidden = !game;
    $("high").textContent = best;
    if (game) {
      hud();
      play([392, 523, 784]);
    }
  }

  function showPanel(title, message, action, proceed) {
    resetInput();
    $("heading").textContent = title;
    $("guide").hidden = !!game;
    $("copy").hidden = game?.phase !== "over";
    $("copy").textContent = "Copy score";
    $("result").textContent = message;
    $("proceed").textContent = action;
    $("proceed").onclick = () => {
      panel.close();
      proceed();
    };
    panel.showModal();
  }

  function resume() {
    panel.close();
    game.phase = "playing";
    previous = performance.now();
  }
  function pause() {
    if (game?.phase !== "playing") return;
    game.phase = "paused";
    showPanel("Dive paused", `${game.score} points · ${game.pearls} pearls`, "Resume", resume);
  }
  function finish() {
    const record = game.score > best;
    if (record) {
      best = game.score;
      save("best", best);
    }
    play([392, 294, 196], 0.48);
    showPanel(record ? "New best!" : "Dive over",
      `${game.score} points · ${game.pearls} pearls\nBest: ${best} points`, "Dive again", start);
  }
  function start() {
    previous = performance.now();
    changeScreen(Patrol.create());
  }
  function shield() {
    if (game && Patrol.protect(game)) {
      play([440, 660, 880]);
      hud();
    }
  }

  $("start").onclick = start;
  $("pause").onclick = pause;
  $("home").onclick = () => changeScreen(null);
  $("help").onclick = () => showPanel("How to play", "", "Start dive", start);
  $("shield").onclick = shield;
  $("sound").onclick = () => {
    sound = !sound;
    save("sound", sound);
    $("sound").setAttribute("aria-pressed", sound);
    play([523, 784]);
  };
  $("copy").onclick = async () => {
    const summary = `Pearl Patrol · ${game.score} points · ${game.pearls} pearls`;
    try {
      await navigator.clipboard.writeText(summary);
      $("copy").textContent = "Copied!";
    } catch {
      $("result").textContent = summary;
      window.getSelection().selectAllChildren($("result"));
    }
  };
  panel.addEventListener("cancel", event => {
    event.preventDefault();
    if (game?.phase === "paused") resume();
    else changeScreen(null);
  });
  const steering = new Set(["ArrowUp", "KeyW", "ArrowDown", "KeyS"]);
  const tones = [659, 784, 988];
  function updateDirection() {
    direction = Number(keys.has("ArrowDown") || keys.has("KeyS")) -
      Number(keys.has("ArrowUp") || keys.has("KeyW"));
  }
  document.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const code = event.code;
    if (panel.open) {
      if (game?.phase === "paused" && (code === "KeyP" || code === "Escape") && !event.repeat) {
        event.preventDefault();
        resume();
      }
      return;
    }
    if (!game && event.target.tagName === "BUTTON" && code === "Space") return;
    if (code === "Space" || steering.has(code)) event.preventDefault();
    if (event.repeat) return;
    if (!game) {
      if (code === "Space") start();
      return;
    }
    if (code === "KeyP" || code === "Escape") {
      event.preventDefault();
      pause();
    } else if (code === "Space") shield();
    else if (steering.has(code)) {
      keys.add(code);
      updateDirection();
      Patrol.steer(game, game.target + direction);
    }
  });
  document.addEventListener("keyup", event => {
    keys.delete(event.code);
    updateDirection();
  });
  function steer(event) {
    if (event.pointerId !== pointer) return;
    Patrol.steer(game, (event.clientY - view.top) / view.gap);
  }
  ocean.onpointerdown = event => {
    if (game?.phase !== "playing" || event.button !== 0) return;
    resetInput();
    pointer = event.pointerId;
    ocean.setPointerCapture(pointer);
    steer(event);
  };
  ocean.onpointermove = steer;
  ocean.onlostpointercapture = event => {
    if (event.pointerId === pointer) pointer = null;
  };
  window.addEventListener("blur", pause);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
  });
  new ResizeObserver(() => { view = scene.resize(); }).observe(ocean);

  function frame(now) {
    let dt = Math.max(0, Math.min((now - previous) / 1000, 0.1));
    previous = now;
    if (!panel.open) clock += dt;
    if (game?.phase === "playing") {
      const cooldown = Math.ceil(game.cooldown);
      const protectedBefore = game.shield > 0;
      let changed = false;
      while (dt > 0 && game.phase === "playing") {
        const slice = Math.min(dt, 1 / 120);
        const events = Patrol.step(game, slice, direction, view);
        for (const event of events) {
          changed = true;
          scene.effect(event, game.time);
          if (event.type === "pearl") play([tones[(game.pearls - 1) % tones.length]]);
          else if (event.type === "block") play([440, 880]);
          else if (game.lives > 0) play([196, 110]);
        }
        dt -= slice;
      }
      if (changed || cooldown !== Math.ceil(game.cooldown) || protectedBefore !== (game.shield > 0) ||
          (!game.streak && !$("combo").hidden) || (game.time > 5 && !$("steer").hidden)) hud();
      if (game.phase === "over") finish();
    }
    scene.draw(game, clock);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
