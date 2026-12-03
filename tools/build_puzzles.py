"""Rebuild puzzles.js. Add (name, FEN) pairs to a level list; the build fails if a
position is not a forced mate in exactly that level's number of moves.
Usage: pip install chess && python tools/build_puzzles.py"""
import chess, json, sys
import os
sys.path.insert(0,os.path.dirname(__file__))
from verify import dist, winning_moves, tree
easy=[("Back rank","6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1"),
("Scholar's mate","r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 1"),
("Fool's mate","rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 1"),
("Rook ladder","6k1/R7/8/8/8/8/8/1R4K1 w - - 0 1"),
("Smothered","6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1"),
("Back rank, black","3r2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1"),
("Queen & bishop","r4rk1/ppp2ppp/8/7Q/8/3B4/PPP2PPP/6K1 w - - 0 1"),
("Arabian mate","7k/6R1/5N2/8/8/8/8/7K w - - 0 1"),
("Promote!","k7/2P5/1K6/8/8/8/8/8 w - - 0 1"),
("King & queen","4k3/8/4K3/8/8/8/8/Q7 w - - 0 1"),
("Knight in the corner","6k1/8/8/8/8/3n4/6PP/6RK b - - 0 1"),
("Two rooks, black","6k1/8/8/8/8/1r6/r7/6K1 b - - 0 1"),
("Epaulette","3rkr2/8/8/8/2Q5/8/8/4K3 w - - 0 1")]
med=[("Rook ladder II","6k1/8/8/8/8/8/R7/1R4K1 w - - 0 1"),
("Anastasia's mate","5r1k/4Nppp/8/7Q/8/3R4/8/6K1 w - - 0 1"),
("Légal's trap","r2qkbnr/ppp2ppp/2np4/4N3/2B1P3/2N5/PPPP1PPP/R1BbK2R w KQkq - 0 1"),
("Boden's mate","2kr3r/pp1nqppp/2n5/8/5B2/5Q2/PPP1BPPP/R5K1 w - - 0 1"),
("Philidor's legacy","5r1k/6pp/7N/3Q4/8/8/8/6K1 w - - 0 1"),
("Discovered check","r5k1/5Npp/4Q3/8/8/8/8/6K1 w - - 0 1"),
("Rook & king","6k1/8/5K2/8/8/8/8/R7 w - - 0 1"),
("Rook & king II","5k2/8/4K3/8/8/8/8/7R w - - 0 1"),
("Queen & rook drill","8/k7/5K2/8/5Q2/3R4/2p5/8 w - - 0 1"),
("Queen & knight drill","k7/8/7p/K7/5N2/8/Q5p1/8 w - - 0 1"),
("Queen & knight drill","8/p6K/8/1Q6/8/2p5/4N3/k7 w - - 0 1"),
("Two rooks drill","8/8/7k/6R1/2R5/8/8/3K4 w - - 0 1"),
("Queen & rook drill","2K5/4Q3/1p6/8/8/7R/8/2k5 w - - 0 1"),
("Queen & rook drill","6k1/1K6/8/p7/8/8/5Q2/4R3 w - - 0 1"),
("Two rooks drill","5k2/3p4/pR4K1/8/8/8/2R5/8 w - - 0 1"),
("Queen & rook drill","3K4/8/8/8/k3p3/4R3/8/4Q3 w - - 0 1"),
]
hard=[("Philidor's legacy II","r6k/6pp/4Q3/6N1/8/8/8/6K1 w - - 0 1"),
("Queen & bishop drill","8/8/1p2B1Q1/8/8/3p4/K7/3k4 w - - 0 1"),
("Rook & bishop drill","8/8/8/R4B2/3K2p1/8/8/3k4 w - - 0 1"),
("Two rooks drill","8/2K5/8/7k/3R1R2/8/8/8 w - - 0 1"),
("Queen & knight drill","8/8/p7/8/5K2/8/p7/1QN2k2 w - - 0 1"),
("Queen drill","1k1K4/8/8/8/7Q/8/5p2/8 w - - 0 1"),
("Queen & knight drill","8/p2p4/8/8/Q6N/8/K7/6k1 w - - 0 1"),
("Queen drill","8/2pQ4/8/6k1/4K3/8/8/8 w - - 0 1"),
("Two rooks drill","4k3/8/5R2/8/5R2/K7/8/8 w - - 0 1"),
("Two rooks drill","8/6K1/6R1/8/8/3R4/2k5/8 w - - 0 1"),
("Queen & rook drill","3Q2R1/8/8/8/8/8/2p5/1k3K2 w - - 0 1"),
("Two rooks drill","8/8/6R1/6p1/1K6/8/p6k/3R4 w - - 0 1"),
("Queen & bishop drill","5Q2/8/8/p1K5/8/8/4p3/2B1k3 w - - 0 1"),
("Two rooks drill","8/4K3/1k6/3R4/8/8/8/4R3 w - - 0 1"),
]
out={}
for lvl,n,lst in (("easy",1,easy),("medium",2,med),("hard",3,hard)):
    out[lvl]=[]
    for name,f in lst:
        b=chess.Board(f); assert b.is_valid(),name
        d=dist(b,n); assert d==n,(name,d)
        keys=winning_moves(b,n)
        if n>1: assert len(keys)==1 or name.startswith("Rook ladder"),(name,keys)
        out[lvl].append({"name":name,"fen":f,"n":n,"tree":tree(b,n),"hint":chess.square_name(keys[0].from_square)})
    print(lvl,len(out[lvl]))
for lvl in out:
    for i,p in enumerate(out[lvl]): p["id"]=f"{lvl}-{i+1}"
dest=os.path.join(os.path.dirname(__file__),"..","puzzles.js")
open(dest,"w").write("// Generated and verified by tools/build_puzzles.py — every solution is a proven forced mate.\nwindow.PUZZLES = "+json.dumps(out,separators=(',',':'),ensure_ascii=False)+";\n")
