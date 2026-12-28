import Konva from 'konva';
import { useEffect, useRef, useState } from 'react';
import { Group, Rect } from 'react-konva';
import { Mirror, Vec } from '../game/types';
import { turnOf } from '../game/useMirrors';
import { SPRITE_SIZE } from './layout';
import { MirrorSprite } from './sprites';

/** Turns the sprite to `deg` the short way round, instead of spinning back past zero. */
const useSmoothTurn = (deg: number, turn: number) => {
  const node = useRef<Konva.Group>(null);
  const [initial] = useState(deg);
  const shown = useRef(deg);
  useEffect(() => {
    const difference = (((deg - shown.current) % turn) + 1.5 * turn) % turn - turn / 2;
    if (!node.current || difference === 0) return;
    shown.current += difference;
    const tween = new Konva.Tween({ node: node.current, rotation: shown.current, duration: 0.12 });
    tween.play();
    return () => {
      tween.finish();
      tween.destroy();
    };
  }, [deg, turn]);
  return { node, initial };
};

interface MirrorPieceProps {
  mirror: Mirror;
  /** The center of the place it belongs in, in pixels. */
  home: Vec;
  cell: number;
  canMove: boolean;
  canRotate: boolean;
  onDrag: (point: Vec) => void;
  /** Returns the place where the mirror should come to rest. */
  onDrop: (point: Vec) => Vec;
  onRotate: (clockwise: boolean) => void;
}

const setCursor = (event: Konva.KonvaEventObject<unknown>, cursor: string) => {
  const container = event.target.getStage()?.container();
  if (container) container.style.cursor = cursor;
};

export const MirrorPiece = ({ mirror, home, cell, canMove, canRotate, onDrag, onDrop, onRotate }: MirrorPieceProps) => {
  const { node, initial } = useSmoothTurn(mirror.deg, turnOf(mirror.kind));
  return (
    <Group
      x={home.x}
      y={home.y}
      scaleX={cell / SPRITE_SIZE}
      scaleY={cell / SPRITE_SIZE}
      draggable={canMove}
      onDragStart={event => {
        event.target.moveToTop();
        setCursor(event, 'grabbing');
      }}
      onDragMove={event => onDrag(event.target.position())}
      onDragEnd={event => {
        event.target.position(onDrop(event.target.position()));
        setCursor(event, 'grab');
      }}
      onClick={event => {
        if (canRotate && event.evt.button !== 1) onRotate(event.evt.button === 0);
      }}
      onTap={() => canRotate && onRotate(true)}
      onMouseEnter={event => (canMove || canRotate) && setCursor(event, canMove ? 'grab' : 'pointer')}
      onMouseLeave={event => setCursor(event, 'default')}
    >
      <Rect x={-SPRITE_SIZE / 2} y={-SPRITE_SIZE / 2} width={SPRITE_SIZE} height={SPRITE_SIZE} />
      <Group ref={node} rotation={initial}>
        <MirrorSprite kind={mirror.kind} color={mirror.color} />
      </Group>
    </Group>
  );
};
