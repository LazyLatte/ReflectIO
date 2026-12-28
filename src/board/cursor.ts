import Konva from 'konva';

export const setCursor = (event: Konva.KonvaEventObject<unknown>, cursor: string) => {
  const container = event.target.getStage()?.container();
  if (container) container.style.cursor = cursor;
};
