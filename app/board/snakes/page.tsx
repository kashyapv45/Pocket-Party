"use client";
import { useState } from "react";
import { BoardGame, Die, Dot, SEATS, TurnPill, rollDie } from "@/components/board";
import { Button, Screen, Sleeve } from "@/components/ui";
import { LADDERS, SNAKES, newSnakes, rollSnakes, squareXY } from "@/lib/snakes";

function Ladder({ from, to }: { from: number; to: number }) {
  const [x1, y1] = squareXY(from);
  const [x2, y2] = squareXY(to);
  const len = Math.hypot(x2 - x1, y2 - y1);
  const [nx, ny] = [((y2 - y1) / len) * 0.17, (-(x2 - x1) / len) * 0.17]; // half the rail gap, perpendicular
  const rungs = Math.max(2, Math.round(len * 1.6));
  return (
    <g stroke="#8a5a2b" strokeWidth={0.09} strokeLinecap="round">
      <line x1={x1 + nx} y1={y1 + ny} x2={x2 + nx} y2={y2 + ny} />
      <line x1={x1 - nx} y1={y1 - ny} x2={x2 - nx} y2={y2 - ny} />
      {Array.from({ length: rungs }, (_, i) => {
        const t = (i + 0.5) / rungs;
        const [cx, cy] = [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
        return <line key={i} x1={cx + nx} y1={cy + ny} x2={cx - nx} y2={cy - ny} strokeWidth={0.06} />;
      })}
    </g>
  );
}

function Snake({ head, tail }: { head: number; tail: number }) {
  const [x1, y1] = squareXY(head);
  const [x2, y2] = squareXY(tail);
  const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2];
  const [dx, dy] = [(y2 - y1) * 0.25, -(x2 - x1) * 0.25]; // sideways wiggle
  const d = `M${x1} ${y1} C${mx + dx} ${(y1 + my) / 2 + dy}, ${mx - dx} ${(my + y2) / 2 - dy}, ${x2} ${y2}`;
  return (
    <g>
      <path d={d} fill="none" stroke="#1d6e4f" strokeWidth={0.3} strokeLinecap="round" />
      <path d={d} fill="none" stroke="#7ed3a2" strokeWidth={0.12} strokeLinecap="round" strokeDasharray="0.15 0.2" />
      <circle cx={x1} cy={y1} r={0.24} fill="#1d6e4f" />
      <circle cx={x1 - 0.08} cy={y1 - 0.06} r={0.05} fill="#fff" />
      <circle cx={x1 + 0.08} cy={y1 - 0.06} r={0.05} fill="#fff" />
    </g>
  );
}

const OFFSETS = [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2], [0, -0.25], [0, 0.25]];

function Game({ players, restart }: { players: number; restart: () => void }) {
  const [s, setS] = useState(() => newSnakes(players));
  const last = s.last;
  const story = !last
    ? "Roll the die to start. A 6 rolls again."
    : last.from + last.die > 100
      ? `${SEATS[last.seat].name} needs an exact roll to reach 100.`
      : `${SEATS[last.seat].name} ${last.jump === "ladder" ? `climbed a ladder to ${last.to}!` : last.jump === "snake" ? `got bitten! Down to ${last.to}.` : `moved to ${last.to}.`}${last.die === 6 && s.winner == null ? " Rolled a 6: go again!" : ""}`;
  return (
    <Screen
      title="Snakes & Ladders"
      kicker="Board game · Pass & Play"
      actions={s.winner != null ? <Button onClick={restart}>Play again</Button> : <Button onClick={() => setS((x) => rollSnakes(x, rollDie()))}>Roll for {SEATS[s.turn].name}</Button>}
    >
      <TurnPill seat={s.winner ?? s.turn} text={s.winner != null ? `${SEATS[s.winner].name} wins!` : undefined} />
      <div className="flex items-center justify-center gap-3">
        <Die value={last?.die ?? null} />
        <p className="min-h-10 max-w-[14rem] text-sm" aria-live="polite">{story}</p>
      </div>
      <div className="overflow-hidden rounded-[var(--radius)] border-4 border-[#fffdf7] shadow-[var(--card-shadow)]">
        <svg viewBox="0 0 10 10" className="block w-full" role="img" aria-label="Snakes and ladders board">
          {Array.from({ length: 100 }, (_, i) => {
            const n = i + 1;
            const [x, y] = squareXY(n);
            return (
              <g key={n}>
                <rect x={x - 0.5} y={y - 0.5} width={1} height={1} fill={(Math.floor(x) + Math.floor(y)) % 2 ? "#f3e6c4" : "#fffaf0"} />
                <text x={x - 0.42} y={y - 0.26} fontSize={0.24} fill="#1d2433" opacity={0.6} fontFamily="monospace">
                  {n}
                </text>
              </g>
            );
          })}
          {Object.entries(LADDERS).map(([a, b]) => <Ladder key={a} from={+a} to={b} />)}
          {Object.entries(SNAKES).map(([a, b]) => <Snake key={a} head={+a} tail={b} />)}
          {s.pos.map((p, seat) => {
            if (!p) return null;
            const [x, y] = squareXY(p);
            return <circle key={seat} cx={x + OFFSETS[seat][0]} cy={y + OFFSETS[seat][1]} r={0.2} fill={SEATS[seat].color} stroke="#fff" strokeWidth={0.06} />;
          })}
        </svg>
      </div>
      <Sleeve title="Players">
        <ul className="grid grid-cols-2 gap-2 text-sm">
          {s.pos.map((p, seat) => (
            <li key={seat} className={`flex items-center gap-2 ${seat === s.turn && s.winner == null ? "font-bold" : ""}`}>
              <Dot color={SEATS[seat].color} />
              {SEATS[seat].name}: {p ? `square ${p}` : "start"}
            </li>
          ))}
        </ul>
      </Sleeve>
    </Screen>
  );
}

export default function SnakesAndLadders() {
  return (
    <BoardGame title="Snakes & Ladders" min={2} max={6} rules="Take turns rolling the die and moving your counter. Ladders lift you up, snakes slide you down. Land exactly on 100 to win. Roll a 6 and you go again.">
      {(players, restart) => <Game players={players} restart={restart} />}
    </BoardGame>
  );
}
