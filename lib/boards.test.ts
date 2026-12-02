import { test } from "node:test";
import assert from "node:assert/strict";
import { drop, newFour } from "./four.ts";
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
