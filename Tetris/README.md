# Tetris

A Tetris-style stacker in plain HTML, CSS and JavaScript. Open `index.html` in a browser to play.

- ← → or A/D move · ↑ / W / X rotate · Z / Ctrl rotate the other way · ↓ / S soft drop · Space hard drop · C or Shift hold
- Holding left, right, or soft drop repeats after a short DAS delay.
- Clear lines to score. A single is 100×level, double 300, triple 500, tetris 800. Soft drops add 1 per cell, hard drops 2. Combos and back-to-back tetrises add bonuses.
- Completed lines flash, scatter sparks, and float a label (Single / Double / Triple / Tetris!, combo, back-to-back).
- Level rises every 10 lines and the stack falls faster. Slow, Normal, and Fast set the starting gravity; the choice and your best score are remembered per speed.
- Hold stores one piece until you swap it back. Next shows the upcoming three. A ghost piece marks the landing; the active piece pulses while the lock delay ticks.
- Bronze is 2,000 points, silver 5,000, and gold 10,000. The game-over panel and Copy score mention the medal.
- Pause (or P / Esc) freezes the run. Switching away from the tab pauses automatically.
- Watch AI (or I) lets the computer stack, looking one piece ahead. Press any move to take over. Games the AI touched don't count toward your best.
- Sound on plays short tones for moves, clears, and game over. Copy score pastes a short summary when a run ends.
- Rotations use SRS-style wall kicks so pieces can twist near walls and the floor.

`game.js` holds the rules (7-bag pieces, SRS kicks, hold, gravity, locks, combos, medals) and works in the browser or Node. `ai.js` is the autopilot and `main.js` handles drawing, input, and sound.

Run the rules tests with:

```bash
node --test game.test.js
```

The autopilot tries every rotation and column, peeks at the next piece, and scores landings by line clears, holes, height, and bumpiness before rotating, shifting, and hard-dropping.
