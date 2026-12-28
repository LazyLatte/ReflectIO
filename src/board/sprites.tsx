import { Circle, Group, Line, Path, Rect } from 'react-konva';
import { Color, MirrorKind } from '../game/types';
import { cssColor, surface } from './palette';

// Everything here is drawn around (0, 0) in a cell that is SPRITE_SIZE wide.

/** Points to the right. */
export const LaserSprite = ({ color }: { color: Color }) => (
  <>
    <Line
      points={[16, -17, 38, -10, 38, 10, 16, 17]}
      closed
      fill={surface.metalShade}
      stroke={surface.outline}
      strokeWidth={2}
    />
    <Rect
      x={-40}
      y={-22}
      width={58}
      height={44}
      cornerRadius={[20, 4, 4, 20]}
      fillLinearGradientStartPoint={{ x: 0, y: 0 }}
      fillLinearGradientEndPoint={{ x: 0, y: 44 }}
      fillLinearGradientColorStops={[0, surface.metal, 1, surface.metalShade]}
      stroke={surface.outline}
      strokeWidth={2}
    />
    <Rect x={-19} y={-8} width={28} height={16} cornerRadius={3} fill={cssColor(color)} stroke={surface.outline} strokeWidth={2} />
  </>
);

const GEAR =
  'M17.6527 10.3496L19.7085 10.6856C19.8769 10.713 20.0003 10.8584 20 11.0289V12.9419C20 13.1106 19.8789 13.2553 19.7123 13.2845L17.6537 13.6459C17.5344 14.0584 17.3706 14.4557 17.1643 14.8313L18.3811 16.5207C18.4809 16.6591 18.4653 16.8494 18.3449 16.9701L16.9924 18.3235C16.8728 18.4428 16.6849 18.4598 16.5465 18.3621L14.8402 17.1652C14.4639 17.3746 14.0642 17.5416 13.6471 17.6643L13.2836 19.713C13.2544 19.879 13.11 20 12.9413 20H11.0281C10.858 20 10.7129 19.8772 10.6855 19.7099L10.3459 17.6713C9.92956 17.551 9.52778 17.385 9.14758 17.176L7.45352 18.3624C7.31542 18.4595 7.12723 18.4428 7.00791 18.3235L5.65545 16.9701C5.53544 16.8494 5.51978 16.6598 5.61858 16.5217L6.81555 14.8477C6.6044 14.4657 6.43673 14.0626 6.31533 13.6442L4.28698 13.2845C4.12105 13.255 4 13.1106 4 12.9419V11.0289C4 10.8591 4.12314 10.7137 4.29081 10.6859L6.31916 10.3482C6.44126 9.9287 6.60892 9.52557 6.81938 9.1447L5.63701 7.45322C5.53996 7.31513 5.55666 7.1273 5.67597 7.008L7.02809 5.656C7.1488 5.536 7.33768 5.52 7.47648 5.61913L9.15662 6.81913C9.53405 6.61252 9.93478 6.448 10.3522 6.328L10.6848 4.29183C10.7122 4.12348 10.8576 4 11.0281 4H12.9413C13.1104 4 13.2547 4.12174 13.2839 4.288L13.6426 6.3353C14.0576 6.456 14.4576 6.62226 14.8364 6.83165L16.5211 5.62087C16.6595 5.52104 16.8495 5.5367 16.9702 5.65704L18.323 7.00904C18.4423 7.1287 18.459 7.31687 18.3619 7.45496L17.1618 9.16522C17.3678 9.54052 17.5323 9.93704 17.6527 10.3496Z';

/** An outline until the right light is on it, then filled and glowing. */
export const TargetSprite = ({ color, lit }: { color: Color; lit: boolean }) => (
  <>
    <Path
      data={GEAR}
      offset={{ x: 12, y: 12 }}
      scale={{ x: 4.3, y: 4.3 }}
      fill={lit ? cssColor(color) : surface.board}
      stroke={lit ? surface.outline : cssColor(color)}
      strokeWidth={lit ? 0.4 : 0.9}
      shadowColor={cssColor(color)}
      shadowBlur={24}
      shadowEnabled={lit}
    />
    <Circle
      radius={lit ? 10 : 9}
      fill={lit ? surface.board : cssColor(color, 0.35)}
      stroke={lit ? undefined : cssColor(color)}
      strokeWidth={3}
    />
  </>
);

/** Faces left. */
const ReflectorSprite = ({ color }: { color: Color }) => (
  <>
    <Path
      data="M -3 -38 C 12 -38 20 -16 20 0 C 20 16 12 38 -3 38 Z"
      fill={surface.body}
      stroke={surface.metalShade}
      strokeWidth={2.5}
    />
    <Rect x={-6} y={-39} width={8} height={78} cornerRadius={2} fill={cssColor(color)} />
  </>
);

const LensSprite = ({ color }: { color: Color }) => (
  <>
    <Rect x={-8} y={-32} width={16} height={64} fill={cssColor(color, 0.22)} />
    <Line points={[-8, -32, -8, 32]} stroke={cssColor(color)} strokeWidth={4} />
    <Line points={[8, -32, 8, 32]} stroke={cssColor(color)} strokeWidth={4} />
    {[-39, 31].map(y => (
      <Rect key={y} x={-20} y={y} width={40} height={8} cornerRadius={2} fill={surface.body} stroke={surface.metalShade} strokeWidth={2.5} />
    ))}
  </>
);

export const MirrorSprite = ({ kind, color }: { kind: MirrorKind; color: Color }) => (
  <Group>{kind === 'reflector' ? <ReflectorSprite color={color} /> : <LensSprite color={color} />}</Group>
);
