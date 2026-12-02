// Snakes & Ladders on a 1–100 board. Land exactly on 100 to win; a 6 rolls again.
export const LADDERS: Record<number, number> = { 3: 22, 8: 30, 20: 41, 27: 56, 36: 55, 50: 69, 63: 81, 71: 92, 79: 99 };
export const SNAKES: Record<number, number> = { 17: 4, 32: 10, 48: 26, 54: 34, 62: 18, 75: 57, 88: 67, 95: 76, 97: 78 };

export type Move = { seat: number; from: number; landed: number; to: number; jump: "ladder" | "snake" | null; die: number };
export type SnakesState = { pos: number[]; turn: number; last: Move | null; winner: number | null };

export const newSnakes = (players: number): SnakesState => ({ pos: Array(players).fill(0), turn: 0, last: null, winner: null });

export function rollSnakes(s: SnakesState, die: number): SnakesState {
  if (s.winner != null || die < 1 || die > 6) return s;
  const seat = s.turn;
  const from = s.pos[seat];
  const landed = from + die > 100 ? from : from + die; // overshoot: stay put
  const to = LADDERS[landed] ?? SNAKES[landed] ?? landed;
  const jump = LADDERS[landed] ? "ladder" : SNAKES[landed] ? "snake" : null;
  const pos = s.pos.map((p, i) => (i === seat ? to : p));
  const winner = to === 100 ? seat : null;
  const turn = winner != null || die === 6 ? seat : (seat + 1) % s.pos.length;
  return { pos, turn, last: { seat, from, landed, to, jump, die }, winner };
}

// Centre of square n (1–100) on a 10×10 grid, row 0 at the top; rows snake left↔right.
export function squareXY(n: number): [number, number] {
  const row = Math.floor((n - 1) / 10);
  const i = (n - 1) % 10;
  return [(row % 2 === 0 ? i : 9 - i) + 0.5, 9 - row + 0.5];
}
