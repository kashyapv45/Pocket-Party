import { test } from "node:test";
import assert from "node:assert/strict";
import { drop, newFour } from "./four.ts";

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
