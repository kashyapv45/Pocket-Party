"use client";
import { useState } from "react";
import { BoardGame, Dot } from "@/components/board";
import { Button, Screen } from "@/components/ui";
import { legalMoves, moveChecker, newCheckers, type Sq } from "@/lib/checkers";

const SIDE = { 1: { name: "Red", color: "#c2283a" }, 2: { name: "Black", color: "#1d2433" } } as const;

function Game({ restart }: { restart: () => void }) {
  const [s, setS] = useState(newCheckers);
  const [picked, setPicked] = useState<Sq | null>(null);
  const moves = legalMoves(s);
  const from = s.chain ?? picked; // mid multi-jump, the jumping piece stays selected
  const targets = from ? moves.filter((m) => m.from[0] === from[0] && m.from[1] === from[1]) : [];
  const movable = (r: number, c: number) => moves.some((m) => m.from[0] === r && m.from[1] === c);
  const mustJump = moves.some((m) => m.capture);

  const tap = (r: number, c: number) => {
    const t = targets.find((m) => m.to[0] === r && m.to[1] === c);
    if (t) {
      setS((x) => moveChecker(x, t.from, t.to));
      setPicked(null);
    } else if (!s.chain && movable(r, c)) setPicked([r, c]);
    else setPicked(null);
  };

  const side = SIDE[s.winner || s.turn];
  return (
    <Screen title="Checkers" kicker="Board game · Pass & Play" actions={s.winner ? <Button onClick={restart}>Play again</Button> : undefined}>
      <p className="flex items-center justify-center gap-2 font-serif text-xl font-bold">
        <Dot color={side.color} className="h-5 w-5" />
        {s.winner ? `${side.name} wins!` : `${side.name}'s turn`}
      </p>
      {!s.winner && (
        <p className="text-center text-sm text-ink/80">{s.chain ? "Keep jumping with the same piece." : mustJump ? "You must take a piece." : "Tap a piece, then where it goes."}</p>
      )}
      <div className="overflow-hidden rounded-[var(--radius-sm)] border-4 border-[#8a5a2b] shadow-[var(--card-shadow)]">
        <div className="grid grid-cols-8">
          {s.board.map((row, r) =>
            row.map((pc, c) => {
              const dark = (r + c) % 2 === 1;
              const target = targets.some((m) => m.to[0] === r && m.to[1] === c);
              const isFrom = from && from[0] === r && from[1] === c;
              return (
                <button
                  key={`${r}-${c}`}
                  aria-label={`${pc ? `${SIDE[pc.p].name}${pc.king ? " king" : ""}` : target ? "Move here" : "Empty"} row ${8 - r} column ${c + 1}`}
                  disabled={!dark || !!s.winner}
                  onClick={() => tap(r, c)}
                  className="relative grid aspect-square place-items-center"
                  style={{ background: dark ? "#1d6e4f" : "#f3e6c4" }}
                >
                  {target && <span className="h-1/3 w-1/3 rounded-full bg-amber/80 shadow-[0_0_10px_rgb(var(--glow)/.8)]" />}
                  {pc && (
                    <span
                      className={`grid h-[78%] w-[78%] place-items-center rounded-full border-2 text-sm font-black text-amber shadow-[inset_0_-4px_0_rgb(0_0_0/.3),0_3px_6px_rgb(0_0_0/.4)] ${isFrom ? "ring-4 ring-amber" : movable(r, c) && !s.chain ? "ring-2 ring-white/70" : ""}`}
                      style={{ background: SIDE[pc.p].color, borderColor: pc.p === 1 ? "#ff8a8a" : "#4b5563" }}
                    >
                      {pc.king && "♛"}
                    </span>
                  )}
                </button>
              );
            }),
          )}
        </div>
      </div>
    </Screen>
  );
}

export default function Checkers() {
  return (
    <BoardGame title="Checkers" min={2} max={2} rules="Move diagonally forward one square. Jump over an opponent's piece to take it; if you can take, you must, and keep jumping while you can. Reach the far side to become a king that moves both ways. Take all their pieces or leave them stuck to win.">
      {(_, restart) => <Game restart={restart} />}
    </BoardGame>
  );
}
