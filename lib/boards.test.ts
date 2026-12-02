import { test } from "node:test";
import assert from "node:assert/strict";
import { drop, newFour } from "./four.ts";
import { legalMoves, moveChecker, newCheckers, type CheckersState, type Piece } from "./checkers.ts";
import { HOME, TRACK, homeCell, newLudo, rollLudo, trackIndex } from "./ludo.ts";
import { LADDERS, SNAKES, newSnakes, rollSnakes, squareXY } from "./snakes.ts";

const play = <S,>(s: S, f: (s: S, m: number) => S, moves: number[]) => moves.reduce(f, s);

test("four in a row: vertical, diagonal and full-column rules", () => {
  const v = play(newFour(), drop, [0, 1, 0, 1, 0, 1, 0]);
  assert.equal(v.winner, 1);
  assert.equal(v.line.length, 4);
  // diagonal for player 2: / from (5,0)... built bottom-up
  const d = play(newFour(), drop, [0, 1, 1, 2, 2, 3, 2, 3, 3, 6, 3]);
  assert.equal(d.winner, 1);
  // a full column ignores the move and keeps the turn
  let s = play(newFour(), drop, [0, 0, 0, 0, 0, 0]);
  const before = s.turn;
  s = drop(s, 0);
  assert.equal(s.turn, before);
  // no moves after a win
  assert.equal(drop(v, 3), v);
});

test("snakes & ladders: ladders, snakes, exact finish, six rolls again", () => {
  let s = rollSnakes(newSnakes(2), 3); // 0+3 = ladder 3→22, and a 3 passes the turn
  assert.equal(s.pos[0], LADDERS[3]);
  assert.equal(s.turn, 1);
  s = rollSnakes(s, 6); // seat 1 rolls 6 → 6, goes again
  assert.deepEqual([s.pos[1], s.turn], [6, 1]);
  s = { ...s, pos: [17 - 5, 6], turn: 0 };
  s = rollSnakes(s, 5); // lands on snake head 17
  assert.equal(s.pos[0], SNAKES[17]);
  s = rollSnakes({ ...s, pos: [98, 6], turn: 0 }, 4); // overshoot: stays
  assert.equal(s.pos[0], 98);
  s = rollSnakes({ ...s, turn: 0 }, 2);
  assert.equal(s.winner, 0);
  assert.equal(rollSnakes(s, 3), s);
  // board corners: 1 bottom-left, 10 bottom-right, 11 above 10, 100 top-left
  assert.deepEqual([squareXY(1), squareXY(10), squareXY(11), squareXY(100)], [[0.5, 9.5], [9.5, 9.5], [9.5, 8.5], [0.5, 0.5]]);
});

test("checkers: opening moves, forced capture, multi-jump, crowning, win", () => {
  const start = newCheckers();
  assert.equal(legalMoves(start).length, 7); // red's front row: 7 simple moves
  const empty = (): CheckersState["board"] => Array.from({ length: 8 }, () => Array<Piece | null>(8).fill(null));
  const R = (king = false): Piece => ({ p: 1, king });
  const B = (king = false): Piece => ({ p: 2, king });
  // forced capture + double jump: red (6,1) jumps (5,2) then (3,4)
  let b = empty();
  b[6][1] = R(); b[5][2] = B(); b[3][4] = B(); b[0][7] = B();
  let s: CheckersState = { board: b, turn: 1, chain: null, winner: 0 };
  assert.ok(legalMoves(s).every((m) => m.capture));
  s = moveChecker(s, [6, 1], [4, 3]);
  assert.deepEqual([s.turn, s.chain], [1, [4, 3]]); // must keep jumping
  s = moveChecker(s, [4, 3], [2, 5]);
  assert.equal(s.board[5][2], null);
  assert.equal(s.board[3][4], null);
  assert.equal(s.turn, 2);
  // crowning ends the turn even if another jump would be possible
  b = empty();
  b[2][1] = R(); b[1][2] = B(); b[1][4] = B(); b[7][0] = B();
  s = moveChecker({ board: b, turn: 1, chain: null, winner: 0 }, [2, 1], [0, 3]);
  assert.equal(s.board[0][3]!.king, true);
  assert.equal(s.chain, null);
  // taking the last piece wins
  b = empty();
  b[5][2] = R(); b[4][3] = B();
  s = moveChecker({ board: b, turn: 1, chain: null, winner: 0 }, [5, 2], [3, 4]);
  assert.equal(s.winner, 1);
});

test("ludo: board geometry, leaving the yard, captures, safe squares, exact home, win", () => {
  assert.equal(TRACK.length, 52);
  assert.equal(new Set(TRACK.map(String)).size, 52);
  // each colour's last track square sits right before its home lane
  for (const c of [0, 1, 2, 3]) {
    const [r, col] = TRACK[trackIndex(c, 50)];
    const [hr, hc] = homeCell(c, 1);
    assert.equal(Math.abs(r - hr) + Math.abs(col - hc), 1, `colour ${c}`);
  }
  let s = rollLudo(newLudo(2), 3); // no 6: nothing can leave, turn passes
  assert.deepEqual([s.turn, s.phase], [1, "roll"]);
  s = rollLudo(s, 6); // yellow: all four in the yard, auto-moves one out; 6 = roll again
  assert.deepEqual([s.tokens[1].filter((p) => p === 0).length, s.turn, s.phase], [1, 1, "roll"]);
  // capture: red at progress 1 (track 1), yellow lands there (yellow start 26; needs progress 27)
  s = { ...s, tokens: [[1, -1, -1, -1], [22, -1, -1, -1]], turn: 1 };
  s = rollLudo(s, 5); // two choices? only token 0 can move with a 5 → auto
  assert.equal(trackIndex(2, 27), 1);
  assert.deepEqual(s.tokens[0], [-1, -1, -1, -1]);
  assert.equal(s.turn, 1); // capture rolls again
  // safe square: red on its own start (track 0) can't be captured
  s = { ...s, tokens: [[0, -1, -1, -1], [21, -1, -1, -1]], turn: 1, phase: "roll" };
  s = rollLudo(s, 5);
  assert.equal(s.tokens[0][0], 0);
  // exact home + win
  s = { ...s, tokens: [[HOME, HOME, HOME, 53], [5, -1, -1, -1]], turn: 0, phase: "roll" };
  assert.equal(rollLudo(s, 4).tokens[0][3], 53); // overshoot: no move
  s = rollLudo(s, 3);
  assert.equal(s.winner, 0);
});
