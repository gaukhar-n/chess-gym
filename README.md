# ♟ Chess Gym

A minimal, cute checkmate trainer. Pick a level, find the mate and keep your streak.

**[▶ Play it live](https://gaukhar-n.github.io/chess-gym/)**

## Features

- **3 levels:** easy (mate in 1), medium (mate in 2) and hard (mate in 3), with 43 puzzles in total
- **Classic patterns:** back-rank, smothered, Arabian, Anastasia's and Boden's mates, Légal's trap and Philidor's legacy, plus endgame drills
- **Verified puzzles:** a solver proves that every puzzle is a forced mate
- **Fair checking:** any winning move counts, and the opponent always plays its best defence
- **Hints, solution replay and retry**
- **Progress dots and a streak counter**, saved in the browser
- **Light and dark themes**, a phone-friendly layout and keyboard shortcuts

## Tech

- **Front end:** plain HTML, CSS and JavaScript, with no framework or build step
- **Chess logic:** [chess.js](https://github.com/jhlywa/chess.js)
- **Puzzle verification:** a Python mate-search solver ([python-chess](https://github.com/niklasf/python-chess)) checks each puzzle and builds its solution tree
- **Graphics:** custom SVG pieces

## Run locally

Open `index.html` in a browser.

## Add puzzles

```bash
pip install chess
# add ("Name", "<FEN>") to a level in tools/build_puzzles.py
python tools/build_puzzles.py
```

## License

MIT
