// A static backdrop, redrawn only when the viewport changes.
function paintSky(canvas) {
  const ctx = canvas.getContext("2d");
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = w * scale;
  canvas.height = h * scale;
  ctx.scale(scale, scale);
  let seed = 47;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  function glow(x, y, radius, color) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, "transparent");
    ctx.fillStyle = gradient;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#080d26");
  sky.addColorStop(0.42, "#1b2051");
  sky.addColorStop(0.67, "#514584");
  sky.addColorStop(0.84, "#ba7799");
  sky.addColorStop(1, "#251d4a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  glow(w * 0.1, h * 0.58, w * 0.42, "#6356c339");
  glow(w * 0.87, h * 0.7, w * 0.45, "#bd82eb33");

  for (let i = 0; i < w * h / 1350; i++) {
    const x = random() * w;
    const y = random() * h * 0.82;
    const r = 0.35 + random() ** 4 * 1.1;
    ctx.globalAlpha = 0.25 + random() * 0.65;
    if (r > 1.28) glow(x, y, 8, "#ccd9ff94");
    ctx.fillStyle = i % 6 ? "#e0e8ff" : "#ffe6a7";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fill();
    if (i % 29 === 0) {
      const s = r * 3 + 2;
      ctx.beginPath();
      ctx.moveTo(x, y - s * 1.3);
      ctx.quadraticCurveTo(x, y, x + s, y);
      ctx.quadraticCurveTo(x, y, x, y + s * 1.3);
      ctx.quadraticCurveTo(x, y, x - s, y);
      ctx.quadraticCurveTo(x, y, x, y - s * 1.3);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}
