# chess gym

Tiny, cute, minimal checkmate workouts. Pick a level, find the mate, keep your streak.

| level  | what you train | puzzles |
|--------|----------------|---------|
| easy   | mate in 1      | 13      |
| medium | mate in 2      | 16      |
| hard   | mate in 3      | 14      |

Puzzles include classic patterns (back rank, smothered, Arabian, Anastasia, Boden, Légal's trap, Philidor's legacy) plus endgame drills. Every solution was checked by a solver (`tools/verify.py`), so each one is a proven forced mate. In mate-in-2 and mate-in-3 puzzles, any move that still forces mate counts as correct, and the opponent always plays its toughest defence.

## Features

- Tap a piece, then a square. Dots show the legal moves.
- **hint**: one tap highlights the piece to move, a second tap selects it.
- **show** plays the solution, and **retry** resets the puzzle.
- Progress dots and a streak counter (solves without a hint or a mistake), saved in your browser.
- Light and dark themes, and it works on phones.
- No build step and no framework. It's plain HTML, CSS and JS.

## Run it

Open `index.html` in a browser. That's it.

## Put it on GitHub Pages

1. Push this folder to a GitHub repo (see below).
2. On GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, pick `main` and `/ (root)`, and save.
4. After a minute your app is live at `https://<your-username>.github.io/chess-gym/`.

## Push to GitHub

Create an empty repo named `chess-gym` on github.com (no README), then run:

```bash
cd chess-gym
git init
git add .
git commit -m "chess gym: first workout"
git branch -M main
git remote add origin https://github.com/<your-username>/chess-gym.git
git push -u origin main
```

## Add your own puzzles

Puzzles live in `puzzles.js`. To add more, add a name and FEN to the right level in `tools/build_puzzles.py`, then run `pip install chess` and `python tools/build_puzzles.py`. The script refuses any position that isn't a forced mate in exactly that many moves.

## Credits

- Move generation: [chess.js](https://github.com/jhlywa/chess.js) (BSD-2-Clause, bundled in `vendor/`)
- Pieces and coach: drawn for this project
- Fonts: Fredoka and Nunito from Google Fonts

MIT licensed. See `LICENSE`.
