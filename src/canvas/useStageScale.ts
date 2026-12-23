import { useEffect, useState, type RefObject } from 'react';

export interface StageScale {
  scale: number;
  width: number;
  height: number;
}

export const STAGE_PADDING = 32;

export function useStageScale(
  containerRef: RefObject<HTMLElement | null>,
  canvasWidth: number,
  canvasHeight: number,
  padding = STAGE_PADDING
): StageScale {
  const [box, setBox] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const element = containerRef.current;
    if (!element) {
      return;
    }
    const update = () => {
      setBox({ width: element.clientWidth, height: element.clientHeight });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [containerRef]);

  const availableWidth = Math.max(1, box.width - padding * 2);
  const availableHeight = Math.max(1, box.height - padding * 2);
  const scale =
    box.width > 0 && box.height > 0
      ? Math.min(availableWidth / canvasWidth, availableHeight / canvasHeight, 1)
      : 0;

  return {
    scale,
    width: Math.max(1, Math.round(canvasWidth * scale)),
    height: Math.max(1, Math.round(canvasHeight * scale))
  };
}
