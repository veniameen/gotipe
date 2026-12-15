import {
  type MouseEvent as ReactMouseEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

function distanceTo(rect: DOMRect, x: number, y: number) {
  return Math.hypot(
    Math.max(rect.left - x, 0, x - rect.right),
    Math.max(rect.top - y, 0, y - rect.bottom),
  );
}

/** Keeps controls reachable while the pointer crosses the small gap to a floating toolbar. */
export function useHoverIntent(delay = 140) {
  const [hovered, setHovered] = useState(false);
  const pending = useRef<(() => void) | null>(null);
  const cancel = useCallback(() => {
    pending.current?.();
    pending.current = null;
  }, []);
  useEffect(() => cancel, [cancel]);
  const onEnter = useCallback(() => {
    cancel();
    setHovered(true);
  }, [cancel]);
  const onLeave = useCallback(
    (event: ReactMouseEvent<HTMLElement>, panel: HTMLElement | null) => {
      cancel();
      const shell = event.currentTarget;
      const owner = shell.ownerDocument;
      const destination =
        event.target instanceof Node && panel?.contains(event.target) ? shell : panel;
      const rect = destination?.getBoundingClientRect();
      let nearest = rect ? distanceTo(rect, event.clientX, event.clientY) : 0;
      const close = () => {
        cancel();
        setHovered(false);
      };
      let timer = setTimeout(close, delay);
      // The path to a far button can cross the page. Keep the row open only
      // while approaching it, without masking the document with a hit area.
      const approach = (move: MouseEvent) => {
        if (!rect) return;
        const distance = distanceTo(rect, move.clientX, move.clientY);
        if (distance >= nearest) return;
        nearest = distance;
        clearTimeout(timer);
        timer = setTimeout(close, delay);
      };
      if (nearest > 0) owner.addEventListener("mousemove", approach, true);
      pending.current = () => {
        clearTimeout(timer);
        owner.removeEventListener("mousemove", approach, true);
      };
    },
    [cancel, delay],
  );
  return { hovered, onEnter, onLeave };
}
