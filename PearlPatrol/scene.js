function createScene(reef, ocean) {
  const ctx = ocean.getContext("2d");
  const sub = document.getElementById("hero");
  const jelly = new Image();
  jelly.src = "jelly.svg";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let view, w, h;
  let effects = [];

  function resize() {
    w = ocean.clientWidth;
    h = ocean.clientHeight;
    view = Patrol.layout(w, h);
    const ratio = Math.min(devicePixelRatio, 2);
    for (const canvas of [ocean, reef]) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      canvas.getContext("2d").scale(ratio, ratio);
    }
    paintReef(reef.getContext("2d"), w, h);
    return view;
  }

  function circle(x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fill();
  }

  function bubble(x, y, r) {
    circle(x, y, r, "#9bfaff14");
    ctx.lineWidth = Math.max(1, r * 0.07);
    ctx.strokeStyle = "#bcffff7a";
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, r * 0.7, 3.6, 4.45);
    ctx.lineCap = "round";
    ctx.strokeStyle = "#efffffb5";
    ctx.stroke();
  }

  function pearl(x, y, r, t) {
    const glow = ctx.createRadialGradient(x, y, r * 0.7, x, y, r * 2.2);
    glow.addColorStop(0, "#b1fffaa0");
    glow.addColorStop(1, "#a8ffff00");
    circle(x, y, r * 2.2, glow);
    const gloss = ctx.createRadialGradient(x - r * 0.33, y - r * 0.42, 0, x, y, r);
    gloss.addColorStop(0, "#fff");
    gloss.addColorStop(0.45, "#fffdef");
    gloss.addColorStop(0.78, "#ffc7ec");
    gloss.addColorStop(1, "#90aeff");
    circle(x, y, r, gloss);
    ctx.strokeStyle = "#e3fcff";
    ctx.lineWidth = Math.max(1.5, r * 0.12);
    ctx.stroke();
    ctx.save();
    ctx.translate(x + r * 0.76, y - r * 0.78);
    const s = r * (0.42 + Math.sin(t * 3 + x * 0.02) * 0.12);
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(0, -1.3);
    for (let i = 0; i < 4; i++) {
      ctx.quadraticCurveTo(0, 0, 1.3, 0);
      ctx.rotate(Math.PI / 2);
    }
    ctx.fillStyle = "white";
    ctx.fill();
    ctx.restore();
  }

  function enemy(x, y, size, t) {
    if (!jelly.naturalWidth) return;
    const pulse = Math.sin(t * 3.4 + y * 0.07) * 0.045;
    const width = size * (1 - pulse);
    const height = size * (1.1 + pulse);
    ctx.drawImage(jelly, x - width / 2, y - height / 2, width, height);
  }

  function water(t, playing) {
    for (let i = 0; i < 36; i++) {
      const x = ((i * 0.618) % 1) * w + Math.sin(i + t * 0.7) * 12;
      const y = h - ((i * 143.7 + t * (9 + i % 13)) % (h + 36)) + 18;
      bubble(x, y, (2 + (i * 17) % 11) * (playing ? 0.52 : 0.9));
    }
    ctx.fillStyle = "#03487642";
    for (let i = 0; i < 13; i++) {
      const size = Math.min(h, w) * (0.012 + i % 3 * 0.005);
      const x = ((w * (0.04 + (i % 6) * 0.05 + (i > 5 ? 0.47 : 0)) + t * 11) % (w + 80)) - 40;
      const y = h * (0.43 + (i > 5 ? 0.19 : 0) + Math.sin(i * 2) * 0.063);
      ctx.beginPath();
      ctx.ellipse(x, y, size, size * 0.44, 0, 0, 2 * Math.PI);
      ctx.moveTo(x - size * 0.65, y);
      ctx.lineTo(x - size * 1.5, y - size * 0.5);
      ctx.lineTo(x - size * 1.5, y + size * 0.5);
      ctx.fill();
    }
  }

  function intro(t) {
    const size = Math.min(w, h);
    const narrow = w < h;
    const float = Math.sin(t * 1.6) * size * 0.014;
    enemy(w * (narrow ? 0.107 : 0.155), h * 0.55 + float, size * 0.124, t);
    enemy(w * (narrow ? 0.9 : 0.855), h * 0.435 - float, size * 0.102, t);
    for (let i = 0; i < 3; i++) {
      const x = narrow ? w * (0.73 + 0.085 * i) : w * 0.5 + size * (0.255 + 0.085 * i);
      const y = narrow ? h * (0.59 + 0.024 * i) : h * (0.545 + i * 0.035);
      pearl(x, y - float * 0.48, size * (narrow ? 0.024 : 0.019), t);
    }
    for (let i = 0; i < 8; i++) {
      const progress = (t * 0.39 + i / 8) % 1;
      ctx.globalAlpha = 1 - progress;
      bubble(w / 2 - size * (narrow ? 0.22 : 0.16) - progress * size * 0.22,
        h * 0.55 - progress ** 2 * size * 0.19 + Math.sin(i * 7) * 11,
        size * (0.006 + (i % 3) * 0.006));
    }
    ctx.globalAlpha = 1;
  }

  function draw(game, clock) {
    const t = reduced.matches ? 0 : clock;
    ctx.clearRect(0, 0, w, h);
    water(t, !!game);
    if (!game) {
      effects = [];
      intro(t);
      return;
    }
    const { gap, top, unit } = view;
    const x = Patrol.subX * w;
    const y = top + game.y * gap;
    const width = unit * 1.24;
    for (const item of game.objects) {
      const cy = top + item.y * gap;
      if (item.type === "pearl") pearl(w * item.x, cy, unit * 0.135, t);
      else enemy(w * item.x, cy, unit * 0.77, t);
    }

    for (let i = 0; i < 9; i++) {
      const age = (i / 9 + t * 1.1) % 1;
      ctx.globalAlpha = 1 - age;
      bubble(x - width * (0.43 + age * 1.1), y - width * age ** 2 * 0.45 + Math.sin(i) * 5,
        unit * (0.026 + i % 3 * 0.015));
    }
    ctx.save();
    ctx.globalAlpha = game.invulnerable ? 0.62 + Math.sin(t * 22) * 0.24 : 1;
    ctx.translate(x, y);
    ctx.rotate(reduced.matches ? 0 : game.tilt);
    if (sub.naturalWidth) ctx.drawImage(sub, -width * 0.54, -width * 0.365, width, width * 19 / 30);
    ctx.restore();
    ctx.globalAlpha = 1;
    if (game.shield > 0) {
      bubble(x, y, unit * 0.8);
      ctx.strokeStyle = "#8afff3";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x, y, unit * 0.8, -Math.PI / 2, 2 * Math.PI * game.shield / Patrol.shieldTime - Math.PI / 2);
      ctx.stroke();
    }
    effects = effects.filter(effect => game.time - effect.start < 0.55);
    for (const effect of effects) {
      const age = (game.time - effect.start) / 0.55;
      const color = effect.type === "hit" ? "#ff8080" : "#f6ffff";
      ctx.globalAlpha = 1 - age;
      const left = w * effect.x;
      const cy = top + gap * effect.y;
      if (!reduced.matches) {
        for (let i = 0; i < 8; i++) {
          const radius = unit * (0.1 + age * 0.6);
          const angle = i * Math.PI / 4;
          circle(left + Math.cos(angle) * radius, cy + Math.sin(angle) * radius, 3, color);
        }
      }
      ctx.fillStyle = color;
      ctx.font = "900 20px system-ui";
      const label = effect.points ? `+${effect.points}` : effect.type === "hit" ? "−1 ♥" : "Blocked!";
      ctx.fillText(label, left, cy - unit * (0.3 + age * 0.6));
    }
    ctx.globalAlpha = 1;
  }

  function effect(event, start) {
    effects.push({ ...event, start });
  }

  return { resize, draw, effect, clear: () => { effects = []; } };
}
