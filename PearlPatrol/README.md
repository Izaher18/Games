# Pearl Patrol

Open `index.html` in a browser. No installation, server or network connection is required.

Guide the submarine through five depths. Each wave contains a trail of three pearls. Follow the trail to score and avoid the pink jellyfish. The current speeds up over the first 90 seconds.

- **Steer:** Tap a depth, drag through the water, or use ↑ / ↓ or W / S. A quick key press moves one row; holding the key keeps moving.
- **Shield:** Press Space or tap Shield. Protection lasts two seconds and then recharges for eight seconds.
- **Pause:** Press P or Escape, or use the pause button. Leaving the tab also pauses a dive.
- **Scoring:** Pearls start at 10 points. Every sixth consecutive pearl raises the multiplier, up to 5×. Missing one or getting hit resets it.
- **Lives:** Three unprotected hits end a dive. After a hit you have 1.6 seconds to recover. The results screen lets you copy your score, replay or return to the title.

Best score and sound preference are saved locally when browser storage is available.

Run `node --test` in this folder to check steering, collision timing, scoring and the maximum-speed route. `game.js` contains the rules, `reef.js` paints the backdrop, `scene.js` draws the animated sprites, and `main.js` handles the controls, sound and game screens.
