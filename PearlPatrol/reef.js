// Paint the detailed parts of the reef only when the viewport changes.
function paintReef(ctx, w, h) {
  let seed = 42;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const size = Math.min(w * 1.3, h);

  function fill(color) {
    ctx.fillStyle = color;
    ctx.fill();
  }

  function ellipse(x, y, rx, ry, color, angle = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    fill(color);
  }

  function gradient(y, length, colors) {
    const paint = ctx.createLinearGradient(0, y, 0, y + length);
    colors.forEach((color, i) => paint.addColorStop(i / (colors.length - 1), color));
    return paint;
  }

  ctx.fillStyle = gradient(0, h, ["#37dace", "#0faec9", "#087cb0", "#07518a", "#072b60"]);
  ctx.fillRect(0, 0, w, h);
  const sunlight = ctx.createRadialGradient(w * 0.46, 0, 0, w * 0.46, 0, h * 0.97);
  sunlight.addColorStop(0, "#caffdca1");
  sunlight.addColorStop(0.58, "#43ffff21");
  sunlight.addColorStop(1, "#33e6ff00");
  ctx.fillStyle = sunlight;
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 23; i++) {
    const x = w * (random() * 1.2 - 0.1);
    const width = (0.01 + random() ** 2 * 0.12) * w;
    const shift = (x - w * 0.66) * 0.62 - w * 0.06;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + width, 0);
    ctx.lineTo(x + width * 2 + shift, h);
    ctx.lineTo(x + shift, h);
    fill(gradient(0, h * 0.86, ["#defff52b", "#c0ffff00"]));
  }
  for (let i = 0; i < 180; i++) {
    const y = random() ** 3;
    ellipse(random() * w, y * h * 0.088, random() * size * 0.14, 1 + random() * 4,
      y < 0.32 ? "#dcfff850" : "#b2fff72b", random() * 0.05 - 0.025);
  }
  for (let i = 0; i < w * h / 2900; i++) {
    const r = 0.6 + random() ** 4 * 2;
    ellipse(random() * w, random() * h, r, r, "#e0ffff43");
  }

  function kelp(x, y, length, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(length, length);
    ctx.rotate(random() * 0.75 - 0.375);
    ctx.beginPath();
    ctx.moveTo(-0.08, 0);
    ctx.bezierCurveTo(0.08, -0.42, -0.24, -0.63, 0.07, -1);
    ctx.bezierCurveTo(-0.05, -0.62, 0.26, -0.42, 0.08, 0);
    fill(color);
    ctx.restore();
  }

  function coral(x, y, length) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(length, length);
    ctx.lineCap = "round";
    const shades = ["#ffb36b", "#ff9263", "#ff726d", "#ec566f", "#c84374"];
    function stem(depth, width, height) {
      ctx.strokeStyle = shades[depth];
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(0.035, -height / 2, 0, -height);
      ctx.stroke();
      if (!depth) return;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(0, -height * (side < 0 ? 0.72 : 1));
        ctx.rotate(side * (0.25 + random() * 0.74));
        stem(depth - 1, width * 0.75, height * (0.58 + random() * 0.25));
        ctx.restore();
      }
    }
    stem(4, 0.12, 0.38);
    ctx.restore();
  }

  // Distant rock shelves and seagrass recede into the blue.
  for (let layer = 0; layer < 3; layer++) {
    const color = ["#086da1", "#06558a", "#083e70"][layer];
    for (let x = -size * 0.1; x < w + size * 0.15; x += size * 0.075) {
      const side = Math.abs(x / w - 0.5) * 2;
      const y = h * (0.83 + layer * 0.075 - side ** 3 * 0.21 + random() * 0.09);
      const radius = size * (0.05 + random() * 0.12);
      for (let i = 0; i < 6; i++) {
        kelp(x + random() * radius, y, radius * (0.6 + random()), color);
      }
      ellipse(x, y + radius, radius * 1.4, radius * 1.35, color);
      ctx.fillStyle = color;
      ctx.fillRect(x - radius, y + radius, 2 * radius, h);
    }
  }

  function tubes(x, y, scale) {
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(i * 0.31 - 0.5);
      const r = scale * (0.11 + random() * 0.055);
      const high = scale * (0.55 + random() * 0.45);
      ctx.fillStyle = gradient(-high, high, ["#bf86f5", "#633cb9", "#372e86"]);
      ctx.fillRect(-r, -high, r * 2, high);
      ellipse(0, -high, r, r * 0.58, "#edafff");
      ellipse(0, -high, r * 0.7, r * 0.36, "#5a328a");
      ctx.restore();
    }
  }

  for (const side of [0, 1]) {
    ctx.save();
    if (side) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    const edge = Math.min(size, w * 0.68);
    for (let i = 0; i < 26; i++) {
      const x = random() * edge * 0.28;
      kelp(x, h, (edge * 0.48 - x) * (0.5 + random() * 0.48),
        ["#05375f", "#066580", "#088f98", "#11b1ac"][i % 4]);
    }
    coral(edge * 0.085, h - edge * 0.035, edge * (side ? 0.23 : 0.3));
    tubes(edge * (side ? 0.24 : 0.18), h, edge * (side ? 0.19 : 0.14));
    for (let i = 0; i < 12; i++) {
      const x = random() * edge * 0.38;
      kelp(x, h + 5, edge * (0.06 + random() * 0.095), i % 2 ? "#087988" : "#13b6a6");
    }
    for (let i = 0; i < 16; i++) {
      const x = edge * random() * 0.48;
      const r = edge * (0.09 - x / edge * 0.1);
      ellipse(x, h + r * 0.45, r * 1.4, r, "#092850");
    }
    ctx.restore();
  }
}
