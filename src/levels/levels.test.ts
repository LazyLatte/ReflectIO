import { afterEach, describe, expect, it, vi } from 'vitest';
import { DIFFICULTIES, levels, tutorials } from '.';
import { trace } from '../game/trace';
import { Level, Mirror } from '../game/types';
import { createMirrors, MAX_MIRRORS } from '../game/useMirrors';
import { solutions } from './solutions';
import { fromOldProgress, loadProgress, saveCleared, starsFor } from './progress';

const isCleared = (level: Level, mirrors: Mirror[]) => trace(level, mirrors).lit.every(Boolean);

describe.each(DIFFICULTIES)('%s levels', difficulty => {
  it.each(levels[difficulty].map((level, i) => ({ number: i + 1, level })))('$number can be cleared', ({ number, level }) => {
    const mirrors = createMirrors(level);
    expect(mirrors.length).toBeLessThanOrEqual(MAX_MIRRORS);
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
  expect(fromOldProgress(bits)).toEqual({ easy: { 1: 3, 15: 3 }, normal: { 1: 3 }, hard: { 5: 3 } });
});

it('takes a star for each unlocked mirror', () => {
  expect([0, 1, 2].map(starsFor)).toEqual([3, 2, 1]);
});

describe('saved progress', () => {
  const useStorage = (saved: unknown) => {
    const items = new Map([['reflectrgb-progress', JSON.stringify(saved)]]);
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => items.set(key, value),
    });
  };
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('gives 3 stars to levels cleared before there were stars', () => {
    useStorage({ easy: [1, 2], normal: [], hard: [5] });
    expect(loadProgress()).toEqual({ easy: { 1: 3, 2: 3 }, normal: {}, hard: { 5: 3 } });
  });

  it('keeps the best stars', () => {
    useStorage({ easy: {}, normal: {}, hard: {} });
    saveCleared('easy', 1, 2);
    saveCleared('easy', 1, 1);
    expect(loadProgress().easy).toEqual({ 1: 2 });
    saveCleared('easy', 1, 3);
    expect(loadProgress().easy).toEqual({ 1: 3 });
  });
});
