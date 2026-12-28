import { Color, Level, Mirror, Vec } from './types';

/**
 * Directions are numbers from 0 to 7, in steps of 45 degrees clockwise from "right".
 * The opposite of `d` is `d + 4`, and every sum is taken modulo 8.
 */
export const DIRECTIONS: readonly Vec[] = [
  { x: 1, y: 0 },
  { x: 1, y: 1 },
  { x: 0, y: 1 },
  { x: -1, y: 1 },
  { x: -1, y: 0 },
  { x: -1, y: -1 },
  { x: 0, y: -1 },
  { x: 1, y: -1 },
];

const wrap = (direction: number) => ((direction % 8) + 8) % 8;

export const directionOf = ({ x, y }: Vec) => DIRECTIONS.findIndex(d => d.x === x && d.y === y);

/** The direction a mirror faces. An unrotated mirror faces left. */
export const facingOf = (deg: number) => wrap(4 + deg / 45);

/** For each cell, the color of the light between its center and each of its 8 sides and corners. */
export type Light = Color[][][];

export interface TraceResult {
  light: Light;
  /** For each target, whether the light on it is exactly the color it asks for. */
  lit: boolean[];
}

interface Beam {
  pos: Vec;
  dir: number;
  color: Color;
}

/** Where a beam goes after it meets a mirror. Empty when the mirror blocks it. */
const deflect = (mirror: Mirror, dir: number): number[] => {
  const facing = facingOf(mirror.deg);
  const angle = wrap(dir - facing);
  const bounced = wrap(2 * facing + 4 - dir);

  if (mirror.kind === 'reflector') {
    const hitsFace = angle >= 3 && angle <= 5;
    return hitsFace ? [bounced] : [];
  }
  const hitsEdge = angle === 2 || angle === 6;
  if (hitsEdge) return [];
  const headOn = angle === 0 || angle === 4;
  return headOn ? [dir] : [dir, bounced];
};

export const trace = (level: Level, mirrors: Mirror[]): TraceResult => {
  const { width, height, lasers, targets } = level;
  const grid = <T>(value: () => T) =>
    Array.from({ length: height }, () => Array.from({ length: width }, value));

  const light: Light = grid(() => Array<Color>(8).fill(0));
  // Colors that already entered a cell in each direction, so beams that loop come to an end.
  const seen: Light = grid(() => Array<Color>(8).fill(0));
  const mirrorAt = grid<Mirror | null>(() => null);
  const laserAt = grid(() => false);

  mirrors.forEach(mirror => {
    if (mirror.cell) mirrorAt[mirror.cell.y][mirror.cell.x] = mirror;
  });

  const beams: Beam[] = [];
  const emit = (pos: Vec, dir: number, color: Color) => {
    light[pos.y][pos.x][dir] |= color;
    const step = DIRECTIONS[dir];
    beams.push({ pos: { x: pos.x + step.x, y: pos.y + step.y }, dir, color });
  };

  lasers.forEach(({ pos, dir, color }) => {
    laserAt[pos.y][pos.x] = true;
    emit(pos, directionOf(dir), color);
  });

  for (let beam = beams.pop(); beam; beam = beams.pop()) {
    const { pos, dir, color } = beam;
    if (pos.x < 0 || pos.y < 0 || pos.x >= width || pos.y >= height) continue;

    const seenHere = seen[pos.y][pos.x];
    if ((seenHere[dir] & color) === color) continue;
    seenHere[dir] |= color;

    light[pos.y][pos.x][wrap(dir + 4)] |= color;
    if (laserAt[pos.y][pos.x]) continue;

    const mirror = mirrorAt[pos.y][pos.x];
    if (!mirror) {
      emit(pos, dir, color);
      continue;
    }
    const passed = color & mirror.color;
    if (passed) deflect(mirror, dir).forEach(next => emit(pos, next, passed));
  }

  const lit = targets.map(
    ({ pos, color }) => light[pos.y][pos.x].reduce((sum, side) => sum | side, 0) === color,
  );
  return { light, lit };
};
