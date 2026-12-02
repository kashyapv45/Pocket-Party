"use client";
import { useState } from "react";
import { BoardGame, SEATS, TurnPill } from "@/components/board";
import { Button, Screen } from "@/components/ui";
import { COLS, drop, newFour } from "@/lib/four";

// Seat 0 (Red) is player 1, seat 2 (Yellow) is player 2: the classic red vs yellow.
const seatOf = (p: number) => (p === 1 ? 0 : 2);

function Game({ restart }: { restart: () => void }) {
  const [s, setS] = useState(newFour);
  const win = (r: number, c: number) => s.line.some(([lr, lc]) => lr === r && lc === c);
  return (
    <Screen
      title="Four in a Row"
      kicker="Board game · Pass & Play"
      actions={s.winner ? <Button onClick={restart}>Play again</Button> : undefined}
    >
      {s.winner === "draw" ? (
        <p className="text-center font-serif text-xl font-bold">Board full: it&apos;s a draw!</p>
      ) : (
        <TurnPill seat={seatOf(s.winner || s.turn)} text={s.winner ? `${SEATS[seatOf(s.winner)].name} wins!` : undefined} />
      )}
      <div className="rounded-[var(--radius)] border-4 border-[#1b4fa0] bg-[#2f6fd0] p-2 shadow-[var(--card-shadow)]">
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: COLS }, (_, c) => (
            <button
              key={c}
              aria-label={`Drop in column ${c + 1}`}
              disabled={!!s.winner || !!s.board[0][c]}
              onClick={() => setS((x) => drop(x, c))}
              className="flex flex-col gap-1.5 rounded-lg p-0.5 transition enabled:hover:bg-white/15"
            >
              {s.board.map((row, r) => (
                <span
                  key={r}
                  className={`aspect-square w-full rounded-full shadow-[inset_0_3px_6px_rgb(0_0_0/.35)] ${win(r, c) ? "ring-4 ring-white" : ""}`}
                  style={{ background: row[c] ? SEATS[seatOf(row[c])].color : "#0e3b2c" }}
                />
              ))}
            </button>
          ))}
        </div>
      </div>
      <p className="text-center font-mono text-xs uppercase tracking-widest text-ink/70">Tap a column to drop a disc</p>
    </Screen>
  );
}

export default function FourInARow() {
  return (
    <BoardGame title="Four in a Row" min={2} max={2} rules="Take turns dropping a disc into a column. The first to line up four of their colour across, down or diagonally wins.">
      {(_, restart) => <Game restart={restart} />}
    </BoardGame>
  );
}
