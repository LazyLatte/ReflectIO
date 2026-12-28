import { describe, expect, it } from 'vitest';
import { DIFFICULTIES, levels, tutorials } from '.';
import { trace } from '../game/trace';
import { Level, Mirror } from '../game/types';
import { createMirrors } from '../game/useMirrors';
import { solutions } from './solutions';
import { fromOldProgress } from './progress';

const isCleared = (level: Level, mirrors: Mirror[]) => trace(level, mirrors).lit.every(Boolean);

describe.each(DIFFICULTIES)('%s levels', difficulty => {
  it.each(levels[difficulty].map((level, i) => ({ number: i + 1, level })))('$number can be cleared', ({ number, level }) => {
    const mirrors = createMirrors(level);
    expect(mirrors.length).toBeLessThanOrEqual(8);
    expect(isCleared(level, mirrors)).toBe(false);

    const solution = solutions[difficulty][number - 1];
    const placed = mirrors.map((mirror, i) => {
      const [x, y, deg] = solution[i];
      return { ...mirror, cell: { x, y }, deg };
    });
    expect(isCleared(level, placed)).toBe(true);
  });
});

it.each(tutorials)('tutorial "$title" is cleared by its own answer', level => {
  const mirrors = createMirrors(level);
  level.answer.forEach(({ idx, pos, deg }) => {
    mirrors[idx] = { ...mirrors[idx], cell: pos, deg };
  });
  expect(isCleared(level, mirrors)).toBe(true);
});

it('reads the progress that ReflectIO saved', () => {
  const bits = (1 << 0) | (1 << 14) | (1 << 15) | (1 << 29);
  expect(fromOldProgress(bits)).toEqual({ easy: [1, 15], normal: [1], hard: [5] });
});
