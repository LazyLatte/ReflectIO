import { useState } from 'react';
import { Group, Line, Rect } from 'react-konva';
import { Vec } from '../game/types';
import { setCursor } from './cursor';
import { SPRITE_SIZE } from './layout';
import { surface } from './palette';

interface AssistSlotProps {
  center: Vec;
  cell: number;
  /** Null while the slot can't be opened. */
  onUnlock: (() => void) | null;
}

/** An empty assisted slot: a plus sign that asks which mirror to add. */
export const AssistSlot = ({ center, cell, onUnlock }: AssistSlotProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const isActive = isHovered && onUnlock !== null;
  const color = isActive ? surface.metal : surface.metalShade;
  return (
    <Group
      {...center}
      scaleX={cell / SPRITE_SIZE}
      scaleY={cell / SPRITE_SIZE}
      opacity={onUnlock ? 1 : 0.4}
      onMouseEnter={event => {
        setIsHovered(true);
        if (onUnlock) setCursor(event, 'pointer');
      }}
      onMouseLeave={event => {
        setIsHovered(false);
        setCursor(event, 'default');
      }}
      onClick={event => event.evt.button === 0 && onUnlock?.()}
      onTap={() => onUnlock?.()}
    >
      <Rect
        x={-SPRITE_SIZE / 2 + 6}
        y={-SPRITE_SIZE / 2 + 6}
        width={SPRITE_SIZE - 12}
        height={SPRITE_SIZE - 12}
        cornerRadius={8}
        fill={isActive ? surface.body : surface.board}
      />
      <Line points={[-20, 0, 20, 0]} stroke={color} strokeWidth={7} lineCap="round" />
      <Line points={[0, -20, 0, 20]} stroke={color} strokeWidth={7} lineCap="round" />
    </Group>
  );
};
