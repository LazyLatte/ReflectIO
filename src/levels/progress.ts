import { DIFFICULTIES, Difficulty } from '.';

export const MAX_STARS = 3;
export type Stars = 1 | 2 | 3;

/** What a clear is worth: every assisted mirror that was unlocked costs a star, even if it was not used. */
export const starsFor = (unlocked: number) => Math.max(MAX_STARS - unlocked, 1) as Stars;

/** The best stars for each cleared level, by its number, starting from 1. */
type Cleared = Record<number, Stars>;
type Progress = Record<Difficulty, Cleared>;

/** Levels that were cleared before assisted mirrors existed were cleared without them. */
const withAllStars = (numbers: number[]): Cleared => Object.fromEntries(numbers.map(number => [number, MAX_STARS]));

const KEY = 'reflectrgb-progress';

// The game used to be called ReflectIO and kept its progress as one number, a bit per level.
const OLD_KEY = 'reflectio';
const OLD_BITS: Record<Difficulty, { first: number; count: number }> = {
  easy: { first: 0, count: 15 },
  normal: { first: 15, count: 10 },
  hard: { first: 25, count: 5 },
};

export const fromOldProgress = (bits: number): Progress => {
  const read = ({ first, count }: { first: number; count: number }) =>
    withAllStars(Array.from({ length: count }, (_, i) => i + 1).filter(number => bits & (1 << (first + number - 1))));
  return { easy: read(OLD_BITS.easy), normal: read(OLD_BITS.normal), hard: read(OLD_BITS.hard) };
};

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

/** Reads saved progress, or returns null when it is not progress at all. */
export const parseProgress = (saved: unknown): Progress | null => {
  if (!isObject(saved) || !DIFFICULTIES.every(difficulty => isObject(saved[difficulty]))) return null;
  const read = (cleared: unknown): Cleared =>
    // Before there were stars, this was a list of the cleared levels.
    Array.isArray(cleared) ? withAllStars(cleared) : (cleared as Cleared);
  return { easy: read(saved.easy), normal: read(saved.normal), hard: read(saved.hard) };
};

export const loadProgress = (): Progress => {
  try {
    const progress = parseProgress(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
    return progress ?? fromOldProgress(Number(localStorage.getItem(OLD_KEY)) || 0);
  } catch {
    // Storage is blocked or damaged. The game still works, it only forgets.
    return fromOldProgress(0);
  }
};

/** Saves a clear, unless the level already has as many stars or more. */
export const saveCleared = (difficulty: Difficulty, number: number, stars: Stars) => {
  const progress = loadProgress();
  if ((progress[difficulty][number] ?? 0) >= stars) return;
  progress[difficulty][number] = stars;
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // See loadProgress.
  }
};
