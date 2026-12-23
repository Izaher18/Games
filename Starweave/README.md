# Starweave

Open `index.html` in a browser. No installation, network connection or build step is needed.

Rotate the tiles to connect every path and star to the sun. A thread glows only when its ends match all the way back to the sun. The sun and four-way junctions are fixed. Start with the corners: no thread should point off the board.

- Tap or click to turn clockwise. Right-click or Shift-click to turn counterclockwise.
- Use the arrow keys to move, then Space or Enter to turn.
- Z undoes the last turn. R restarts the puzzle. H turns one tile as a hint.
- **Levels** contains 18 puzzles from 5×5 to 7×7. **Daily** opens a shared 6×6 puzzle based on the UTC date.
- Unfinished puzzles, best moves and sound preferences are saved in the browser when local storage is available. Returning to a puzzle restores its undo history.
- Hints count toward completion but exclude the run from personal bests, even after undo. Restart for another unassisted attempt. **Copy score** shares your result after a win.

## Development
Run `node --test` from this directory. `game.js` handles connections, turns, saves and hints. `levels.js` builds a tree from the sun and scrambles it with a seeded generator. A tree of N tiles has N−1 connections, so reaching every tile guarantees that no loose ends remain.

`board.js` renders the SVG tiles, `sky.js` paints the landscape and `main.js` handles interaction, storage and audio.
