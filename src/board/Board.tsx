import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Group, Layer, Line, Rect, Stage } from 'react-konva';
import { directionOf, TraceResult } from '../game/trace';
import { Level, Mirror, sameCell, Target, Vec } from '../game/types';
import { AssistSlot } from './AssistSlot';
import { Beams } from './Beams';
import { Goal, GoalHint } from './GoalHint';
import { assistCenter, cellAt, cellCenter, createLayout, Layout, SPRITE_SIZE, trayCenter } from './layout';
import { MirrorPiece } from './MirrorPiece';
import { MixHint } from './MixHint';
import { surface } from './palette';
import { LaserSprite, TargetSprite } from './sprites';

const useSize = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => setSize({ width: element.clientWidth, height: element.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return { ref, size };
};

const GridArea = ({ area: { x, y, cols, rows }, cell }: { area: Layout['board']; cell: number }) => {
  const width = cols * cell;
  const height = rows * cell;
  return (
    <Group x={x} y={y}>
      <Rect width={width} height={height} cornerRadius={6} fill={surface.board} stroke={surface.frame} strokeWidth={6} />
      <Rect width={width} height={height} cornerRadius={3} fill={surface.board} />
      {Array.from({ length: cols - 1 }, (_, i) => (
        <Line key={`col-${i}`} points={[(i + 1) * cell, 0, (i + 1) * cell, height]} stroke={surface.line} strokeWidth={1} />
      ))}
      {Array.from({ length: rows - 1 }, (_, i) => (
        <Line key={`row-${i}`} points={[0, (i + 1) * cell, width, (i + 1) * cell]} stroke={surface.line} strokeWidth={1} />
      ))}
    </Group>
  );
};

interface BoardProps {
  level: Level;
  mirrors: Mirror[];
  result: TraceResult;
  /** Leave these out for a board that is only for show. */
  onMove?: (id: number, cell: Vec | null) => void;
  onRotate?: (id: number, clockwise: boolean) => void;
  /** Called when the player clicks an empty assisted slot. Null while that is not allowed; leave out for no slots. */
  onUnlock?: ((slot: number) => void) | null;
  /** Set during a tutorial, where only the next step is allowed. Null when there is no next step. */
  goal?: Goal | null;
}

export const Board = ({ level, mirrors, result, onMove, onRotate, onUnlock, goal }: BoardProps) => {
  const { ref, size } = useSize();
  const isPlayable = onMove !== undefined;
  const withAssist = onUnlock !== undefined;
  const layout = useMemo(
    () => createLayout(level, size, { withTray: isPlayable, withAssist }),
    [level, size, isPlayable, withAssist],
  );
  const { cell, board, tray, assist } = layout;
  const scale = { x: cell / SPRITE_SIZE, y: cell / SPRITE_SIZE };

  const [dropCell, setDropCell] = useState<Vec | null>(null);
  const [hovered, setHovered] = useState<Target | null>(null);

  const homeOf = (mirror: Mirror) => (mirror.cell ? cellCenter(layout, mirror.cell) : trayCenter(layout, mirror));
  const allows = (mirror: Mirror, action: Goal['action']) =>
    goal === undefined || (goal?.mirror.id === mirror.id && goal.action === action);

  /** The free cell under a point, if there is one. */
  const freeCellAt = useCallback(
    (point: Vec) => {
      const target = cellAt(board, cell, point);
      const isTaken =
        level.lasers.some(({ pos }) => sameCell(pos, target)) ||
        level.targets.some(({ pos }) => sameCell(pos, target)) ||
        mirrors.some(mirror => sameCell(mirror.cell, target));
      return isTaken ? null : target;
    },
    [board, cell, level, mirrors],
  );

  const drag = (point: Vec) => {
    const target = freeCellAt(point);
    setDropCell(prev => (prev === target || sameCell(prev, target) ? prev : target));
  };

  const drop = (mirror: Mirror, point: Vec): Vec => {
    setDropCell(null);
    const target = freeCellAt(point);
    if (target) {
      onMove?.(mirror.id, target);
      return cellCenter(layout, target);
    }
    if (cellAt(tray, cell, point) || (assist && cellAt(assist, cell, point))) {
      onMove?.(mirror.id, null);
      return trayCenter(layout, mirror);
    }
    return homeOf(mirror);
  };

  return (
    <div className="board" ref={ref} onContextMenu={event => event.preventDefault()}>
      {size.width > 0 && (
        <Stage width={layout.width} height={layout.height} listening={isPlayable}>
          <Layer listening={false}>
            <GridArea area={board} cell={cell} />
            {isPlayable && <GridArea area={tray} cell={cell} />}
            {assist && <GridArea area={assist} cell={cell} />}
            {dropCell && (
              <Rect x={board.x + dropCell.x * cell} y={board.y + dropCell.y * cell} width={cell} height={cell} fill="rgba(255, 255, 255, 0.16)" />
            )}
          </Layer>
          <Layer listening={false}>
            <Beams light={result.light} mirrors={mirrors} layout={layout} />
          </Layer>
          <Layer>
            {level.lasers.map(({ pos, dir, color }, i) => (
              <Group key={i} {...cellCenter(layout, pos)} scale={scale} rotation={directionOf(dir) * 45} listening={false}>
                <LaserSprite color={color} />
              </Group>
            ))}
            {level.targets.map((target, i) => (
              <Group
                key={i}
                {...cellCenter(layout, target.pos)}
                scale={scale}
                onMouseEnter={() => setHovered(target)}
                onMouseLeave={() => setHovered(null)}
                onTap={() => setHovered(prev => (prev === target ? null : target))}
              >
                <TargetSprite color={target.color} lit={result.lit[i]} />
              </Group>
            ))}
            {assist &&
              Array.from({ length: assist.cols }, (_, slot) =>
                mirrors.some(mirror => mirror.assistSlot === slot) ? null : (
                  <AssistSlot
                    key={slot}
                    center={assistCenter(assist, cell, slot)}
                    cell={cell}
                    onUnlock={onUnlock ? () => onUnlock(slot) : null}
                  />
                ),
              )}
            {mirrors.map(mirror => (
              <MirrorPiece
                key={mirror.id}
                mirror={mirror}
                home={homeOf(mirror)}
                cell={cell}
                canMove={isPlayable && allows(mirror, 'move')}
                canRotate={onRotate !== undefined && allows(mirror, 'rotate')}
                onDrag={drag}
                onDrop={point => drop(mirror, point)}
                onRotate={clockwise => onRotate?.(mirror.id, clockwise)}
              />
            ))}
          </Layer>
          <Layer listening={false}>
            {goal && <GoalHint key={`${goal.mirror.id}-${goal.action}`} goal={goal} layout={layout} />}
            {hovered && <MixHint target={hovered} layout={layout} />}
          </Layer>
        </Stage>
      )}
    </div>
  );
};
