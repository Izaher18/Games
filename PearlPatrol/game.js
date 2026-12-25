const Patrol = (() => {
  const shieldTime = 2;
  const recharge = 8;
  const subX = 0.21;
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  // Positions use screen fractions horizontally and five lane centers vertically.
  // Sprites scale uniformly, even on tall screens where lanes are farther apart.
  function layout(width, height) {
    const margin = Math.min(100, height * 0.2);
    const gap = (height - 2 * margin) / 4.9;
    const unit = Math.min(gap, width / 7.2);
    return { width, height, unit, gap, top: height / 2 - 2 * gap };
  }

  function create() {
    return {
      phase: "playing", y: 2, target: 2, repeatAt: 0, tilt: 0,
      lives: 3, score: 0, streak: 0, pearls: 0,
      time: 0, shield: 0, cooldown: 0, invulnerable: 0,
      objects: [], nextWave: 0, lane: 2, wave: 0,
    };
  }

  function steer(game, lane) {
    if (game.phase !== "playing") return;
    game.target = clamp(Math.round(lane), 0, 4);
    game.repeatAt = game.time + 0.22;
  }

  function protect(game) {
    if (game.phase !== "playing" || game.cooldown > 0) return false;
    game.shield = shieldTime;
    game.cooldown = shieldTime + recharge;
    return true;
  }

  function spawn(game, random) {
    const difficulty = Math.min(1, game.time / 90);
    const pick = list => list[Math.floor(random() * list.length)];
    const lanes = [0, 1, 2, 3, 4];
    const options = lanes.filter(y => Math.abs(y - game.lane) <= 2 && y !== game.lane);
    if (game.wave) game.lane = pick(options);
    const safe = game.lane;
    const front = 1.08;
    for (let i = 0; i < 3; i++) {
      game.objects.push({ type: "pearl", x: front + i * 0.085, y: safe });
    }
    const hazards = lanes.filter(y => y !== safe);
    const count = 1 + Number(game.wave >= 4) + Number(game.wave >= 18);
    for (let i = 0; i < count; i++) {
      const lane = pick(hazards);
      hazards.splice(hazards.indexOf(lane), 1);
      // Leading the trail leaves room to turn as soon as the last pearl is collected.
      game.objects.push({ type: "jelly", x: front, y: lane });
    }
    game.wave++;
    game.nextWave += 1.55 - 0.62 * difficulty;
  }

  function multiplier(streak) {
    return Math.min(5, 1 + Math.floor(streak / 6));
  }

  function step(game, dt, direction, view, random = Math.random) {
    if (game.phase !== "playing") return [];
    const events = [];
    game.time += dt;
    for (const key of ["shield", "cooldown", "invulnerable"]) {
      game[key] = Math.max(0, game[key] - dt);
    }
    if (direction && game.time >= game.repeatAt) steer(game, game.target + direction);
    const delta = clamp(game.target - game.y, -dt * 5.6, dt * 5.6);
    game.y = clamp(game.y + delta, 0, 4);
    game.tilt += (Math.sign(delta) * 0.18 - game.tilt) * Math.min(1, dt * 10);
    game.nextWave -= dt;
    if (game.nextWave <= 0) spawn(game, random);

    const speed = 0.275 + 0.2 * Math.min(1, game.time / 90);
    for (const item of game.objects) {
      item.x -= dt * speed;
      const dx = (item.x - subX) * view.width / view.unit;
      const dy = (item.y - game.y) * view.gap / view.unit;
      if (item.type === "pearl") {
        if (Math.hypot(dx / 0.63, dy / 0.46) < 1) {
          item.gone = true;
          game.pearls++;
          game.streak++;
          const points = 10 * multiplier(game.streak);
          game.score += points;
          events.push({ ...item, points });
        } else if (dx < -0.63 && !item.missed) {
          item.missed = true;
          game.streak = 0;
        }
      } else if (Math.hypot(dx / 0.62, dy / 0.49) < 1) {
        item.gone = true;
        if (game.shield > 0) {
          events.push({ ...item, type: "block" });
        } else if (!game.invulnerable) {
          game.lives--;
          game.streak = 0;
          game.invulnerable = 1.6;
          events.push({ ...item, type: "hit" });
          if (!game.lives) {
            game.phase = "over";
            break;
          }
        }
      }
    }
    game.objects = game.objects.filter(item => !item.gone && item.x > -0.12);
    return events;
  }

  return { layout, create, steer, protect, multiplier, step, subX, shieldTime, recharge };
})();

if (typeof module !== "undefined") module.exports = Patrol;
