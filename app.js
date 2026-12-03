/* Chess Gym — tiny checkmate workouts. No build step, no framework. */
(function () {
  "use strict";
  const LEVELS = ["easy", "medium", "hard"];
  const STORE_KEY = "chess-gym-v1";
  const $ = (id) => document.getElementById(id);
  const boardEl = $("board"), sayEl = $("say"), buddy = $("buddy");

  // ---------- saved progress (per browser) ----------
  let saved = { level: "easy", idx: { easy: 0, medium: 0, hard: 0 }, solved: {}, streak: 0 };
  try { Object.assign(saved, JSON.parse(localStorage.getItem(STORE_KEY)) || {}); } catch (e) {}
  const persist = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(saved)); } catch (e) {} };

  // ---------- puzzle state ----------
  let puzzle, game, node, movesLeft, selected = null, hintSq = null, busy = false;
  let lastMove = null, helped = false, finished = false, animFrom = null;
  const N = { 1: "1", 2: "2", 3: "3" };

  function load(level, idx) {
    const list = PUZZLES[level];
    idx = (idx + list.length) % list.length;
    saved.level = level; saved.idx[level] = idx; persist();
    puzzle = list[idx];
    game = new Chess(puzzle.fen);
    node = puzzle.tree; movesLeft = puzzle.n;
    selected = hintSq = lastMove = animFrom = null;
    helped = finished = busy = false;
    $("p-name").textContent = puzzle.name;
    $("p-count").textContent = (idx + 1) + " / " + list.length;
    LEVELS.forEach((l) => $("lv-" + l).setAttribute("aria-pressed", String(l === level)));
    mood("");
    say(sideName() + " to move. Find mate in " + N[puzzle.n] + ".");
    renderReps(); render();
  }

  const sideName = () => (game.turn() === "w" ? "White" : "Black");
  const flipped = () => new Chess(puzzle.fen).turn() === "b";
  function say(html) { sayEl.innerHTML = html; }
  function mood(m) {
    buddy.classList.remove("happy", "oops");
    if (m) { void buddy.getBoundingClientRect(); buddy.classList.add(m); }
  }

  // ---------- rendering ----------
  function squareAt(row, col) {
    const f = flipped();
    const file = "abcdefgh"[f ? 7 - col : col];
    const rank = f ? row + 1 : 8 - row;
    return file + rank;
  }
  function pieceSvg(p) {
    const cls = p.color === "w" ? "w" : "bk";
    return '<svg class="piece ' + cls + '" viewBox="0 0 100 100">' + SHAPES[p.type] + '</svg>';
  }
  const SHAPES = {
    p: '<path class="b" d="M33 80 Q35 58 45 53 A15 15 0 1 1 55 53 Q65 58 67 80 Z"/><rect class="b" x="26" y="78" width="48" height="10" rx="5"/><circle class="e" cx="45" cy="40" r="2.6"/><circle class="e" cx="55" cy="40" r="2.6"/>',
    r: '<path class="b" d="M30 18 h9 v7 h7 v-7 h8 v7 h7 v-7 h9 v20 l-5 4 l3 36 h-40 l3 -36 l-5 -4 Z"/><rect class="b" x="25" y="78" width="50" height="10" rx="5"/><circle class="e" cx="44" cy="52" r="2.6"/><circle class="e" cx="56" cy="52" r="2.6"/>',
    b: '<circle class="b" cx="50" cy="15" r="5"/><path class="b" d="M50 21 C66 32 67 52 58 62 L62 79 L38 79 L42 62 C33 52 34 32 50 21 Z"/><path class="s" d="M55 32 L48 42"/><rect class="b" x="26" y="78" width="48" height="10" rx="5"/><circle class="e" cx="45" cy="51" r="2.6"/><circle class="e" cx="55" cy="51" r="2.6"/>',
    n: '<path class="b" d="M68 79 C70 58 68 36 56 24 L53 13 L46 21 C37 25 29 36 25 47 C23 54 30 58 37 53 L44 49 C42 59 35 67 33 79 Z"/><rect class="b" x="26" y="78" width="48" height="10" rx="5"/><circle class="e" cx="45" cy="34" r="2.6"/>',
    q: '<path class="b" d="M31 79 L35 52 L22 30 L38 42 L42 22 L50 40 L58 22 L62 42 L78 30 L65 52 L69 79 Z"/><circle class="b" cx="22" cy="28" r="4"/><circle class="b" cx="42" cy="19" r="4"/><circle class="b" cx="58" cy="19" r="4"/><circle class="b" cx="78" cy="28" r="4"/><rect class="b" x="24" y="78" width="52" height="10" rx="5"/><circle class="e" cx="44" cy="62" r="2.6"/><circle class="e" cx="56" cy="62" r="2.6"/>',
    k: '<path class="s" d="M50 8 V24 M43 15 H57"/><path class="b" d="M34 79 L38 48 C28 42 31 29 43 29 L57 29 C69 29 72 42 62 48 L66 79 Z"/><rect class="b" x="24" y="78" width="52" height="10" rx="5"/><circle class="e" cx="44" cy="58" r="2.6"/><circle class="e" cx="56" cy="58" r="2.6"/>',
  };
  const NAMES = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };

  function render() {
    const targets = selected ? game.moves({ square: selected, verbose: true }) : [];
    const checkSq = game.inCheck() ? findKing(game.turn()) : null;
    let html = "";
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const sq = squareAt(row, col);
        const p = game.get(sq);
        const dark = (row + col) % 2 === 1;
        const cls = ["sq"];
        if (dark) cls.push("dark");
        if (lastMove && (sq === lastMove.from || sq === lastMove.to)) cls.push("last");
        if (sq === selected) cls.push("sel");
        if (sq === checkSq) cls.push("check");
        if (sq === hintSq) cls.push("hint");
        const t = targets.find((m) => m.to === sq);
        let inner = p ? pieceSvg(p) : "";
        if (t) inner += t.captured ? '<span class="ring"></span>' : '<span class="dot"></span>';
        if (col === 0) inner += '<span class="coord r">' + sq[1] + "</span>";
        if (row === 7) inner += '<span class="coord f">' + sq[0] + "</span>";
        const label = sq + (p ? " " + (p.color === "w" ? "white " : "black ") + NAMES[p.type] : "");
        html += '<button type="button" class="' + cls.join(" ") + '" data-sq="' + sq + '" aria-label="' + label + '">' + inner + "</button>";
      }
    }
    boardEl.innerHTML = html;
    if (animFrom) slide(animFrom.from, animFrom.to);
    animFrom = null;
  }
  function findKing(color) {
    for (const row of game.board()) for (const c of row) if (c && c.type === "k" && c.color === color) return c.square;
    return null;
  }
  function coords(sq) {
    let col = sq.charCodeAt(0) - 97, row = 8 - +sq[1];
    if (flipped()) { col = 7 - col; row = 7 - row; }
    return [col, row];
  }
  function slide(from, to) {
    const el = boardEl.querySelector('[data-sq="' + to + '"] .piece');
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const [c1, r1] = coords(from), [c2, r2] = coords(to);
    const size = boardEl.clientWidth / 8;
    el.style.transition = "none";
    el.style.transform = "translate(" + (c1 - c2) * size + "px," + (r1 - r2) * size + "px)";
    el.style.zIndex = 2;
    requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transition = ""; el.style.transform = ""; }));
  }

  function renderReps() {
    const list = PUZZLES[saved.level];
    $("reps").innerHTML = list.map((p, i) =>
      '<button type="button" class="rep' + (saved.solved[p.id] ? " done" : "") + (i === saved.idx[saved.level] ? " current" : "") +
      '" data-i="' + i + '" aria-label="Puzzle ' + (i + 1) + (saved.solved[p.id] ? ", solved" : "") + '"></button>').join("");
    $("streak-n").textContent = saved.streak;
  }

  // ---------- moves ----------
  function play(from, to) {
    const promo = game.get(from).type === "p" && (to[1] === "8" || to[1] === "1") ? "q" : undefined;
    let mv;
    try { mv = game.move({ from, to, promotion: promo }); } catch (e) { return false; }
    if (!mv) return false;
    lastMove = mv; animFrom = { from, to }; selected = null; hintSq = null;
    return mv;
  }

  function userMove(from, to) {
    const mv = play(from, to);
    if (!mv) return;
    const uci = mv.from + mv.to + (mv.promotion || "");
    render();
    if (game.isCheckmate()) return solved(mv.san);
    if (movesLeft > 1 && node[uci]) {
      const [reply, sub] = node[uci];
      busy = true;
      say("Good. <em>Thinking…</em>");
      setTimeout(() => {
        const r = play(reply.slice(0, 2), reply.slice(2, 4));
        node = sub; movesLeft--; busy = false;
        render();
        say("Nice. They answered " + r.san + ". Mate in " + movesLeft + " now.");
      }, 450);
      return;
    }
    wrong(mv.san);
  }

  function wrong(san) {
    busy = true; helped = true;
    saved.streak = 0; persist(); renderReps();
    mood("oops");
    say(san + " isn't it. Try again.");
    boardEl.classList.remove("shake"); void boardEl.offsetWidth; boardEl.classList.add("shake");
    setTimeout(() => {
      game.undo(); lastMove = null; busy = false;
      const hist = game.history({ verbose: true });
      lastMove = hist[hist.length - 1] || null;
      render();
    }, 650);
  }

  function solved(san) {
    finished = true;
    const first = !saved.solved[puzzle.id];
    saved.solved[puzzle.id] = true;
    saved.streak = helped ? 0 : saved.streak + 1;
    persist(); renderReps();
    mood("happy");
    const left = PUZZLES[saved.level].filter((p) => !saved.solved[p.id]).length;
    say(san + " — checkmate! " + (helped ? "Solved with a little help." : first ? "Clean solve." : "Still got it.") +
      (left === 0 ? " Level complete!" : ""));
  }

  // first move of a winning line from the current position
  function bestFrom() {
    if (movesLeft > 1) { const k = Object.keys(node)[0]; return k && { from: k.slice(0, 2), to: k.slice(2, 4) }; }
    for (const m of game.moves({ verbose: true })) {
      game.move(m); const mate = game.isCheckmate(); game.undo();
      if (mate) return m;
    }
    return null;
  }

  // ---------- input ----------
  boardEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".sq");
    if (!btn || busy || finished) return;
    const sq = btn.dataset.sq, p = game.get(sq);
    if (selected && sq !== selected && game.moves({ square: selected, verbose: true }).some((m) => m.to === sq)) {
      return userMove(selected, sq);
    }
    selected = p && p.color === game.turn() && sq !== selected ? sq : null;
    render();
    if (selected) boardEl.querySelector('[data-sq="' + selected + '"]').focus();
  });

  $("levels").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-level]");
    if (b) load(b.dataset.level, saved.idx[b.dataset.level]);
  });
  $("reps").addEventListener("click", (e) => {
    const b = e.target.closest(".rep");
    if (b) load(saved.level, +b.dataset.i);
  });
  $("btn-next").onclick = () => load(saved.level, saved.idx[saved.level] + 1);
  $("btn-prev").onclick = () => load(saved.level, saved.idx[saved.level] - 1);
  $("btn-retry").onclick = () => load(saved.level, saved.idx[saved.level]);
  $("btn-hint").onclick = hint;
  $("btn-show").onclick = showSolution;

  function hint() {
    if (busy || finished) return;
    const m = bestFrom(); if (!m) return;
    helped = true;
    if (hintSq === m.from) { selected = m.from; say("Move this piece. The dots show where it can go."); }
    else { hintSq = m.from; say("Look at this piece."); }
    render();
  }

  function showSolution() {
    if (busy) return;
    if (finished) return;
    helped = true; busy = true;
    saved.streak = 0; persist(); renderReps();
    const step = () => {
      const m = bestFrom();
      const mv = play(m.from, m.to);
      const uci = mv.from + mv.to + (mv.promotion || "");
      render();
      if (game.isCheckmate()) {
        busy = false; finished = true; mood("");
        say(mv.san + " is mate. Retry it on your own for the rep.");
        return;
      }
      const [reply, sub] = node[uci];
      setTimeout(() => {
        play(reply.slice(0, 2), reply.slice(2, 4));
        node = sub; movesLeft--; render();
        setTimeout(step, 650);
      }, 650);
    };
    say("Watch closely…");
    step();
  }

  document.addEventListener("keydown", (e) => {
    if (e.target.closest && e.target.closest("input, textarea")) return;
    if (e.key === "ArrowRight") $("btn-next").click();
    else if (e.key === "ArrowLeft") $("btn-prev").click();
    else if (e.key === "h") hint();
    else if (e.key === "r") $("btn-retry").click();
  });

  const startLevel = LEVELS.includes(saved.level) ? saved.level : "easy";
  load(startLevel, saved.idx[startLevel] || 0);
})();
