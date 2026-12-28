import { useCallback, useState } from 'react';
import { BLUE, GREEN, Level, Mirror, MirrorKind, RED, Vec } from './types';

/** The most mirrors a level can have of its own. */
export const MAX_MIRRORS = 8;
/** How many extra mirrors a player can unlock, each for one star. */
export const ASSIST_SLOTS = 2;

/** An extra mirror for all colors. Its id comes after those of the level's own mirrors. */
export const createAssistMirror = (kind: MirrorKind, slot: number): Mirror => ({
  id: MAX_MIRRORS + slot,
  kind,
  color: RED | GREEN | BLUE,
  cell: null,
  deg: 0,
  assistSlot: slot,
});

export const createMirrors = ({ reflectors, lenses }: Level): Mirror[] => [
  ...reflectors.map((color, i) => ({ id: i, kind: 'reflector' as const, color, cell: null, deg: 0 })),
  ...lenses.map((color, i) => ({ id: reflectors.length + i, kind: 'lens' as const, color, cell: null, deg: 0 })),
];

/** The two sides of a lens are the same, so it is back where it started after half a turn. */
export const turnOf = (kind: Mirror['kind']) => (kind === 'lens' ? 180 : 360);

export const useMirrors = (level: Level) => {
  const [mirrors, setMirrors] = useState(() => createMirrors(level));

  /** Moves a mirror to a cell, or back to the tray when `cell` is null. */
  const move = useCallback((id: number, cell: Vec | null) => {
    setMirrors(prev => prev.map(m => (m.id === id ? { ...m, cell, deg: cell ? m.deg : 0 } : m)));
  }, []);

  const rotate = useCallback((id: number, clockwise: boolean) => {
    setMirrors(prev =>
      prev.map(m => {
        if (m.id !== id) return m;
        const turn = turnOf(m.kind);
        return { ...m, deg: (m.deg + (clockwise ? 45 : turn - 45)) % turn };
      }),
    );
  }, []);

  /** Fills an assisted slot. It stays filled until a reset. */
  const unlock = useCallback((kind: MirrorKind, slot: number) => {
    setMirrors(prev => (prev.some(m => m.assistSlot === slot) ? prev : [...prev, createAssistMirror(kind, slot)]));
  }, []);

  const reset = useCallback(() => setMirrors(createMirrors(level)), [level]);

  return { mirrors, move, rotate, unlock, reset };
};
