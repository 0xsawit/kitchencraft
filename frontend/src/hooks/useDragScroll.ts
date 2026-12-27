import { useRef, type MouseEvent, type RefObject } from "react";

const DRAG_THRESHOLD_PX = 5;

export function useDragScroll(ref: RefObject<HTMLElement | null>) {
  const isDraggingRef = useRef(false);
  const didDragRef = useRef(false);
  const startXRef = useRef(0);
  const startScrollLeftRef = useRef(0);

  const onMouseDown = (event: MouseEvent<HTMLElement>) => {
    const element = ref.current;
    if (!element || event.button !== 0) return;
    isDraggingRef.current = true;
    didDragRef.current = false;
    startXRef.current = event.clientX;
    startScrollLeftRef.current = element.scrollLeft;
  };

  const onMouseMove = (event: MouseEvent<HTMLElement>) => {
    const element = ref.current;
    if (!element || !isDraggingRef.current) return;
    const deltaX = event.clientX - startXRef.current;
    if (Math.abs(deltaX) > DRAG_THRESHOLD_PX) {
      didDragRef.current = true;
      event.preventDefault();
      element.scrollLeft = startScrollLeftRef.current - deltaX;
    }
  };

  const stopDragging = () => {
    isDraggingRef.current = false;
  };

  const onClickCapture = (event: MouseEvent<HTMLElement>) => {
    if (didDragRef.current) {
      event.preventDefault();
      event.stopPropagation();
      didDragRef.current = false;
    }
  };

  return {
    events: {
      onMouseDown,
      onMouseMove,
      onMouseUp: stopDragging,
      onMouseLeave: stopDragging,
      onClickCapture,
    },
  };
}
