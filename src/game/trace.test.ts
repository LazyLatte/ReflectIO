import { describe, expect, it } from 'vitest';
import { trace } from './trace';
import { BLUE, Color, GREEN, Level, Mirror, RED } from './types';

const WHITE = RED | GREEN | BLUE;
const RIGHT = 0;
const DOWN = 2;

/** A 5 by 5 board with one laser on the left that shines to the right along the middle row. */
const boardWith = (color: Color): Level => ({
  width: 5,
  height: 5,
  lasers: [{ pos: { x: 0, y: 2 }, dir: { x: 1, y: 0 }, color }],
  targets: [],
  reflectors: [],
  lenses: [],
});

const mirror = (kind: Mirror['kind'], deg: number, color: Color = WHITE): Mirror => ({
  id: 0,
  kind,
  color,
  cell: { x: 2, y: 2 },
  deg,
});

/** The light that leaves the mirror in the middle of the board. */
const leaving = (piece: Mirror, side: number) => trace(boardWith(WHITE), [piece]).light[2][2][side];

describe('reflector', () => {
  it('turns light by 90 degrees and lets nothing through', () => {
    expect(leaving(mirror('reflector', 315), DOWN)).toBe(WHITE);
    expect(leaving(mirror('reflector', 315), RIGHT)).toBe(0);
  });

  it('blocks light that hits its back', () => {
    expect(leaving(mirror('reflector', 135), DOWN)).toBe(0);
  });
});

describe('lens', () => {
  it('turns light by 90 degrees and also lets it through', () => {
    expect(leaving(mirror('lens', 135), DOWN)).toBe(WHITE);
    expect(leaving(mirror('lens', 135), RIGHT)).toBe(WHITE);
  });

  it('blocks light that hits its end', () => {
    expect(leaving(mirror('lens', 90), RIGHT)).toBe(0);
  });

  it('only passes on its own color', () => {
    expect(leaving(mirror('lens', 0, RED), RIGHT)).toBe(RED);
  });
});

describe('target', () => {
  it('is lit only by exactly its own color', () => {
    const level = { ...boardWith(RED | GREEN), targets: [RED, RED | GREEN].map((color, i) => ({ pos: { x: 2 + i, y: 2 }, color })) };
    expect(trace(level, []).lit).toEqual([false, true]);
  });
});

it('comes to an end when mirrors send light in a circle', () => {
  const corners: [number, number, number][] = [[2, 2, 135], [4, 2, 45], [4, 4, 135], [2, 4, 45]];
  const lenses = corners.map(([x, y, deg], id) => ({ ...mirror('lens', deg), id, cell: { x, y } }));
  expect(trace(boardWith(RED), lenses).light[3][2][DOWN]).toBe(RED);
});
