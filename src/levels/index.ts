import { Level, TutorialLevel } from '../game/types';

export const DIFFICULTIES = ['easy', 'normal', 'hard'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const isDifficulty = (value: string | undefined): value is Difficulty =>
  DIFFICULTIES.some(difficulty => difficulty === value);

/** Puts level files in the order of their numbers, so `10.json` comes after `9.json`. */
const inOrder = <T>(files: Record<string, T>): T[] => {
  const numberOf = (path: string) => Number(path.match(/(\d+)\.json$/)?.[1]);
  return Object.entries(files)
    .sort(([a], [b]) => numberOf(a) - numberOf(b))
    .map(([, level]) => level);
};

export const levels: Record<Difficulty, Level[]> = {
  easy: inOrder(import.meta.glob<Level>('../data/levels/easy/*.json', { eager: true, import: 'default' })),
  normal: inOrder(import.meta.glob<Level>('../data/levels/normal/*.json', { eager: true, import: 'default' })),
  hard: inOrder(import.meta.glob<Level>('../data/levels/hard/*.json', { eager: true, import: 'default' })),
};

export const tutorials: TutorialLevel[] = inOrder(
  import.meta.glob<TutorialLevel>('../data/levels/tutorial/*.json', { eager: true, import: 'default' }),
);
