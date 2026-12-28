import { BLUE, Color, GREEN, RED } from '../game/types';

/**
 * Light adds up, and that only shows on a dark surface. So the board looks the same in both themes,
 * and only the page around it changes.
 */
export const surface = {
  board: '#0b101d',
  line: '#2f3b58',
  frame: '#46536f',
  metal: '#e9edf5',
  metalShade: '#9aa5ba',
  body: '#2b3448',
  outline: '#05080f',
};

// Pure red and blue are hard to see on a dark surface, so every channel is a little lighter.
const RGB: Record<number, readonly [number, number, number]> = {
  [RED]: [255, 48, 48],
  [GREEN]: [32, 240, 72],
  [BLUE]: [56, 80, 255],
};

/** The color on screen of mixed light. `alpha` is for tinted glass and unlit targets. */
export const cssColor = (color: Color, alpha = 1) => {
  const sum = [0, 0, 0];
  [RED, GREEN, BLUE].forEach(channel => {
    if (color & channel) RGB[channel].forEach((value, i) => (sum[i] = Math.min(255, sum[i] + value)));
  });
  return `rgba(${sum.join(', ')}, ${alpha})`;
};
