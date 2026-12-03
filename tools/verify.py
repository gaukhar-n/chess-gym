"""Verify mate-in-N puzzles and build an acceptance tree for the app.

Tree format (for N>=2): {uci_user_move: [uci_reply, subtree]} where subtree is
the same format for the remaining plies; at the final ply any mating move is
accepted live in the app, so subtree is {} there.
"""
import chess, json, sys

def mates_in(b, n):
    """True if side to move forces mate in <= n."""
    if n <= 0:
        return False
    moves = list(b.legal_moves)
    # checks first for pruning
    moves.sort(key=lambda m: not b.gives_check(m))
    for m in moves:
        b.push(m)
        if b.is_checkmate():
            b.pop(); return True
        ok = False
        if n > 1 and not b.is_game_over():
            ok = all(_after(b, r, n - 1) for r in list(b.legal_moves))
        b.pop()
        if ok:
            return True
    return False

def _after(b, r, n):
    b.push(r)
    res = mates_in(b, n)
    b.pop()
    return res

def dist(b, n):
    """Smallest k<=n with forced mate in k for side to move, else None."""
    for k in range(1, n + 1):
        if mates_in(b, k):
            return k
    return None

def winning_moves(b, n):
    out = []
    for m in b.legal_moves:
        b.push(m)
        if b.is_checkmate():
            out.append(m)
        elif n > 1 and not b.is_game_over() and all(_after(b, r, n - 1) for r in list(b.legal_moves)):
            out.append(m)
        b.pop()
    return out

def best_defence(b, n):
    """Defender reply that survives longest (b = defender to move)."""
    best, bestd = None, -1
    for r in b.legal_moves:
        b.push(r)
        d = dist(b, n) or 99
        b.pop()
        score = d * 10 + (1 if b.is_capture(r) else 0)
        if score > bestd:
            best, bestd = r, score
    return best

def tree(b, n):
    if n == 1:
        return {}
    t = {}
    for m in winning_moves(b, n):
        b.push(m)
        if b.is_checkmate():
            b.pop(); continue  # faster mate: accepted live anyway
        r = best_defence(b, n - 1)
        b.push(r)
        t[m.uci()] = [r.uci(), tree(b, n - 1)]
        b.pop(); b.pop()
    return t

def check(fen, n):
    b = chess.Board(fen)
    if not b.is_valid():
        return {"error": "invalid", "status": str(b.status())}
    d = dist(b, n)
    if d != n:
        return {"error": f"mate in {d}, wanted {n}"}
    keys = winning_moves(b, n)
    return {"keys": [b.san(k) for k in keys], "tree": tree(b, n)}

if __name__ == "__main__":
    data = json.load(open(sys.argv[1]))
    for p in data:
        r = check(p["fen"], p["n"])
        print(p["id"], p["n"], "ERR " + r["error"] if "error" in r else r["keys"])
