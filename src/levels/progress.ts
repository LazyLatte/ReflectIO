import { DIFFICULTIES, Difficulty } from '.';

/** The numbers of the cleared levels, starting from 1. */
type Progress = Record<Difficulty, number[]>;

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
    Array.from({ length: count }, (_, i) => i + 1).filter(number => bits & (1 << (first + number - 1)));
  return { easy: read(OLD_BITS.easy), normal: read(OLD_BITS.normal), hard: read(OLD_BITS.hard) };
};

const isProgress = (value: unknown): value is Progress =>
  typeof value === 'object' &&
  value !== null &&
  DIFFICULTIES.every(difficulty => Array.isArray((value as Partial<Progress>)[difficulty]));

export const loadProgress = (): Progress => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (isProgress(saved)) return saved;
    return fromOldProgress(Number(localStorage.getItem(OLD_KEY)) || 0);
  } catch {
    // Storage is blocked or damaged. The game still works, it only forgets.
    return fromOldProgress(0);
  }
};

export const saveCleared = (difficulty: Difficulty, number: number) => {
  const progress = loadProgress();
  if (progress[difficulty].includes(number)) return;
  progress[difficulty].push(number);
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // See loadProgress.
  }
};
