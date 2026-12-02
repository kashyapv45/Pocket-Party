"use client";
// Shared bits for the Pass & Play board games: seat colours, a die, and the page shell.
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useBackGuard } from "@/lib/useBackGuard";
import { Button, ConfirmSheet, Screen, Sleeve, Stepper } from "./ui";

export const SEATS = [
  { name: "Red", color: "#c2283a" },
  { name: "Green", color: "#2f9e6a" },
  { name: "Yellow", color: "#e8b53e" },
  { name: "Blue", color: "#2f6fd0" },
  { name: "Purple", color: "#7b4bc4" },
  { name: "Orange", color: "#e07a2f" },
];

export const Dot = ({ color, className = "h-4 w-4" }: { color: string; className?: string }) => (
  <span className={`inline-block shrink-0 rounded-full border-2 border-white shadow ${className}`} style={{ background: color }} />
);

const PIPS: Record<number, [number, number][]> = {
  1: [[1, 1]],
  2: [[0, 0], [2, 2]],
  3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [0, 2], [2, 0], [2, 2]],
  5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]],
  6: [[0, 0], [0, 2], [1, 0], [1, 2], [2, 0], [2, 2]],
};

export function Die({ value, rolling }: { value: number | null; rolling?: boolean }) {
  return (
    <div
      role="img"
      aria-label={value ? `Die shows ${value}` : "Die"}
      className={`grid h-16 w-16 grid-cols-3 grid-rows-3 gap-0.5 rounded-xl border-2 border-white bg-[#fffdf7] p-2 shadow-[0_8px_18px_-6px_rgb(0_0_0/.6)] ${rolling ? "motion-safe:animate-spin" : ""}`}
    >
      {Array.from({ length: 9 }, (_, i) => {
        const on = !!value && PIPS[value].some(([r, c]) => r * 3 + c === i);
        return <span key={i} className={`m-auto h-2.5 w-2.5 rounded-full ${on ? "bg-[#1d2433]" : ""}`} />;
      })}
    </div>
  );
}

export const rollDie = () => 1 + Math.floor(Math.random() * 6);

// Setup (player count) then the game; the back button asks before quitting a game in progress.
export function BoardGame({
  title,
  rules,
  min,
  max,
  children,
}: {
  title: string;
  rules: string;
  min: number;
  max: number;
  children: (players: number, restart: () => void) => ReactNode;
}) {
  const [count, setCount] = useState(min);
  const [game, setGame] = useState(0); // 0 = setup; bumps on each new game so state resets
  const [leaving, setLeaving] = useState(false);
  const leave = useBackGuard(game > 0, () => setLeaving(true));

  if (!game)
    return (
      <Screen title={title} kicker="Board game · Pass & Play" actions={<Button onClick={() => setGame(1)}>Start game</Button>}>
        <Link href="/" className="font-mono text-xs underline">← Pocket Party</Link>
        <Sleeve title="How to play">
          <p className="text-sm">{rules}</p>
        </Sleeve>
        {max > min && (
          <Sleeve title="Players">
            <Stepper label="Players" value={count} min={min} max={max} onChange={setCount} />
          </Sleeve>
        )}
      </Screen>
    );

  return (
    <>
      <div key={game}>{children(count, () => setGame((g) => g + 1))}</div>
      <ConfirmSheet
        open={leaving}
        title="Quit this game?"
        body="The board will be cleared."
        confirmLabel="Quit"
        onConfirm={() => leave("/")}
        onCancel={() => setLeaving(false)}
      />
    </>
  );
}

// Whose turn it is, as a coloured pill.
export function TurnPill({ seat, text }: { seat: number; text?: string }) {
  return (
    <p className="flex items-center justify-center gap-2 font-serif text-xl font-bold">
      <Dot color={SEATS[seat].color} className="h-5 w-5" />
      {text ?? `${SEATS[seat].name}'s turn`}
    </p>
  );
}
