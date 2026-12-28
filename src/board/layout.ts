import { Level, Mirror, Vec } from '../game/types';
import { ASSIST_SLOTS } from '../game/useMirrors';

/** The tray has room for 8 mirrors, which is the most a level can have. */
const TRAY_LONG = 4;
const TRAY_SHORT = 2;
/** The space between the board, the tray and the assisted slots, in cells. */
const GAP = 0.6;
/** Room around the board for its frame, in pixels. */
const PADDING = 10;
const MAX_CELL = 72;
const MIN_CELL = 24;

/** The width of a cell in the coordinates that the sprites are drawn in. */
export const SPRITE_SIZE = 100;

interface Area {
  /** The top left corner, in pixels. */
  x: number;
  y: number;
  /** The size, in cells. */
  cols: number;
  rows: number;
}

export interface Layout {
  cell: number;
  width: number;
  height: number;
  board: Area;
  tray: Area;
  /** The slots for assisted mirrors, below the tray. Null on a board without them. */
  assist: Area | null;
}

/** Puts the tray beside or below the board, whichever leaves room for larger cells. */
export const createLayout = (
  level: Level,
  space: { width: number; height: number },
  { withTray, withAssist }: { withTray: boolean; withAssist: boolean },
): Layout => {
  const { width: cols, height: rows } = level;
  const arrange = (beside: boolean): Layout => {
    const tray = beside ? { cols: TRAY_SHORT, rows: TRAY_LONG } : { cols: TRAY_LONG, rows: TRAY_SHORT };
    const sideRows = tray.rows + (withAssist ? GAP + 1 : 0);
    const totalCols = !withTray ? cols : beside ? cols + GAP + tray.cols : Math.max(cols, tray.cols);
    const totalRows = !withTray ? rows : beside ? Math.max(rows, sideRows) : rows + GAP + sideRows;
    const fit = Math.min(
      (space.width - 2 * PADDING) / totalCols,
      (space.height - 2 * PADDING) / totalRows,
      MAX_CELL,
    );
    const cell = Math.max(Math.floor(fit), MIN_CELL);
    const trayX = PADDING + (beside ? (cols + GAP) * cell : ((totalCols - tray.cols) * cell) / 2);
    const trayY = PADDING + (beside ? 0 : (rows + GAP) * cell);
    return {
      cell,
      width: totalCols * cell + 2 * PADDING,
      height: totalRows * cell + 2 * PADDING,
      board: { x: PADDING, y: PADDING, cols, rows },
      tray: { x: trayX, y: trayY, ...tray },
      assist: withAssist
        ? {
            x: trayX + ((tray.cols - ASSIST_SLOTS) * cell) / 2,
            y: trayY + (tray.rows + GAP) * cell,
            cols: ASSIST_SLOTS,
            rows: 1,
          }
        : null,
    };
  };
  const beside = arrange(true);
  const below = arrange(false);
  return below.cell > beside.cell ? below : beside;
};

/** The center of a cell of the board, in pixels. */
export const cellCenter = ({ board, cell }: Layout, { x, y }: Vec): Vec => ({
  x: board.x + (x + 0.5) * cell,
  y: board.y + (y + 0.5) * cell,
});

/** The center of an assisted slot, in pixels. */
export const assistCenter = (area: Area, cell: number, slot: number): Vec => ({
  x: area.x + (slot + 0.5) * cell,
  y: area.y + 0.5 * cell,
});

/** The center of the place off the board that belongs to a mirror, in pixels. */
export const trayCenter = ({ tray, assist, cell }: Layout, { id, assistSlot }: Mirror): Vec => {
  if (assist && assistSlot !== undefined) return assistCenter(assist, cell, assistSlot);
  const long = id % TRAY_LONG;
  const short = Math.floor(id / TRAY_LONG);
  const [col, row] = tray.cols === TRAY_SHORT ? [short, long] : [long, short];
  return { x: tray.x + (col + 0.5) * cell, y: tray.y + (row + 0.5) * cell };
};

/** The cell of an area that a pixel falls in, or null when it is outside. */
export const cellAt = (area: Area, cell: number, point: Vec): Vec | null => {
  const x = Math.floor((point.x - area.x) / cell);
  const y = Math.floor((point.y - area.y) / cell);
  return x >= 0 && y >= 0 && x < area.cols && y < area.rows ? { x, y } : null;
};
