import { useCallback, useState } from 'react';
import { Level, Mirror, Vec } from './types';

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

  const reset = useCallback(() => setMirrors(createMirrors(level)), [level]);

  return { mirrors, move, rotate, reset };
};
