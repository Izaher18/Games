/**
 * Tetris autopilot.
 *
 * Tries every rotation and column for the active piece, hard-drops in a copy of
 * the well, then peeks at the next queue piece before scoring the stack. Prefers
 * line clears, few holes, low height, and a flat surface.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./game.js"));
  } else {
    root.TetrisAI = factory(root.Tetris);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (Tetris) {
  "use strict";

  function cloneState(state) {
    return {
      ...state,
      grid: state.grid.map((row) => row.slice()),
      bag: state.bag.slice(),
      next: state.next.slice(),
      active: state.active ? { ...state.active } : null,
    };
  }

  function columnHeights(grid) {
    const heights = Array(Tetris.WIDTH).fill(0);
    for (let x = 0; x < Tetris.WIDTH; x += 1) {
      for (let y = 0; y < Tetris.HEIGHT; y += 1) {
        if (grid[y][x] !== null) {
          heights[x] = Tetris.HEIGHT - y;
          break;
        }
      }
    }
    return heights;
  }

  function evaluate(grid, cleared) {
    const heights = columnHeights(grid);
    let aggregate = 0;
    let bump = 0;
    let holes = 0;
    for (let x = 0; x < heights.length; x += 1) {
      aggregate += heights[x];
      if (x > 0) bump += Math.abs(heights[x] - heights[x - 1]);
      let blockSeen = false;
      for (let y = 0; y < Tetris.HEIGHT; y += 1) {
        if (grid[y][x] !== null) blockSeen = true;
        else if (blockSeen) holes += 1;
      }
    }
    return cleared * 760 - aggregate * 18 - holes * 140 - bump * 12;
  }

  function dropPiece(grid, type, rotation, x) {
    const piece = {
      type,
      rotation,
      x,
      y: type === "I" ? -1 : 0,
    };
    const probe = { grid, active: piece };
    if (!Tetris.fits(probe, piece)) return null;
    while (Tetris.fits(probe, { ...piece, y: piece.y + 1 })) piece.y += 1;
    const nextGrid = grid.map((row) => row.slice());
    Tetris.cellsOf(piece).forEach(({ x: cx, y: cy }) => {
      if (cy >= 0 && cy < Tetris.HEIGHT && cx >= 0 && cx < Tetris.WIDTH) {
        nextGrid[cy][cx] = type;
      }
    });
    const kept = nextGrid.filter((row) => row.some((cell) => cell === null));
    const cleared = Tetris.HEIGHT - kept.length;
    while (kept.length < Tetris.HEIGHT) kept.unshift(Array(Tetris.WIDTH).fill(null));
    return { grid: kept, cleared };
  }

  function bestFollowUp(grid, type) {
    if (!type) return evaluate(grid, 0);
    let best = -Infinity;
    for (let rotation = 0; rotation < 4; rotation += 1) {
      for (let x = -2; x < Tetris.WIDTH; x += 1) {
        const landed = dropPiece(grid, type, rotation, x);
        if (!landed) continue;
        const score = evaluate(landed.grid, landed.cleared);
        if (score > best) best = score;
      }
    }
    return best === -Infinity ? evaluate(grid, 0) : best;
  }

  function bestPlan(state) {
    if (!state || state.status !== "playing" || !state.active || state.clearing) return null;
    const upcoming = state.next[0] || null;
    let best = null;
    for (let rotation = 0; rotation < 4; rotation += 1) {
      for (let x = -2; x < Tetris.WIDTH; x += 1) {
        const landed = dropPiece(state.grid, state.active.type, rotation, x);
        if (!landed) continue;
        const now = evaluate(landed.grid, landed.cleared);
        const later = bestFollowUp(landed.grid, upcoming);
        const score = now + later * 0.7;
        if (!best || score > best.score) {
          best = {
            score,
            rotation,
            x,
            cleared: landed.cleared,
          };
        }
      }
    }
    return best;
  }

  /**
   * Returns one input to apply this frame: "left", "right", "rotate",
   * "hard", or null when waiting.
   */
  function chooseMove(state) {
    const plan = bestPlan(state);
    if (!plan || !state.active) return null;
    if (state.active.rotation !== plan.rotation) return "rotate";
    if (state.active.x < plan.x) return "right";
    if (state.active.x > plan.x) return "left";
    return "hard";
  }

  return { bestPlan, chooseMove, evaluate, dropPiece };
});
