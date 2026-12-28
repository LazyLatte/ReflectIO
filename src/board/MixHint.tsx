import { Circle, Group, Label, Tag, Text } from 'react-konva';
import { CHANNELS, Target } from '../game/types';
import { cellCenter, Layout } from './layout';
import { cssColor, surface } from './palette';

const STEP = 34;
const HEIGHT = 34;

/** A bubble that shows which lights make up the color of a target. */
export const MixHint = ({ target, layout }: { target: Target; layout: Layout }) => {
  const channels = CHANNELS.filter(channel => target.color & channel);
  const width = channels.length * STEP + 10;
  const center = cellCenter(layout, target.pos);
  const below = target.pos.y === 0;
  const tip = layout.cell * 0.42;
  const x = Math.min(Math.max(center.x, width / 2 + 4), layout.width - width / 2 - 4);
  const y = center.y + (below ? tip + 8 : -tip - HEIGHT - 8);
  return (
    <Group listening={false}>
      <Label x={x - width / 2} y={y}>
        <Tag fill={surface.metal} cornerRadius={8} shadowColor="black" shadowBlur={12} shadowOpacity={0.5} />
        <Text text="" width={width} height={HEIGHT} />
      </Label>
      {channels.map((channel, i) => (
        <Group key={channel} x={x - width / 2 + 5 + (i + 0.5) * STEP} y={y + HEIGHT / 2}>
          <Circle radius={9} fill={cssColor(channel)} stroke={surface.outline} strokeWidth={1.5} />
          {i > 0 && <Text text="+" x={-STEP / 2 - 6} y={-9} fontSize={20} fontStyle="bold" fill={surface.outline} />}
        </Group>
      ))}
    </Group>
  );
};
