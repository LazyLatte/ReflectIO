import { memo } from 'react';
import { Shape } from 'react-konva';
import { DIRECTIONS, Light, facingOf } from '../game/trace';
import { CHANNELS, Mirror } from '../game/types';
import { cellCenter, Layout } from './layout';
import { cssColor } from './palette';

const BEAM_WIDTH = 0.075;
/** Light that runs into the end of a mirror stops here, measured from the center of the cell. */
const MIRROR_END = 0.38;

interface Segment {
  from: [number, number];
  to: [number, number];
  color: number;
}

const findSegments = (light: Light, mirrors: Mirror[], layout: Layout): Segment[] => {
  const segments: Segment[] = [];
  light.forEach((row, y) =>
    row.forEach((sides, x) => {
      const center = cellCenter(layout, { x, y });
      const mirror = mirrors.find(({ cell }) => cell?.x === x && cell.y === y);
      sides.forEach((color, side) => {
        if (!color) return;
        const { x: dx, y: dy } = DIRECTIONS[side];
        const hitsEnd = mirror && (side - facingOf(mirror.deg) + 8) % 4 === 2;
        const start = hitsEnd ? MIRROR_END / Math.hypot(dx, dy) : 0;
        const at = (distance: number): [number, number] => [
          center.x + dx * distance * layout.cell,
          center.y + dy * distance * layout.cell,
        ];
        segments.push({ from: at(start), to: at(0.5), color });
      });
    }),
  );
  return segments;
};

interface BeamsProps {
  light: Light;
  mirrors: Mirror[];
  layout: Layout;
}

/** Draws red, green and blue light on top of each other, so that the canvas mixes the colors. */
export const Beams = memo(({ light, mirrors, layout }: BeamsProps) => {
  const segments = findSegments(light, mirrors, layout);
  const { board, cell } = layout;
  return (
    <Shape
      listening={false}
      sceneFunc={context => {
        context.save();
        context.beginPath();
        context.rect(board.x, board.y, board.cols * cell, board.rows * cell);
        context.clip();
        context.setAttr('globalCompositeOperation', 'lighter');
        context.setAttr('lineCap', 'round');
        context.setAttr('lineWidth', cell * BEAM_WIDTH);
        context.setAttr('shadowBlur', cell * 0.25);
        CHANNELS.forEach(channel => {
          context.setAttr('strokeStyle', cssColor(channel));
          context.setAttr('shadowColor', cssColor(channel));
          context.beginPath();
          segments.forEach(({ from, to, color }) => {
            if (!(color & channel)) return;
            context.moveTo(...from);
            context.lineTo(...to);
          });
          context.stroke();
        });
        context.restore();
      }}
    />
  );
});
Beams.displayName = 'Beams';
