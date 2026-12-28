import Konva from 'konva';
import { useEffect, useRef, useState } from 'react';
import { Group, Image } from 'react-konva';
import leftClickUrl from '../assets/left-click.svg';
import mouseUrl from '../assets/mouse.svg';
import rightClickUrl from '../assets/right-click.svg';
import tapUrl from '../assets/tap.svg';
import { Mirror, Vec } from '../game/types';
import { turnOf } from '../game/useMirrors';
import { cellCenter, Layout, SPRITE_SIZE, trayCenter } from './layout';
import { MirrorSprite } from './sprites';

/** The next thing the tutorial asks for. */
export interface Goal {
  mirror: Mirror;
  action: 'move' | 'rotate';
  cell: Vec;
  deg: number;
}

const useImage = (url: string) => {
  const [image, setImage] = useState<HTMLImageElement>();
  useEffect(() => {
    const loading = new window.Image();
    loading.onload = () => setImage(loading);
    loading.src = url;
    return () => {
      loading.onload = null;
    };
  }, [url]);
  return image;
};

const isTouch = () => window.matchMedia('(pointer: coarse)').matches;

const MOVE_MS = 1600;
const PAUSE_MS = 500;

/** A hand that carries a faint copy of the mirror to where it belongs, over and over. */
const MoveHint = ({ mirror, from, to, cell }: { mirror: Mirror; from: Vec; to: Vec; cell: number }) => {
  const hand = useImage(tapUrl);
  const node = useRef<Konva.Group>(null);
  useEffect(() => {
    const group = node.current;
    const animation = new Konva.Animation(frame => {
      const time = (frame?.time ?? 0) % (MOVE_MS + PAUSE_MS);
      const progress = Konva.Easings.EaseInOut(Math.min(time, MOVE_MS), 0, 1, MOVE_MS);
      group?.position({ x: from.x + (to.x - from.x) * progress, y: from.y + (to.y - from.y) * progress });
    }, group?.getLayer());
    animation.start();
    return () => {
      animation.stop();
    };
  }, [from.x, from.y, to.x, to.y]);
  const scale = cell / SPRITE_SIZE;
  return (
    <Group ref={node} x={from.x} y={from.y} scaleX={scale} scaleY={scale} listening={false}>
      <Group opacity={0.5}>
        <MirrorSprite kind={mirror.kind} color={mirror.color} />
      </Group>
      <Image image={hand} x={-5} y={0} width={80} height={80} />
    </Group>
  );
};

/** A mouse that shows which button to click. On a touch screen, a hand. */
const RotateHint = ({ mirror, at, deg, cell }: { mirror: Mirror; at: Vec; deg: number; cell: number }) => {
  const turn = turnOf(mirror.kind);
  const clockwise = (deg - mirror.deg + turn) % turn <= turn / 2;
  const [touch] = useState(isTouch);
  const idle = useImage(touch ? tapUrl : mouseUrl);
  const pressed = useImage(touch ? tapUrl : clockwise ? leftClickUrl : rightClickUrl);
  const [isPressed, setIsPressed] = useState(true);
  useEffect(() => {
    const timer = setInterval(() => setIsPressed(prev => !prev), 600);
    return () => clearInterval(timer);
  }, []);
  const size = cell * (touch && isPressed ? 0.7 : 0.8);
  return (
    <Image image={isPressed ? pressed : idle} x={at.x + cell * 0.2} y={at.y + cell * 0.2} width={size} height={size} listening={false} />
  );
};

export const GoalHint = ({ goal, layout }: { goal: Goal; layout: Layout }) => {
  const { mirror, action, deg } = goal;
  const to = cellCenter(layout, goal.cell);
  if (action === 'rotate') return <RotateHint mirror={mirror} at={to} deg={deg} cell={layout.cell} />;
  const from = mirror.cell ? cellCenter(layout, mirror.cell) : trayCenter(layout, mirror.id);
  return <MoveHint mirror={mirror} from={from} to={to} cell={layout.cell} />;
};
