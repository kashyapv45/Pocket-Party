// Ludo for 2–4 players. Colours: 0 Red (top-left), 1 Green (top-right), 2 Yellow (bottom-right), 3 Blue (bottom-left).
// A token's progress p: -1 in the yard, 0–50 on the shared track (0 = its start square), 51–55 its home column,
// 56 home. Roll a 6 to leave the yard; exact roll to reach home. Landing on an opponent (not on a safe square)
// sends it back to its yard. A 6, a capture or getting a token home earns another roll. First with all four home wins.
export const HOME = 56;
export const SAFE = new Set([0, 8, 13, 21, 26, 34, 39, 47]); // start squares and stars (absolute track index)
const SEATING: Record<number, number[]> = { 2: [0, 2], 3: [0, 1, 2], 4: [0, 1, 2, 3] };

export type LudoState = {
  colors: number[]; // colour of each player, in turn order
  tokens: number[][]; // [player][token] progress
  turn: number; // index into colors
  die: number | null;
  phase: "roll" | "move";
  movable: number[];
  winner: number | null;
  note: string;
};

export const newLudo = (players: number): LudoState => {
  const colors = SEATING[players] ?? SEATING[4];
  return { colors, tokens: colors.map(() => [-1, -1, -1, -1]), turn: 0, die: null, phase: "roll", movable: [], winner: null, note: "Roll a 6 to bring a token out." };
};

export const trackIndex = (color: number, p: number) => (color * 13 + p) % 52;
const canMove = (p: number, die: number) => (p === -1 ? die === 6 : p + die <= HOME);

export function rollLudo(s: LudoState, die: number): LudoState {
  if (s.phase !== "roll" || s.winner != null || die < 1 || die > 6) return s;
  const mine = s.tokens[s.turn];
  const movable = mine.map((_, i) => i).filter((i) => canMove(mine[i], die));
  if (!movable.length) {
    return { ...s, die, movable: [], turn: (s.turn + 1) % s.colors.length, note: die === 6 ? "No move with that 6." : `No move with a ${die}.` };
  }
  const next = { ...s, die, phase: "move" as const, movable, note: "Pick a token to move." };
  // Only one real choice (e.g. all movable tokens in the yard): move it straight away.
  return movable.every((i) => mine[i] === mine[movable[0]]) ? moveLudo(next, movable[0]) : next;
}

export function moveLudo(s: LudoState, token: number): LudoState {
  if (s.phase !== "move" || !s.movable.includes(token) || s.die == null) return s;
  const die = s.die;
  const color = s.colors[s.turn];
  const from = s.tokens[s.turn][token];
  const to = from === -1 ? 0 : from + die;
  const tokens = s.tokens.map((t) => [...t]);
  tokens[s.turn][token] = to;
  let captured = 0;
  if (to <= 50 && !SAFE.has(trackIndex(color, to))) {
    const sq = trackIndex(color, to);
    tokens.forEach((list, pl) => {
      if (pl === s.turn) return;
      list.forEach((q, i) => {
        if (q >= 0 && q <= 50 && trackIndex(s.colors[pl], q) === sq) {
          list[i] = -1;
          captured++;
        }
      });
    });
  }
  const winner = tokens[s.turn].every((p) => p === HOME) ? s.turn : null;
  const again = winner == null && (die === 6 || captured > 0 || to === HOME);
  const note = winner != null ? "All four home!" : captured ? "Captured! Roll again." : to === HOME ? "Token home! Roll again." : die === 6 ? "Rolled a 6: roll again." : "";
  return { ...s, tokens, phase: "roll", movable: [], winner, turn: again || winner != null ? s.turn : (s.turn + 1) % s.colors.length, note };
}

// ---- Board geometry (15×15 grid, [row, col]) ----
export const TRACK: [number, number][] = [
  ...[1, 2, 3, 4, 5].map((c): [number, number] => [6, c]),
  ...[5, 4, 3, 2, 1, 0].map((r): [number, number] => [r, 6]),
  [0, 7],
  ...[0, 1, 2, 3, 4, 5].map((r): [number, number] => [r, 8]),
  ...[9, 10, 11, 12, 13, 14].map((c): [number, number] => [6, c]),
  [7, 14],
  ...[14, 13, 12, 11, 10, 9].map((c): [number, number] => [8, c]),
  ...[9, 10, 11, 12, 13, 14].map((r): [number, number] => [r, 8]),
  [14, 7],
  ...[14, 13, 12, 11, 10, 9].map((r): [number, number] => [r, 6]),
  ...[5, 4, 3, 2, 1, 0].map((c): [number, number] => [8, c]),
  [7, 0],
  [6, 0],
];

export function homeCell(color: number, step: number): [number, number] {
  return ([[7, step], [step, 7], [7, 14 - step], [14 - step, 7]] as [number, number][])[color];
}

export const YARD: [number, number][] = [[0, 0], [0, 9], [9, 9], [9, 0]]; // top-left [row, col] of each 6×6 yard

// Where a token is drawn: [x, y] centre in cell units.
export function tokenXY(color: number, p: number, token: number): [number, number] {
  if (p === -1) {
    const [r, c] = YARD[color];
    return [c + (token % 2 ? 4 : 2), r + (token < 2 ? 2 : 4)];
  }
  if (p === HOME) {
    const [x, y] = ([[6.75, 7.5], [7.5, 6.75], [8.25, 7.5], [7.5, 8.25]] as [number, number][])[color]; // in its centre triangle
    return [x + (token % 2 ? 0.2 : -0.2), y + (token < 2 ? -0.2 : 0.2)];
  }
  const [r, c] = p <= 50 ? TRACK[trackIndex(color, p)] : homeCell(color, p - 50);
  return [c + 0.5, r + 0.5];
}
