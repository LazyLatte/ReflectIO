/** Bit mask of light channels: 4 = red, 2 = green, 1 = blue. 7 is white. */
export type Color = number;

export const RED: Color = 4;
export const GREEN: Color = 2;
export const BLUE: Color = 1;
export const CHANNELS = [RED, GREEN, BLUE] as const;

export interface Vec {
  x: number;
  y: number;
}

export interface Laser {
  pos: Vec;
  dir: Vec;
  color: Color;
}

export interface Target {
  pos: Vec;
  color: Color;
}

/** The shape of the level files in `src/data/levels`. Mirrors are listed by color. */
export interface Level {
  height: number;
  width: number;
  lasers: Laser[];
  targets: Target[];
  reflectors: Color[];
  lenses: Color[];
}

export interface TutorialLevel extends Level {
  title: string;
  text: string[];
  /** Placements in the order the player is guided through them. `idx` is a mirror id. */
  answer: { idx: number; pos: Vec; deg: number }[];
}

/** A reflector bounces light off its face. A lens bounces light and also lets it through. */
export type MirrorKind = 'reflector' | 'lens';

export interface Mirror {
  id: number;
  kind: MirrorKind;
  color: Color;
  /** The grid cell it stands on, or null while it is in the tray. */
  cell: Vec | null;
  deg: number;
  /** The assisted slot it was unlocked in. The level's own mirrors have none. */
  assistSlot?: number;
}

export const sameCell = (a: Vec | null, b: Vec | null) =>
  a !== null && b !== null && a.x === b.x && a.y === b.y;
