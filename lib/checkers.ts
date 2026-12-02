// Checkers (English draughts) on 8×8. Player 1 starts at the bottom and moves up.
// Captures are compulsory, a capturing piece keeps jumping while it can, reaching the far row crowns a king
// (which ends the turn). You lose when you have no legal move.
export type Piece = { p: 1 | 2; king: boolean };
export type Sq = [number, number];
export type CMove = { from: Sq; to: Sq; capture: Sq | null };
export type CheckersState = { board: (Piece | null)[][]; turn: 1 | 2; chain: Sq | null; winner: 0 | 1 | 2 };

export function newCheckers(): CheckersState {
  const board = Array.from({ length: 8 }, (_, r) =>
    Array.from({ length: 8 }, (_, c): Piece | null => ((r + c) % 2 === 1 && (r < 3 || r > 4) ? { p: r < 3 ? 2 : 1, king: false } : null)),
  );
  return { board, turn: 1, chain: null, winner: 0 };
}

const inside = (r: number, c: number) => r >= 0 && r < 8 && c >= 0 && c < 8;

function movesFrom(b: CheckersState["board"], r: number, c: number): { jumps: CMove[]; steps: CMove[] } {
  const piece = b[r][c]!;
  const fwd = piece.p === 1 ? -1 : 1;
  const dirs = piece.king ? [-1, 1] : [fwd];
  const jumps: CMove[] = [];
  const steps: CMove[] = [];
  for (const dr of dirs)
    for (const dc of [-1, 1]) {
      const [r1, c1, r2, c2] = [r + dr, c + dc, r + 2 * dr, c + 2 * dc];
      if (!inside(r1, c1)) continue;
      const mid = b[r1][c1];
      if (!mid) steps.push({ from: [r, c], to: [r1, c1], capture: null });
      else if (mid.p !== piece.p && inside(r2, c2) && !b[r2][c2]) jumps.push({ from: [r, c], to: [r2, c2], capture: [r1, c1] });
    }
  return { jumps, steps };
}

export function legalMoves(s: CheckersState): CMove[] {
  if (s.winner) return [];
  if (s.chain) return movesFrom(s.board, ...s.chain).jumps;
  const jumps: CMove[] = [];
  const steps: CMove[] = [];
  s.board.forEach((row, r) =>
    row.forEach((pc, c) => {
      if (pc?.p !== s.turn) return;
      const m = movesFrom(s.board, r, c);
      jumps.push(...m.jumps);
      steps.push(...m.steps);
    }),
  );
  return jumps.length ? jumps : steps;
}

const same = (a: Sq, b: Sq) => a[0] === b[0] && a[1] === b[1];

export function moveChecker(s: CheckersState, from: Sq, to: Sq): CheckersState {
  const m = legalMoves(s).find((x) => same(x.from, from) && same(x.to, to));
  if (!m) return s;
  const board = s.board.map((row) => [...row]);
  const piece = board[from[0]][from[1]]!;
  board[from[0]][from[1]] = null;
  if (m.capture) board[m.capture[0]][m.capture[1]] = null;
  const crowned = !piece.king && to[0] === (piece.p === 1 ? 0 : 7);
  board[to[0]][to[1]] = crowned ? { ...piece, king: true } : piece;
  if (m.capture && !crowned && movesFrom(board, ...to).jumps.length) return { board, turn: s.turn, chain: to, winner: 0 };
  const next: CheckersState = { board, turn: s.turn === 1 ? 2 : 1, chain: null, winner: 0 };
  return legalMoves(next).length ? next : { ...next, turn: s.turn, winner: s.turn };
}
