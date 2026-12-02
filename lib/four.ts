// Four in a Row: two players drop discs into a 7×6 grid; four in a line wins.
export const ROWS = 6;
export const COLS = 7;

export type FourState = {
  board: number[][]; // [row][col], row 0 is the top; 0 empty, 1 or 2 = player
  turn: 1 | 2;
  winner: 0 | 1 | 2 | "draw";
  line: [number, number][]; // the winning four
};

export const newFour = (): FourState => ({ board: Array.from({ length: ROWS }, () => Array(COLS).fill(0)), turn: 1, winner: 0, line: [] });

function lineAt(b: number[][], r: number, c: number): [number, number][] {
  const p = b[r][c];
  for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    const cells: [number, number][] = [[r, c]];
    for (const sign of [1, -1]) {
      let rr = r + dr * sign;
      let cc = c + dc * sign;
      while (rr >= 0 && rr < ROWS && cc >= 0 && cc < COLS && b[rr][cc] === p) {
        cells.push([rr, cc]);
        rr += dr * sign;
        cc += dc * sign;
      }
    }
    if (cells.length >= 4) return cells;
  }
  return [];
}

export function drop(s: FourState, col: number): FourState {
  if (s.winner || col < 0 || col >= COLS) return s;
  let r = ROWS - 1;
  while (r >= 0 && s.board[r][col]) r--;
  if (r < 0) return s; // column full
  const board = s.board.map((row) => [...row]);
  board[r][col] = s.turn;
  const line = lineAt(board, r, col);
  if (line.length) return { board, turn: s.turn, winner: s.turn, line };
  if (board[0].every(Boolean)) return { board, turn: s.turn, winner: "draw", line: [] };
  return { board, turn: s.turn === 1 ? 2 : 1, winner: 0, line: [] };
}
