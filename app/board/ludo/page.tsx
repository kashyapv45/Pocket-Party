"use client";
import { useState } from "react";
import { BoardGame, Die, Dot, SEATS, TurnPill, rollDie } from "@/components/board";
import { Button, Screen, Sleeve } from "@/components/ui";
import { HOME, SAFE, TRACK, YARD, homeCell, moveLudo, newLudo, rollLudo, tokenXY } from "@/lib/ludo";

const COLOR = [0, 1, 2, 3].map((i) => SEATS[i].color); // Red, Green, Yellow, Blue
const TRIANGLES = ["6,6 6,9 7.5,7.5", "6,6 9,6 7.5,7.5", "9,6 9,9 7.5,7.5", "6,9 9,9 7.5,7.5"];

function Board({ s, onPick }: { s: ReturnType<typeof newLudo>; onPick: (token: number) => void }) {
  // Tokens sharing a square fan out a little so each stays tappable.
  const seen: Record<string, number> = {};
  const pieces = s.tokens.flatMap((list, pl) =>
    list.map((p, i) => {
      const color = s.colors[pl];
      let [x, y] = tokenXY(color, p, i);
      if (p >= 0 && p < HOME) {
        const key = `${x},${y}`;
        const n = (seen[key] = (seen[key] ?? -1) + 1);
        x += [0, 0.22, -0.22, 0.22, -0.22][n % 5];
        y += [0, 0.22, -0.22, -0.22, 0.22][n % 5];
      }
      const active = pl === s.turn && s.phase === "move" && s.movable.includes(i);
      return { pl, i, x, y, color, active };
    }),
  );
  return (
    <svg viewBox="0 0 15 15" className="block w-full" role="img" aria-label="Ludo board">
      <rect width={15} height={15} fill="#fffaf0" />
      {YARD.map(([r, c], color) => (
        <g key={color}>
          <rect x={c} y={r} width={6} height={6} fill={COLOR[color]} />
          <rect x={c + 1} y={r + 1} width={4} height={4} rx={0.4} fill="#fffaf0" />
          {[[2, 2], [4, 2], [2, 4], [4, 4]].map(([dx, dy]) => (
            <circle key={`${dx}${dy}`} cx={c + dx} cy={r + dy} r={0.42} fill="none" stroke={COLOR[color]} strokeWidth={0.08} opacity={0.5} />
          ))}
        </g>
      ))}
      {TRACK.map(([r, c], i) => {
        const startOf = [0, 13, 26, 39].indexOf(i);
        return (
          <g key={i}>
            <rect x={c} y={r} width={1} height={1} fill={startOf >= 0 ? COLOR[startOf] : "#fffdf7"} stroke="#1d2433" strokeOpacity={0.25} strokeWidth={0.04} />
            {SAFE.has(i) && startOf < 0 && (
              <text x={c + 0.5} y={r + 0.72} fontSize={0.6} textAnchor="middle" fill="#1d2433" opacity={0.45}>
                ★
              </text>
            )}
          </g>
        );
      })}
      {[0, 1, 2, 3].map((color) =>
        [1, 2, 3, 4, 5].map((step) => {
          const [r, c] = homeCell(color, step);
          return <rect key={`${color}-${step}`} x={c} y={r} width={1} height={1} fill={COLOR[color]} stroke="#1d2433" strokeOpacity={0.25} strokeWidth={0.04} />;
        }),
      )}
      {TRIANGLES.map((pts, color) => (
        <polygon key={color} points={pts} fill={COLOR[color]} stroke="#fffaf0" strokeWidth={0.05} />
      ))}
      {pieces.map(({ pl, i, x, y, color, active }) => (
        <g
          key={`${pl}-${i}`}
          role={active ? "button" : undefined}
          tabIndex={active ? 0 : undefined}
          aria-label={active ? `Move ${SEATS[color].name} token ${i + 1}` : undefined}
          onClick={active ? () => onPick(i) : undefined}
          onKeyDown={active ? (e) => (e.key === "Enter" || e.key === " ") && onPick(i) : undefined}
          className={active ? "cursor-pointer" : undefined}
        >
          {active && <circle cx={x} cy={y} r={0.48} fill="none" stroke="#1d2433" strokeWidth={0.08} strokeDasharray="0.15 0.1" className="motion-safe:animate-pulse" />}
          <circle cx={x} cy={y + 0.05} r={0.34} fill="#000" opacity={0.25} />
          <circle cx={x} cy={y} r={0.34} fill={COLOR[color]} stroke="#fff" strokeWidth={0.09} />
          <circle cx={x - 0.1} cy={y - 0.1} r={0.08} fill="#fff" opacity={0.6} />
        </g>
      ))}
    </svg>
  );
}

function Game({ players, restart }: { players: number; restart: () => void }) {
  const [s, setS] = useState(() => newLudo(players));
  const color = s.colors[s.winner ?? s.turn];
  return (
    <Screen
      title="Ludo"
      kicker="Board game · Pass & Play"
      actions={
        s.winner != null ? (
          <Button onClick={restart}>Play again</Button>
        ) : (
          <Button disabled={s.phase === "move"} onClick={() => setS((x) => rollLudo(x, rollDie()))}>
            {s.phase === "move" ? "Tap a glowing token" : `Roll for ${SEATS[s.colors[s.turn]].name}`}
          </Button>
        )
      }
    >
      <TurnPill seat={color} text={s.winner != null ? `${SEATS[color].name} wins!` : undefined} />
      <div className="flex items-center justify-center gap-3">
        <Die value={s.die} />
        <p className="min-h-10 max-w-[14rem] text-sm" aria-live="polite">{s.note}</p>
      </div>
      <div className="overflow-hidden rounded-[var(--radius-sm)] border-4 border-[#fffdf7] shadow-[var(--card-shadow)]">
        <Board s={s} onPick={(i) => setS((x) => moveLudo(x, i))} />
      </div>
      <Sleeve title="Home">
        <ul className="grid grid-cols-2 gap-2 text-sm">
          {s.colors.map((c, pl) => (
            <li key={c} className={`flex items-center gap-2 ${pl === s.turn && s.winner == null ? "font-bold" : ""}`}>
              <Dot color={COLOR[c]} />
              {SEATS[c].name}: {s.tokens[pl].filter((p) => p === HOME).length} / 4
            </li>
          ))}
        </ul>
      </Sleeve>
    </Screen>
  );
}

export default function Ludo() {
  return (
    <BoardGame title="Ludo" min={2} max={4} rules="Roll a 6 to bring a token out, then race it round the board and up your coloured lane to the centre (exact roll needed). Land on an opponent to send them back, except on star and start squares. A 6, a capture or getting a token home earns another roll. First with all four home wins.">
      {(players, restart) => <Game players={players} restart={restart} />}
    </BoardGame>
  );
}
